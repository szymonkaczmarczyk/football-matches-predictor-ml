import numpy as np
from scipy.stats import poisson

MAX_GOALS = 10
DIXON_COLES_RHO = -0.1

GOAL_RANGE = np.arange(MAX_GOALS + 1)
HOME_WIN_MASK = np.tril(np.ones((MAX_GOALS + 1, MAX_GOALS + 1)), -1)
AWAY_WIN_MASK = HOME_WIN_MASK.T
DRAW_MASK = np.eye(MAX_GOALS + 1)
OUTCOME_MASKS = (AWAY_WIN_MASK, DRAW_MASK, HOME_WIN_MASK)


def score_matrices(home_rates, away_rates, rho=DIXON_COLES_RHO):
    home_rates = np.asarray(home_rates, dtype=float)
    away_rates = np.asarray(away_rates, dtype=float)
    matrices = (
        poisson.pmf(GOAL_RANGE[None, :, None], home_rates[:, None, None])
        * poisson.pmf(GOAL_RANGE[None, None, :], away_rates[:, None, None])
    )
    matrices[:, 0, 0] *= 1.0 - home_rates * away_rates * rho
    matrices[:, 0, 1] *= 1.0 + home_rates * rho
    matrices[:, 1, 0] *= 1.0 + away_rates * rho
    matrices[:, 1, 1] *= 1.0 - rho
    return matrices / matrices.sum(axis=(1, 2), keepdims=True)


def outcome_probabilities(matrices):
    return np.stack([(matrices * mask).sum(axis=(1, 2)) for mask in OUTCOME_MASKS], axis=1)


def most_likely_scores(matrices):
    likeliest_outcomes = outcome_probabilities(matrices).argmax(axis=1)
    scores = []
    for matrix, outcome in zip(matrices, likeliest_outcomes):
        flat_index = int((matrix * OUTCOME_MASKS[outcome]).argmax())
        scores.append(divmod(flat_index, MAX_GOALS + 1))
    return np.array(scores)
