# Football Match Predictor

[Polski](README.md) · **English**

> Who wins, how many goals, and how sure we are about it.

A web app and API that predicts results of national team matches. Pick two teams and the model gives the
probability of each team winning, the chance of a draw and the most likely score. It learns from over 48,000
international matches since 1872 and from the history of the FIFA ranking.

Under the hood there are custom Elo ratings plus attack and defense strengths of every team measured against
its opponents, feeding two Poisson regressions for home and away goals. The 1X2 odds come from the same goal
distribution. The backend is FastAPI, the frontend is plain HTML, CSS and
JavaScript with no framework.

![Prediction for Poland vs Germany: both flags, a 1:2 score and expected goals of 1.03 and 2.15 below it](docs/screenshots/predykcja.png)

## Who it is for

- **Football fans** who want to see how history and form rate their team's chances, e.g. before the 2026
  World Cup.
- **People learning machine learning** - a complete example from raw CSV through feature engineering and a
  chronological split to a model served by an API.

What it is **not**: a betting tool. About 63% accuracy on 2025-2026 matches is a good result for football, but
football stays very random.

## How it works

```
update_data.py   downloads results.csv (martj42) and fifa_ranking.csv (Dato-Futbol + fifa.com)
   │
   ▼
verify_data.py   checks and cleans the data
   │
   ▼
data_prep.py     attaches the FIFA ranking, computes Elo, attack, defense, form and head-to-head record
   │
   ▼
train.py         trains on matches before 2025, tests on matches from 2025-2026
   │
   ▼
main.py          FastAPI: /api/overview, /api/predict and the web page
```

**Match features** (8 per match):

| Feature | What it measures |
|---|---|
| Elo difference | Elo rating updated after every match since 1872, match weight from 20 (friendly) to 60 (World Cup finals), bigger change for bigger wins, +100 for the home team |
| expected goals from attack and defense | home attack against away defense and the other way round. After every match attack and defense move by the gap between scored and expected goals, so a goal against a strong opponent counts more than against a weak one |
| neutral ground | 1 when neither team plays at home |
| weighted form of both teams | points from the last 100 matches, recent matches and stronger opponents weigh more |
| FIFA rank difference | latest ranking position before the match day (releases from December 1992 to November 2026, unranked teams get 150) |
| head-to-head record | average goal difference in earlier matches between these two teams |

All features are computed only from matches played earlier, so the model never sees the future.

**Neutral ground** - when checked, the model runs the match from both sides (A at home and B at home) and
averages expected goals to remove home advantage.

**Score on the board** - expected goals turn into a distribution of all scores (Poisson with the Dixon-Coles
draw correction). The 1X2 odds are sums over that distribution and the displayed score is the most likely
score within the most likely outcome. This choice scores the most points in a prediction game, but a draw
shows up on the board only when it is the most likely outcome.

## Results

Tested on 1,971 matches from January 1, 2025 to November 17, 2026, trained on 46,804 earlier matches:

| Metric | Previous model | Current model |
|---|---|---|
| 1X2 accuracy | 61.5% | 62.8% |
| 1X2 log-loss | 0.868 | 0.829 |
| home goals MAE | 1.09 | 1.03 |
| away goals MAE | 0.90 | 0.87 |
| exact score | 9.1% | 13.1% |
| prediction game points (3 for the score, 1 for the outcome) | 0.75 per match | 0.89 per match |

The model behind the page is then refit on all matches, test matches included. Known limitation: with a huge
gap in strength (above about 4 expected goals) the model overestimates the number of goals.

## Screenshots

![Odds of 16%, 22% and 62% on a bar and a comparison of Elo, attack, defense, form, FIFA rank and head-to-head record for Poland and Germany](docs/screenshots/szanse.png)

| Neutral ground, dark theme | Phone |
|---|---|
| ![France vs Netherlands on neutral ground in the dark theme, teams labeled A and B, a 2:1 score](docs/screenshots/neutralny-teren.png) | ![Phone view with Poland vs Netherlands and a 1:2 score](docs/screenshots/telefon.png) |

