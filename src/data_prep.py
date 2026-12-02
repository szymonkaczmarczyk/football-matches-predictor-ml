import os
import sys
import numpy as np
import pandas as pd
import logging
import json

from src.ratings import DEFAULT_FIFA_RANK, build_match_features

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(levelname)s - %(message)s",
    handlers=[logging.StreamHandler(sys.stdout)],
)


def load_cleaned_data(results_path, ranking_path):
    if not os.path.exists(results_path) or not os.path.exists(ranking_path):
        logging.error("Cleaned data files missing. Please run verify_data.py first.")
        sys.exit(1)
    logging.info(f"Loading {results_path}...")
    df_results = pd.read_csv(results_path)
    logging.info(f"Loading {ranking_path}...")
    df_rankings = pd.read_csv(ranking_path)
    return df_results, df_rankings


def merge_fifa_rankings(df_matches, df_rankings):
    logging.info("Merging FIFA rankings (lookahead-free)...")
    df_m = df_matches.copy()
    df_m["date"] = pd.to_datetime(df_m["date"])
    df_m["original_index"] = df_m.index
    df_m = df_m.sort_values("date", kind="stable")
    df_r = df_rankings.copy()
    rank_date_col = next(
        col for col in ["rank_date", "date", "ranking_date"] if col in df_r.columns
    )
    df_r["date"] = pd.to_datetime(df_r[rank_date_col])
    df_r = df_r.sort_values("date")
    df_r = df_r[["date", "country_full", "rank"]].drop_duplicates(
        ["date", "country_full"]
    )
    df_home = pd.merge_asof(
        df_m,
        df_r,
        on="date",
        left_by="home_team",
        right_by="country_full",
        direction="backward",
        allow_exact_matches=False,
    )
    df_m["home_fifa_rank"] = df_home["rank"].fillna(DEFAULT_FIFA_RANK).astype(int).to_numpy()
    df_away = pd.merge_asof(
        df_m,
        df_r,
        on="date",
        left_by="away_team",
        right_by="country_full",
        direction="backward",
        allow_exact_matches=False,
    )
    df_m["away_fifa_rank"] = df_away["rank"].fillna(DEFAULT_FIFA_RANK).astype(int).to_numpy()
    df_m = df_m.set_index("original_index").sort_index()
    df_m["rank_difference"] = df_m["home_fifa_rank"] - df_m["away_fifa_rank"]
    return df_m


def compute_h2h_features(df_matches):
    logging.info("Computing head-to-head goal difference...")
    df_m = df_matches.sort_values("date", kind="stable")
    goal_difference_history = {}
    h2h_avg_goal_diffs = {}
    for match in df_m.itertuples():
        pair = tuple(sorted((match.home_team, match.away_team)))
        history = goal_difference_history.setdefault(pair, [])
        orientation = 1 if match.home_team == pair[0] else -1
        h2h_avg_goal_diffs[match.Index] = orientation * float(np.mean(history)) if history else 0.0
        history.append(orientation * (match.home_score - match.away_score))
    df_matches = df_matches.copy()
    df_matches["h2h_avg_goal_diff"] = pd.Series(h2h_avg_goal_diffs)
    return df_matches


def main():
    results_path = "data/results_cleaned.csv"
    ranking_path = "data/fifa_ranking_cleaned.csv"
    output_path = "data/processed_data.csv"
    team_state_path = "data/team_state.json"
    df_results, df_rankings = load_cleaned_data(results_path, ranking_path)
    df_features = merge_fifa_rankings(df_results, df_rankings)
    df_features, rating_engine = build_match_features(df_features)
    last_match_date = df_features["date"].max()
    with open(team_state_path, "w", encoding="utf-8") as state_file:
        json.dump(
            {
                "as_of": last_match_date.strftime("%Y-%m-%d"),
                **rating_engine.current_state(last_match_date),
            },
            state_file,
            ensure_ascii=False,
            indent=1,
        )
    logging.info(f"Saved current team ratings to {team_state_path}")
    df_features = compute_h2h_features(df_features)

    def get_outcome(row):
        h = row["home_score"]
        a = row["away_score"]
        if pd.isna(h) or pd.isna(a):
            return np.nan
        if h > a:
            return 2
        elif h < a:
            return 0
        else:
            return 1

    df_features["match_outcome"] = df_features.apply(get_outcome, axis=1)
    logging.info(
        "Filtering matches (minimum 5 previous matches played for both teams)..."
    )
    initial_shape = df_features.shape
    df_processed = df_features[
        (df_features["home_match_count"] >= 5) & (df_features["away_match_count"] >= 5)
    ].copy()
    logging.info(f"Filtered dataset from {initial_shape} to {df_processed.shape}")
    final_cols = [
        "date",
        "home_team",
        "away_team",
        "home_score",
        "away_score",
        "tournament",
        "neutral",
        "home_fifa_rank",
        "away_fifa_rank",
        "rank_difference",
        "home_elo",
        "away_elo",
        "elo_difference",
        "home_attack",
        "home_defense",
        "away_attack",
        "away_defense",
        "rating_home_goals",
        "rating_away_goals",
        "home_weighted_form",
        "away_weighted_form",
        "h2h_avg_goal_diff",
        "match_outcome",
    ]
    df_processed = df_processed[final_cols].dropna()
    df_processed.to_csv(output_path, index=False)
    logging.info(f"Successfully processed features and saved to {output_path}")


if __name__ == "__main__":
    main()
