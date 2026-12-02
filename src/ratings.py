import math
from collections import defaultdict, deque

import numpy as np
import pandas as pd

INITIAL_ELO = 1500.0
ELO_HOME_ADVANTAGE = 100.0
INITIAL_LOG_GOALS = math.log(1.3)
INITIAL_LOG_HOME_ADVANTAGE = math.log(1.3)
STRENGTH_LEARNING_RATE = 0.04
GLOBAL_LEARNING_RATE = 0.002
GOAL_CAP_FOR_UPDATES = 6
FORM_WINDOW = 100
FORM_DECAY_PER_DAY = 0.001
DEFAULT_FORM = 1.0
DEFAULT_FIFA_RANK = 150

WORLD_CUP_FINALS = {"FIFA World Cup"}
CONTINENTAL_FINALS = {
    "UEFA Euro",
    "Copa América",
    "African Cup of Nations",
    "AFC Asian Cup",
    "Gold Cup",
    "CONCACAF Championship",
    "Oceania Nations Cup",
    "Confederations Cup",
}
COMPETITIVE_LEAGUES = {"UEFA Nations League", "CONCACAF Nations League"}

TOURNAMENT_WEIGHT_WORLD_CUP = 60
TOURNAMENT_WEIGHT_CONTINENTAL = 50
TOURNAMENT_WEIGHT_COMPETITIVE = 40
TOURNAMENT_WEIGHT_OTHER = 30
TOURNAMENT_WEIGHT_FRIENDLY = 20


def tournament_weight(tournament):
    if tournament in WORLD_CUP_FINALS:
        return TOURNAMENT_WEIGHT_WORLD_CUP
    if tournament in CONTINENTAL_FINALS:
        return TOURNAMENT_WEIGHT_CONTINENTAL
    if tournament in COMPETITIVE_LEAGUES or "qualification" in tournament:
        return TOURNAMENT_WEIGHT_COMPETITIVE
    if tournament == "Friendly":
        return TOURNAMENT_WEIGHT_FRIENDLY
    return TOURNAMENT_WEIGHT_OTHER


def goal_difference_multiplier(goal_difference):
    margin = abs(goal_difference)
    if margin <= 1:
        return 1.0
    if margin == 2:
        return 1.5
    return (11.0 + margin) / 8.0


def elo_win_expectancy(rating_difference):
    return 1.0 / (10.0 ** (-rating_difference / 400.0) + 1.0)


def match_points(goals_for, goals_against):
    if goals_for > goals_against:
        return 3
    if goals_for == goals_against:
        return 1
    return 0


def elo_result(goals_for, goals_against):
    if goals_for > goals_against:
        return 1.0
    if goals_for == goals_against:
        return 0.5
    return 0.0


def opponent_rank_weight(opponent_rank):
    return 1.0 + max(200 - opponent_rank, 0) / 200.0


class TeamState:
    def __init__(self):
        self.elo = INITIAL_ELO
        self.attack = 0.0
        self.defense = 0.0
        self.matches_played = 0
        self.form_history = deque(maxlen=FORM_WINDOW)

    def weighted_form(self, on_date):
        if not self.form_history:
            return DEFAULT_FORM
        days = np.array([(on_date - played).days for played, _, _ in self.form_history], dtype=float)
        points = np.array([points for _, points, _ in self.form_history], dtype=float)
        rank_weights = np.array([weight for _, _, weight in self.form_history], dtype=float)
        weights = rank_weights * np.exp(-FORM_DECAY_PER_DAY * days)
        return float(np.sum(points * weights) / np.sum(weights))

    def snapshot(self, on_date):
        return {
            "elo": self.elo,
            "attack": self.attack,
            "defense": self.defense,
            "weighted_form": self.weighted_form(on_date),
            "match_count": self.matches_played,
        }