The interface is in Polish. What it does:

- team search in Polish and English, also without Polish diacritics
- the prediction updates by itself when a team or the venue changes
- a "where does this number come from" section compares Elo, attack, defense, form, FIFA rank and
  the head-to-head record
- keyboard shortcuts: `/` picks a team, `S` swaps sides, `N` toggles neutral ground
- light and dark theme, following the system setting
- the URL keeps the matchup (`/?a=Poland&b=Germany&neutral=1`), so it can be shared

## Getting started

Requires Python 3.10 or newer.

1. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
2. Download the latest data into the `data/` folder:
   ```bash
   python -m src.update_data
   ```
   The script downloads match results from [martj42/international_results](https://github.com/martj42/international_results),
   the FIFA ranking history up to September 2024 from [Dato-Futbol/fifa-ranking](https://github.com/Dato-Futbol/fifa-ranking)
   and newer releases from [inside.fifa.com](https://inside.fifa.com/fifa-rankings/world-ranking/men).
3. Prepare the data and train the models:
   ```bash
   python -m src.verify_data
   python -m src.data_prep
   python -m src.train
   ```
4. Start the server:
   ```bash
   python main.py
   ```
   The app runs at [http://localhost:8000](http://localhost:8000).

## API

| Method | Path | What it does |
|---|---|---|
| `GET` | `/api/teams` | List of teams in the historical data |
| `GET` | `/api/overview` | Date of the latest match and ranking in the data, match count and teams with their latest match date |
| `POST` | `/api/predict` | Match prediction |

Example:

```bash
curl -X POST http://localhost:8000/api/predict \
  -H "Content-Type: application/json" \
  -d '{"team1": "Poland", "team2": "Germany", "neutral": false}'
```

```json
{
  "status": "success",
  "matchup": { "home_team": "Poland", "away_team": "Germany", "neutral": false },
  "probabilities": { "team1": 16, "draw": 22, "team2": 62 },
  "predicted_score": { "team1": 1, "team2": 2 },
  "details": {
    "team1": { "fifa_rank": 38, "elo": 1730, "attack_goals": 2.06, "defense_goals": 0.7, "weighted_form": 1.34 },
    "team2": { "fifa_rank": 11, "elo": 2030, "attack_goals": 3.9, "defense_goals": 0.45, "weighted_form": 1.92 },
    "h2h": { "matches": 22, "team1_wins": 2, "draws": 7, "team2_wins": 13 },
    "expected_goals": { "team1": 1.03, "team2": 2.15 }
  }
}
```

The `details` field shows what the prediction is based on: FIFA rank (`null` when the team is not ranked),
Elo, attack (goals scored against an average opponent), defense (goals conceded to an average opponent), weighted
form (average points per match, at most 3), the head-to-head record and expected goals.

Interactive FastAPI docs are available at `/docs`.

## Structure

```
src/
  update_data.py   downloads match results and the FIFA ranking
  verify_data.py   data checks and cleaning
  data_prep.py     FIFA ranking, head-to-head record, saved team state
  ratings.py       Elo, attack and defense, form
  scoreline.py     score distribution, 1X2 odds and the displayed score
  train.py         training and evaluation
static/            frontend (HTML, CSS, JavaScript, fonts, favicon)
main.py            FastAPI server
data/              CSV files (not in git)
models/            trained .joblib models (not in git)
docs/screenshots/  README screenshots
```

## License

[MIT](LICENSE) © 2026 Szymon Kaczmarczyk

The match and ranking data have their own licenses and terms, check them at the sources. Flags in the interface come from
[flagcdn.com](https://flagcdn.com). The Instrument Serif and DM Sans fonts are self-hosted in `static/fonts/`
under the SIL Open Font License, with the license files next to the fonts.
