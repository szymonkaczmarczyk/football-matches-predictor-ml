import io
import json
import logging
import re
import sys
import time
import urllib.request

import pandas as pd

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(levelname)s - %(message)s",
    handlers=[logging.StreamHandler(sys.stdout)],
)

RESULTS_URL = "https://raw.githubusercontent.com/martj42/international_results/master/results.csv"
HISTORICAL_RANKING_URL = "https://raw.githubusercontent.com/Dato-Futbol/fifa-ranking/master/ranking_fifa_historical.csv"
FIFA_RANKING_PAGE_URL = "https://inside.fifa.com/fifa-rankings/world-ranking/men"
FIFA_LEGACY_RANKING_URL = "https://inside.fifa.com/api/ranking-overview?locale=en&dateId={release_id}"
FIFA_SCHEDULE_RANKING_URL = "https://api.fifa.com/api/v3/fifarankings/rankings/rankingsbyschedule?rankingScheduleId={release_id}&language=en"
RELEASE_PATTERN = re.compile(r'\{"id":"([^"]+)","date":"(\d{4}-\d{2}-\d{2})"')
MINIMUM_TEAMS_PER_RELEASE = 200
SECONDS_BETWEEN_REQUESTS = 1.0
RANKING_COLUMNS = ["rank", "country_full", "country_abrv", "total_points", "rank_date"]


def fetch(url):
    request = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(request, timeout=60) as response:
        return response.read()


def download_results(output_path):
    logging.info(f"Downloading match results from {RESULTS_URL}...")
    df_results = pd.read_csv(io.BytesIO(fetch(RESULTS_URL)))
    df_results.to_csv(output_path, index=False)
    logging.info(
        f"Saved {len(df_results)} matches ({df_results['date'].min()} to {df_results['date'].max()}) to {output_path}"
    )


def load_historical_ranking():
    logging.info(f"Downloading historical FIFA ranking from {HISTORICAL_RANKING_URL}...")
    df = pd.read_csv(io.BytesIO(fetch(HISTORICAL_RANKING_URL)))
    df = df.dropna(subset=["total_points"]).copy()
    df["country_full"] = df["team"].str.replace(r" \(unranked\)$", "", regex=True)
    df["rank"] = (
        df.groupby("date")["total_points"].rank(ascending=False, method="min").astype(int)
    )
    df = df.rename(columns={"team_short": "country_abrv", "date": "rank_date"})
    return df[RANKING_COLUMNS]


def list_ranking_releases(after_date):
    page = fetch(FIFA_RANKING_PAGE_URL).decode("utf-8")
    releases = {date: release_id for release_id, date in RELEASE_PATTERN.findall(page)}
    return sorted((date, release_id) for date, release_id in releases.items() if date > after_date)


def parse_legacy_release(payload, release_date):
    return [
        {
            "rank": item["rankingItem"]["rank"],
            "country_full": item["rankingItem"]["name"],
            "country_abrv": item["rankingItem"]["countryCode"],
            "total_points": item["rankingItem"]["totalPoints"],
            "rank_date": release_date,
        }
        for item in payload.get("rankings", [])
    ]


def parse_schedule_release(payload, release_date):
    return [
        {
            "rank": item["Rank"],
            "country_full": item["TeamName"][0]["Description"],
            "country_abrv": item["IdCountry"],
            "total_points": item["TotalPoints"],
            "rank_date": release_date,
        }
        for item in payload.get("Results", [])
    ]


def load_release(release_date, release_id):
    if release_id.startswith("id"):
        payload = json.loads(fetch(FIFA_LEGACY_RANKING_URL.format(release_id=release_id)))
        rows = parse_legacy_release(payload, release_date)
    else:
        payload = json.loads(fetch(FIFA_SCHEDULE_RANKING_URL.format(release_id=release_id)))
        rows = parse_schedule_release(payload, release_date)
    if len(rows) < MINIMUM_TEAMS_PER_RELEASE:
        raise ValueError(f"Release {release_date} ({release_id}) returned only {len(rows)} teams")
    return pd.DataFrame(rows, columns=RANKING_COLUMNS)


def build_ranking(output_path):
    df_historical = load_historical_ranking()
    last_historical_date = df_historical["rank_date"].max()
    releases = list_ranking_releases(last_historical_date)
    logging.info(f"Fetching {len(releases)} FIFA ranking releases after {last_historical_date}...")
    frames = [df_historical]
    for release_date, release_id in releases:
        frames.append(load_release(release_date, release_id))
        logging.info(f"  {release_date}: {len(frames[-1])} teams")
        time.sleep(SECONDS_BETWEEN_REQUESTS)
    df_ranking = pd.concat(frames, ignore_index=True).sort_values(
        ["rank_date", "rank"], kind="stable"
    )
    df_ranking.to_csv(output_path, index=False)
    logging.info(
        f"Saved {len(df_ranking)} ranking rows from {df_ranking['rank_date'].nunique()} releases "
        f"({df_ranking['rank_date'].min()} to {df_ranking['rank_date'].max()}) to {output_path}"
    )


if __name__ == "__main__":
    download_results("data/results.csv")
    build_ranking("data/fifa_ranking.csv")
