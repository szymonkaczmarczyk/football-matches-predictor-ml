import json
import math
import os
import sys
import pandas as pd
import joblib
import logging
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from src.ratings import DEFAULT_FIFA_RANK, matchup_features
from src.scoreline import most_likely_scores, outcome_probabilities, score_matrices

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(levelname)s - %(message)s",
    handlers=[logging.StreamHandler(sys.stdout)],
)

app = FastAPI(title="Football Match Predictor API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

REVALIDATED_ASSET_SUFFIXES = ("/", ".html", ".css", ".js")


@app.middleware("http")
async def revalidate_page_assets(request, call_next):
    response = await call_next(request)
    if request.url.path.endswith(REVALIDATED_ASSET_SUFFIXES):
        response.headers["Cache-Control"] = "no-cache"
    return response

scaler = None

home_goals_regressor = None

away_goals_regressor = None

feature_columns = []

team_state = None

df_processed = None

unique_teams = []

teams_overview = []

ranked_teams = None

latest_fifa_ranks = {}

ranking_until = None

HISTORIC_TEAM_CUTOFF = pd.Timestamp("2010-01-01")


def build_teams_overview():
    rows = []
    for team in unique_teams:
        team_matches = df_processed[
            (df_processed["home_team"] == team) | (df_processed["away_team"] == team)
        ]
        last_match_date = team_matches["date"].iloc[-1]
        rows.append(
            {
                "name": team,
                "last_match": last_match_date.strftime("%Y-%m-%d"),
                "historic": bool(last_match_date < HISTORIC_TEAM_CUTOFF),
            }
        )
    return rows


@app.on_event("startup")
def startup_event():
    global scaler, home_goals_regressor, away_goals_regressor, feature_columns, team_state, df_processed, unique_teams, teams_overview, ranked_teams, ranking_until, latest_fifa_ranks
    models_dir = "models"
    processed_data_path = "data/processed_data.csv"
    team_state_path = "data/team_state.json"
    ranking_path = "data/fifa_ranking_cleaned.csv"
    required_files = {
        "scaler": os.path.join(models_dir, "scaler.joblib"),
        "home_goals_regressor": os.path.join(models_dir, "home_goals_regressor.joblib"),
        "away_goals_regressor": os.path.join(models_dir, "away_goals_regressor.joblib"),
        "model_info": os.path.join(models_dir, "model_info.json"),
        "processed_data": processed_data_path,
        "team_state": team_state_path,
    }
    missing_files = [name for name, path in required_files.items() if not os.path.exists(path)]
    if missing_files:
        logging.error(
            f"Missing files: {missing_files}. Run python -m src.data_prep and python -m src.train first."
        )
        return
    try:
        logging.info("Loading trained models and team ratings...")
        scaler = joblib.load(required_files["scaler"])
        home_goals_regressor = joblib.load(required_files["home_goals_regressor"])
        away_goals_regressor = joblib.load(required_files["away_goals_regressor"])
        with open(required_files["model_info"], encoding="utf-8") as info_file:
            feature_columns = json.load(info_file)["feature_columns"]
        with open(team_state_path, encoding="utf-8") as state_file:
            team_state = json.load(state_file)
        df_processed = pd.read_csv(processed_data_path)
        df_processed["date"] = pd.to_datetime(df_processed["date"])
        df_processed = df_processed.sort_values("date")
        home_set = set(df_processed["home_team"].unique())
        away_set = set(df_processed["away_team"].unique())
        unique_teams = sorted(list(home_set.union(away_set)))
        teams_overview = build_teams_overview()
        if os.path.exists(ranking_path):
            df_ranking = pd.read_csv(
                ranking_path, usecols=["country_full", "rank", "rank_date"]
            )
            ranked_teams = set(df_ranking["country_full"].unique())
            ranking_until = str(df_ranking["rank_date"].max())
            latest_fifa_ranks = (
                df_ranking.sort_values("rank_date", kind="stable")
                .groupby("country_full")["rank"]
                .last()
                .astype(int)
                .to_dict()
            )
        logging.info(f"Loaded {len(unique_teams)} unique teams successfully.")
    except Exception as e:
        logging.error(f"Error during startup data/model loading: {e}")


class PredictionRequest(BaseModel):
    team1: str
    team2: str
    neutral: bool = False


@app.get("/")
def read_root():
    return FileResponse("static/index.html")


@app.get("/api/teams")
def get_teams():
    if df_processed is None:
        raise HTTPException(
            status_code=503,
            detail="Server not fully initialized. Models or datasets are missing.",
        )
    return unique_teams


@app.get("/api/overview")
def get_overview():
    if df_processed is None:
        raise HTTPException(
            status_code=503,
            detail="Server not fully initialized. Models or datasets are missing.",
        )
    return {
        "data_until": df_processed["date"].iloc[-1].strftime("%Y-%m-%d"),
        "matches": int(len(df_processed)),
        "ranking_until": ranking_until,
        "teams": teams_overview,
    }


def head_to_head_goals(team_a: str, team_b: str):
    h2h_matches = df_processed[
        ((df_processed["home_team"] == team_a) & (df_processed["away_team"] == team_b))
        | ((df_processed["home_team"] == team_b) & (df_processed["away_team"] == team_a))
    ]
    goals_a = h2h_matches["home_score"].where(
        h2h_matches["home_team"] == team_a, h2h_matches["away_score"]
    )
    goals_b = h2h_matches["away_score"].where(
        h2h_matches["home_team"] == team_a, h2h_matches["home_score"]
    )
    return goals_a, goals_b


def resolve_h2h_record(team_a: str, team_b: str):
    goals_a, goals_b = head_to_head_goals(team_a, team_b)
    return {
        "matches": int(len(goals_a)),
        "team1_wins": int((goals_a > goals_b).sum()),
        "draws": int((goals_a == goals_b).sum()),
        "team2_wins": int((goals_a < goals_b).sum()),
    }


def resolve_h2h_goal_difference(team_a: str, team_b: str):
    goals_a, goals_b = head_to_head_goals(team_a, team_b)
    if len(goals_a) == 0:
        return 0.0
    return float((goals_a - goals_b).mean())


def resolve_fifa_rank(team_name: str):
    return latest_fifa_ranks.get(team_name, DEFAULT_FIFA_RANK)


def describe_team(team_name: str):
    team = team_state["teams"][team_name]
    has_rank = ranked_teams is None or team_name in ranked_teams
    return {
        "fifa_rank": resolve_fifa_rank(team_name) if has_rank else None,
        "elo": int(round(team["elo"])),
        "attack_goals": round(math.exp(team_state["log_goals"] + team["attack"]), 2),
        "defense_goals": round(math.exp(team_state["log_goals"] - team["defense"]), 2),
        "weighted_form": round(team["weighted_form"], 2),
    }


def expected_goals(team_home: str, team_away: str, neutral: bool):
    features = matchup_features(team_state, team_home, team_away, neutral)
    features["rank_difference"] = resolve_fifa_rank(team_home) - resolve_fifa_rank(team_away)
    features["h2h_avg_goal_diff"] = resolve_h2h_goal_difference(team_home, team_away)
    feature_frame = pd.DataFrame([features])[feature_columns]
    scaled = scaler.transform(feature_frame)
    return (
        float(home_goals_regressor.predict(scaled)[0]),
        float(away_goals_regressor.predict(scaled)[0]),
    )


def rounded_percentages(probabilities):
    rounded = [int(round(p * 100.0)) for p in probabilities]
    rounded[rounded.index(max(rounded))] += 100 - sum(rounded)
    return rounded


@app.post("/api/predict")
def predict_match(payload: PredictionRequest):
    if df_processed is None or home_goals_regressor is None:
        raise HTTPException(
            status_code=503, detail="Model and dataset state not loaded on server."
        )
    team1 = payload.team1.strip()
    team2 = payload.team2.strip()
    if team1 not in unique_teams:
        raise HTTPException(
            status_code=400,
            detail=f"Team '{team1}' not found in the historical dataset.",
        )
    if team2 not in unique_teams:
        raise HTTPException(
            status_code=400,
            detail=f"Team '{team2}' not found in the historical dataset.",
        )
    if team1 == team2:
        raise HTTPException(
            status_code=400, detail="Home team and Away team cannot be the same."
        )
    team1_goals, team2_goals = expected_goals(team1, team2, payload.neutral)
    if payload.neutral:
        mirrored_team2_goals, mirrored_team1_goals = expected_goals(team2, team1, True)
        team1_goals = (team1_goals + mirrored_team1_goals) / 2.0
        team2_goals = (team2_goals + mirrored_team2_goals) / 2.0
    matrices = score_matrices([team1_goals], [team2_goals])
    team2_win, draw, team1_win = outcome_probabilities(matrices)[0]
    team1_score, team2_score = most_likely_scores(matrices)[0]
    percentages = rounded_percentages([team1_win, draw, team2_win])
    return {
        "status": "success",
        "matchup": {"home_team": team1, "away_team": team2, "neutral": payload.neutral},
        "probabilities": {
            "team1": percentages[0],
            "draw": percentages[1],
            "team2": percentages[2],
        },
        "predicted_score": {"team1": int(team1_score), "team2": int(team2_score)},
        "details": {
            "team1": describe_team(team1),
            "team2": describe_team(team2),
            "h2h": resolve_h2h_record(team1, team2),
            "expected_goals": {
                "team1": round(team1_goals, 2),
                "team2": round(team2_goals, 2),
            },
        },
    }


app.mount("/", StaticFiles(directory="static"), name="static")

if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