class RatingEngine:
    def __init__(self, strength_learning_rate=STRENGTH_LEARNING_RATE):
        self.strength_learning_rate = strength_learning_rate
        self.log_goals = INITIAL_LOG_GOALS
        self.log_home_advantage = INITIAL_LOG_HOME_ADVANTAGE
        self.teams = defaultdict(TeamState)

    def expected_goals(self, home_team, away_team, neutral):
        home = self.teams[home_team]
        away = self.teams[away_team]
        home_boost = 0.0 if neutral else self.log_home_advantage
        home_rate = math.exp(self.log_goals + home_boost + home.attack - away.defense)
        away_rate = math.exp(self.log_goals + away.attack - home.defense)
        return home_rate, away_rate

    def elo_difference(self, home_team, away_team, neutral):
        advantage = 0.0 if neutral else ELO_HOME_ADVANTAGE
        return self.teams[home_team].elo - self.teams[away_team].elo + advantage

    def pre_match_features(self, home_team, away_team, neutral, on_date):
        home = self.teams[home_team].snapshot(on_date)
        away = self.teams[away_team].snapshot(on_date)
        home_rate, away_rate = self.expected_goals(home_team, away_team, neutral)
        features = {f"home_{key}": value for key, value in home.items()}
        features.update({f"away_{key}": value for key, value in away.items()})
        features["elo_difference"] = self.elo_difference(home_team, away_team, neutral)
        features["rating_home_goals"] = home_rate
        features["rating_away_goals"] = away_rate
        return features

    def update(self, home_team, away_team, home_score, away_score, neutral, weight, on_date, home_rank, away_rank):
        home = self.teams[home_team]
        away = self.teams[away_team]
        elo_change = (
            weight
            * goal_difference_multiplier(home_score - away_score)
            * (elo_result(home_score, away_score) - elo_win_expectancy(self.elo_difference(home_team, away_team, neutral)))
        )
        home_rate, away_rate = self.expected_goals(home_team, away_team, neutral)
        importance = weight / TOURNAMENT_WEIGHT_COMPETITIVE
        home_error = min(home_score, GOAL_CAP_FOR_UPDATES) - home_rate
        away_error = min(away_score, GOAL_CAP_FOR_UPDATES) - away_rate
        step = self.strength_learning_rate * importance
        home.attack += step * home_error
        away.defense -= step * home_error
        away.attack += step * away_error
        home.defense -= step * away_error
        self.log_goals += GLOBAL_LEARNING_RATE * (home_error + away_error) / 2.0
        if not neutral:
            self.log_home_advantage += GLOBAL_LEARNING_RATE * (home_error - away_error) / 2.0
        home.elo += elo_change
        away.elo -= elo_change
        for team, goals_for, goals_against, opponent_rank in (
            (home, home_score, away_score, away_rank),
            (away, away_score, home_score, home_rank),
        ):
            team.form_history.append((on_date, match_points(goals_for, goals_against), opponent_rank_weight(opponent_rank)))
            team.matches_played += 1

    def current_state(self, on_date):
        return {
            "log_goals": self.log_goals,
            "log_home_advantage": self.log_home_advantage,
            "teams": {name: state.snapshot(on_date) for name, state in self.teams.items()},
        }


def build_match_features(df_matches, strength_learning_rate=STRENGTH_LEARNING_RATE):
    engine = RatingEngine(strength_learning_rate)
    ordered = df_matches.sort_values("date", kind="stable")
    rows = []
    for match in ordered.itertuples():
        neutral = bool(match.neutral)
        weight = tournament_weight(match.tournament)
        features = engine.pre_match_features(match.home_team, match.away_team, neutral, match.date)
        features["match_index"] = match.Index
        features["neutral"] = int(neutral)
        rows.append(features)
        engine.update(
            match.home_team,
            match.away_team,
            int(match.home_score),
            int(match.away_score),
            neutral,
            weight,
            match.date,
            match.home_fifa_rank,
            match.away_fifa_rank,
        )
    df_features = pd.DataFrame(rows).set_index("match_index")
    return df_matches.drop(columns=["neutral"]).join(df_features), engine


def add_log_rating_goals(frame):
    frame = frame.copy()
    frame["log_rating_home_goals"] = np.log(frame["rating_home_goals"])
    frame["log_rating_away_goals"] = np.log(frame["rating_away_goals"])
    return frame


def matchup_features(state, home_team, away_team, neutral):
    home = state["teams"][home_team]
    away = state["teams"][away_team]
    home_boost = 0.0 if neutral else state["log_home_advantage"]
    elo_advantage = 0.0 if neutral else ELO_HOME_ADVANTAGE
    features = {f"home_{key}": value for key, value in home.items()}
    features.update({f"away_{key}": value for key, value in away.items()})
    features["elo_difference"] = home["elo"] - away["elo"] + elo_advantage
    features["rating_home_goals"] = math.exp(state["log_goals"] + home_boost + home["attack"] - away["defense"])
    features["rating_away_goals"] = math.exp(state["log_goals"] + away["attack"] - home["defense"])
    features["log_rating_home_goals"] = math.log(features["rating_home_goals"])
    features["log_rating_away_goals"] = math.log(features["rating_away_goals"])
    features["neutral"] = int(neutral)
    return features
