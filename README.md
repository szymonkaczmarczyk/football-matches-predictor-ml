# Football Match Predictor

**Polski** · [English](README.en.md)

> Kto wygra, ile bramek i jak bardzo jesteśmy tego pewni.

Aplikacja webowa i API do przewidywania wyników meczów reprezentacji narodowych. Wybierasz dwie drużyny, a model
podaje prawdopodobieństwo zwycięstwa każdej z nich i remisu oraz najbardziej prawdopodobny wynik. Model uczy się
na ponad 48 tysiącach meczów międzynarodowych od 1872 roku i na historii rankingu FIFA.

Pod spodem są dwa modele: kalibrowany Gradient Boosting do wyniku 1X2 i dwie regresje Poissona do liczby bramek
gospodarza i gościa. Backend to FastAPI, frontend to czysty HTML, CSS i JavaScript bez frameworka.

![Predykcja meczu Polska - Niemcy: flagi obu drużyn, wynik 1:1 i oczekiwane bramki pod spodem](docs/screenshots/predykcja.png)

## Dla kogo

- **Dla kibiców**, którzy chcą sprawdzić, jak historia i forma oceniają szanse ich drużyny, np. przed
  mundialem 2026.
- **Dla osób uczących się machine learningu** - kompletny przykład od surowego CSV, przez inżynierię cech
  i chronologiczny podział danych, po model serwowany przez API.

Czym projekt **nie jest**: nie jest narzędziem do zakładów bukmacherskich. Trafność ok. 61% na meczach z 2025
roku to dobry wynik dla piłki nożnej, ale piłka nożna pozostaje bardzo losowa.

## Jak to działa

```
results.csv + fifa_ranking.csv (Kaggle)
   │
   ▼
verify_data.py   sprawdza i czyści dane
   │
   ▼
data_prep.py     dokleja ranking FIFA, liczy formę i bilans bezpośrednich meczów
   │
   ▼
train.py         trenuje modele na meczach sprzed 2025, testuje na meczach z 2025-2026
   │
   ▼
main.py          FastAPI: /api/overview, /api/predict i strona w przeglądarce
```

**Cechy meczu** (9 na każdy mecz):

| Cecha | Co mierzy |
|---|---|
| ważona forma gospodarza i gościa | punkty z ostatnich 100 meczów, nowsze mecze ważą więcej (zanik wykładniczy) |
| ranking FIFA obu drużyn i różnica | ostatnia pozycja w rankingu przed dniem meczu (dane rankingu kończą się 17 maja 2018, później zostaje ta pozycja, drużyny bez rankingu dostają 150) |
| bilans bezpośrednich meczów | odsetek zwycięstw gospodarza i średnia różnica bramek w meczach tych drużyn |
| bramki w ostatnich 5 meczach | średnia strzelonych bramek obu drużyn |

Wszystkie cechy są liczone tylko z meczów rozegranych wcześniej, żeby model nie widział przyszłości.

**Teren neutralny** - przy zaznaczonej opcji model liczy mecz z obu perspektyw (A u siebie i B u siebie)
i uśrednia wyniki, żeby usunąć przewagę własnego boiska.

## Wyniki

Test na 1 408 meczach od 1 stycznia 2025, trening na 46 783 wcześniejszych meczach:

| Model | Miara | Wynik |
|---|---|---|
| Gradient Boosting (1X2) | trafność | 61,5% |
| Gradient Boosting (1X2) | log-loss | 0,868 |
| Poisson - bramki gospodarza | MAE | 1,10 |
| Poisson - bramki gościa | MAE | 0,89 |

Najważniejsze cechy według modelu: średnia różnica bramek w bezpośrednich meczach, różnica w rankingu FIFA
i ważona forma obu drużyn.

## Zrzuty ekranu

![Szanse 21%, 38% i 41% na pasku oraz porównanie formy, rankingu FIFA, bramek i bilansu meczów Polski i Niemiec](docs/screenshots/szanse.png)

| Teren neutralny, ciemny motyw | Telefon |
|---|---|
| ![Mecz Francja - Holandia na terenie neutralnym w ciemnym motywie, drużyny oznaczone jako A i B](docs/screenshots/neutralny-teren.png) | ![Widok na telefonie z meczem Polska - Holandia i wynikiem 1:1](docs/screenshots/telefon.png) |

