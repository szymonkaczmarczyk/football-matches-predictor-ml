import json
import logging
import os
import sys

import joblib
import numpy as np
import pandas as pd
from sklearn.linear_model import PoissonRegressor
from sklearn.metrics import accuracy_score, log_loss, mean_absolute_error
from sklearn.preprocessing import StandardScaler

from src.ratings import add_log_rating_goals
from src.scoreline import most_likely_scores, outcome_probabilities, score_matrices

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(levelname)s - %(message)s",
    handlers=[logging.StreamHandler(sys.stdout)],
)

FEATURE_COLUMNS = [
    "elo_difference",
    "neutral",
    "log_rating_home_goals",
    "log_rating_away_goals",
    "home_weighted_form",
    "away_weighted_form",
    "rank_difference",
    "h2h_avg_goal_diff",
]
TEST_START = pd.Timestamp("2025-01-01")
POISSON_ALPHA = 1e-3
EXACT_SCORE_POINTS = 3
OUTCOME_POINTS = 1


def fit_goal_model(features, goals):
    return PoissonRegressor(alpha=POISSON_ALPHA, max_iter=1000).fit(features, goals)


def evaluate(df_test, home_rates, away_rates):
    matrices = score_matrices(home_rates, away_rates)
    probabilities = outcome_probabilities(matrices)
    outcomes = df_test["match_outcome"].astype(int)
    scores = most_likely_scores(matrices)
    actual_home = df_test["home_score"].to_numpy()
    actual_away = df_test["away_score"].to_numpy()
    exact = (scores[:, 0] == actual_home) & (scores[:, 1] == actual_away)
    same_outcome = np.sign(scores[:, 0] - scores[:, 1]) == np.sign(actual_home - actual_away)
    typer_points = np.where(exact, EXACT_SCORE_POINTS, np.where(same_outcome, OUTCOME_POINTS, 0))
    return {
        "test_matches": int(len(df_test)),
        "accuracy": float(accuracy_score(outcomes, probabilities.argmax(axis=1))),
        "log_loss": float(log_loss(outcomes, probabilities, labels=[0, 1, 2])),
        "home_goals_mae": float(mean_absolute_error(actual_home, home_rates)),
        "away_goals_mae": float(mean_absolute_error(actual_away, away_rates)),
        "exact_score_rate": float(exact.mean()),
        "typer_points_per_match": float(typer_points.mean()),
    }


def main():
    processed_data_path = "data/processed_data.csv"
    models_dir = "models"
    if not os.path.exists(processed_data_path):
        logging.error(f"Processed dataset not found at {processed_data_path}. Run python -m src.data_prep first.")
        sys.exit(1)
    os.makedirs(models_dir, exist_ok=True)
    df = add_log_rating_goals(pd.read_csv(processed_data_path, parse_dates=["date"]))
    df_train = df[df["date"] < TEST_START]
    df_test = df[df["date"] >= TEST_START]
    logging.info(f"Train matches: {len(df_train)}, test matches: {len(df_test)} (from {TEST_START.date()})")
    scaler = StandardScaler().fit(df_train[FEATURE_COLUMNS])
    home_goals_model = fit_goal_model(scaler.transform(df_train[FEATURE_COLUMNS]), df_train["home_score"])
    away_goals_model = fit_goal_model(scaler.transform(df_train[FEATURE_COLUMNS]), df_train["away_score"])
    test_features = scaler.transform(df_test[FEATURE_COLUMNS])
    metrics = evaluate(df_test, home_goals_model.predict(test_features), away_goals_model.predict(test_features))
    for name, value in metrics.items():
        logging.info(f"{name}: {value:.4f}" if isinstance(value, float) else f"{name}: {value}")
    for name, home_weight, away_weight in zip(FEATURE_COLUMNS, home_goals_model.coef_, away_goals_model.coef_):
        logging.info(f"  {name}: home goals {home_weight:+.3f}, away goals {away_weight:+.3f}")
    logging.info("Refitting on all matches for predictions...")
    scaler = StandardScaler().fit(df[FEATURE_COLUMNS])
    home_goals_model = fit_goal_model(scaler.transform(df[FEATURE_COLUMNS]), df["home_score"])
    away_goals_model = fit_goal_model(scaler.transform(df[FEATURE_COLUMNS]), df["away_score"])
    joblib.dump(scaler, os.path.join(models_dir, "scaler.joblib"))
    joblib.dump(home_goals_model, os.path.join(models_dir, "home_goals_regressor.joblib"))
    joblib.dump(away_goals_model, os.path.join(models_dir, "away_goals_regressor.joblib"))
    with open(os.path.join(models_dir, "model_info.json"), "w", encoding="utf-8") as info_file:
        json.dump({"feature_columns": FEATURE_COLUMNS, "test_metrics": metrics}, info_file, indent=1)
    logging.info(f"Saved models to '{models_dir}'.")


if __name__ == "__main__":
    main()