Co umie interfejs:

- wyszukiwarka drużyn po polsku i po angielsku, działa też bez polskich znaków (np. „wybrzeze”)
- predykcja liczy się sama po zmianie drużyny albo miejsca meczu
- sekcja „Skąd ta liczba” porównuje formę, ranking FIFA, bramki z ostatnich 5 meczów i bilans meczów między sobą
- skróty klawiszowe: `/` wybór drużyny, `S` zamiana stron, `N` teren neutralny
- jasny i ciemny motyw, zgodny z ustawieniem systemu
- adres strony zapamiętuje mecz (`/?a=Poland&b=Germany&neutral=1`), więc można go komuś wysłać

## Uruchomienie

Wymagany Python 3.10 lub nowszy.

1. Zainstaluj zależności:
   ```bash
   pip install -r requirements.txt
   ```
2. Pobierz z Kaggle pliki `results.csv` (wyniki meczów międzynarodowych) i `fifa_ranking.csv` (historia
   rankingu FIFA) i umieść je w folderze `data/`.
3. Przygotuj dane i wytrenuj modele:
   ```bash
   python src/verify_data.py
   python src/data_prep.py
   python src/train.py
   ```
4. Uruchom serwer:
   ```bash
   python main.py
   ```
   Aplikacja działa pod adresem [http://localhost:8000](http://localhost:8000).

## API

| Metoda | Adres | Co robi |
|---|---|---|
| `GET` | `/api/teams` | Lista drużyn z danych historycznych |
| `GET` | `/api/overview` | Data ostatniego meczu i rankingu w danych, liczba meczów i drużyny z datą ich ostatniego meczu |
| `POST` | `/api/predict` | Predykcja meczu |

Przykład:

```bash
curl -X POST http://localhost:8000/api/predict \
  -H "Content-Type: application/json" \
  -d '{"team1": "Poland", "team2": "Germany", "neutral": false}'
```

```json
{
  "status": "success",
  "matchup": { "home_team": "Poland", "away_team": "Germany", "neutral": false },
  "probabilities": { "team1": 21, "draw": 38, "team2": 41 },
  "predicted_score": { "team1": 1, "team2": 1 },
  "details": {
    "team1": { "fifa_rank": 10, "weighted_form": 1.48, "recent_goals": 1.6 },
    "team2": { "fifa_rank": 1, "weighted_form": 1.97, "recent_goals": 3.2 },
    "h2h": { "matches": 22, "team1_wins": 2, "draws": 7, "team2_wins": 13 },
    "expected_goals": { "team1": 1.07, "team2": 1.41 }
  }
}
```

Pole `details` pokazuje, na czym model oparł predykcję: miejsce w rankingu FIFA (`null`, gdy drużyny nie ma
w rankingu), ważoną formę (średnio punktów na mecz, maksimum 3), średnią bramek z ostatnich 5 meczów, bilans
meczów między drużynami i oczekiwaną liczbę bramek przed zaokrągleniem.

Nazwy drużyn są po angielsku, tak jak w danych źródłowych. Interaktywna dokumentacja FastAPI jest pod
`/docs`.

## Struktura

```
src/
  verify_data.py   sprawdzenie i czyszczenie danych
  data_prep.py     ranking FIFA, forma, bilans bezpośrednich meczów
  train.py         trening i ocena modeli
static/            frontend (HTML, CSS, JavaScript, fonty, favicon)
main.py            serwer FastAPI
data/              pliki CSV (poza gitem)
models/            wytrenowane modele .joblib (poza gitem)
docs/screenshots/  zrzuty ekranu do README
```

## Licencja

[MIT](LICENSE) © 2026 Szymon Kaczmarczyk

Dane z Kaggle mają własne licencje, sprawdź je na stronach zbiorów. Flagi w interfejsie pochodzą z
[flagcdn.com](https://flagcdn.com). Fonty Instrument Serif i DM Sans są hostowane lokalnie w `static/fonts/`
na licencji SIL Open Font License, pliki licencji leżą obok fontów.
