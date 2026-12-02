# Football Match Predictor

**Polski** · [English](README.en.md)

> Kto wygra, ile bramek i jak bardzo jesteśmy tego pewni.

Aplikacja webowa i API do przewidywania wyników meczów reprezentacji narodowych. Wybierasz dwie drużyny, a model
podaje prawdopodobieństwo zwycięstwa każdej z nich i remisu oraz najbardziej prawdopodobny wynik. Model uczy się
na ponad 48 tysiącach meczów międzynarodowych od 1872 roku i na historii rankingu FIFA.

Pod spodem są własne rankingi Elo oraz siła ataku i obrony każdej drużyny liczone względem rywali, a na nich dwie
regresje Poissona do liczby bramek gospodarza i gościa. Z rozkładu bramek wychodzą też szanse 1X2. Backend to FastAPI, frontend to czysty HTML, CSS i JavaScript bez frameworka.

![Predykcja meczu Polska - Niemcy: flagi obu drużyn, wynik 1:2 i oczekiwane bramki 1,03 i 2,15 pod spodem](docs/screenshots/predykcja.png)

## Dla kogo

- **Dla kibiców**, którzy chcą sprawdzić, jak historia i forma oceniają szanse ich drużyny, np. przed
  mundialem 2026.
- **Dla osób uczących się machine learningu** - kompletny przykład od surowego CSV, przez inżynierię cech
  i chronologiczny podział danych, po model serwowany przez API.

Czym projekt **nie jest**: nie jest narzędziem do zakładów bukmacherskich. Trafność ok. 63% na meczach z lat
2025-2026 to dobry wynik dla piłki nożnej, ale piłka nożna pozostaje bardzo losowa.

## Jak to działa

```
update_data.py   pobiera results.csv (martj42) i fifa_ranking.csv (Dato-Futbol + fifa.com)
   │
   ▼
verify_data.py   sprawdza i czyści dane
   │
   ▼
data_prep.py     dokleja ranking FIFA, liczy Elo, atak i obronę, formę i bilans meczów między sobą
   │
   ▼
train.py         trenuje modele na meczach sprzed 2025, testuje na meczach z 2025-2026
   │
   ▼
main.py          FastAPI: /api/overview, /api/predict i strona w przeglądarce
```

**Cechy meczu** (8 na każdy mecz):

| Cecha | Co mierzy |
|---|---|
| różnica Elo | ranking Elo liczony po każdym meczu od 1872 roku, waga meczu od 20 (towarzyski) do 60 (finały MŚ), większa zmiana przy wyższej wygranej, +100 dla gospodarza |
| oczekiwane bramki z siły ataku i obrony | atak gospodarza przeciw obronie gościa i odwrotnie. Po każdym meczu atak i obrona przesuwają się o różnicę między strzelonymi a oczekiwanymi bramkami, więc gol z mocnym rywalem znaczy więcej niż ze słabym |
| teren neutralny | 1, gdy mecz nie jest u żadnej z drużyn |
| ważona forma gospodarza i gościa | punkty z ostatnich 100 meczów, nowsze mecze i mecze z mocniejszymi rywalami ważą więcej |
| różnica w rankingu FIFA | ostatnia pozycja w rankingu przed dniem meczu (notowania od grudnia 1992 do listopada 2026, drużyny bez rankingu dostają 150) |
| bilans meczów między sobą | średnia różnica bramek w dotychczasowych meczach tych drużyn |

Wszystkie cechy są liczone tylko z meczów rozegranych wcześniej, żeby model nie widział przyszłości.

**Teren neutralny** - przy zaznaczonej opcji model liczy mecz z obu perspektyw (A u siebie i B u siebie)
i uśrednia oczekiwane bramki, żeby usunąć przewagę własnego boiska.

**Wynik na tablicy** - z oczekiwanych bramek powstaje rozkład wszystkich wyników (Poisson z poprawką
Dixona-Colesa na remisy). Szanse 1X2 to sumy z tego rozkładu, a pokazany wynik to najbardziej prawdopodobny
wynik w najbardziej prawdopodobnym rozstrzygnięciu. Taki wybór daje najwięcej trafień w typerze, ale remis
pojawia się na tablicy tylko wtedy, gdy jest najbardziej prawdopodobny.

## Wyniki

Test na 1 971 meczach od 1 stycznia 2025 do 17 listopada 2026, trening na 46 804 wcześniejszych meczach:

| Miara | Poprzedni model | Obecny model |
|---|---|---|
| trafność 1X2 | 61,5% | 62,8% |
| log-loss 1X2 | 0,868 | 0,829 |
| MAE bramek gospodarza | 1,09 | 1,03 |
| MAE bramek gościa | 0,90 | 0,87 |
| dokładny wynik | 9,1% | 13,1% |
| punkty w typerze (3 za wynik, 1 za rozstrzygnięcie) | 0,75 na mecz | 0,89 na mecz |

Model do strony jest potem trenowany jeszcze raz na wszystkich meczach, łącznie z testowymi. Znane
ograniczenie: przy ogromnej przewadze (powyżej ok. 4 oczekiwanych bramek) model przeszacowuje liczbę goli.

## Zrzuty ekranu

![Szanse 16%, 22% i 62% na pasku oraz porównanie Elo, ataku, obrony, formy, rankingu FIFA i bilansu meczów Polski i Niemiec](docs/screenshots/szanse.png)

| Teren neutralny, ciemny motyw | Telefon |
|---|---|
| ![Mecz Francja - Holandia na terenie neutralnym w ciemnym motywie, drużyny oznaczone jako A i B, wynik 2:1](docs/screenshots/neutralny-teren.png) | ![Widok na telefonie z meczem Polska - Holandia i wynikiem 1:2](docs/screenshots/telefon.png) |

Co umie interfejs:

- wyszukiwarka drużyn po polsku i po angielsku, działa też bez polskich znaków (np. „wybrzeze”)
- predykcja liczy się sama po zmianie drużyny albo miejsca meczu
- sekcja „Skąd ta liczba” porównuje Elo, atak, obronę, formę, ranking FIFA i bilans meczów między sobą
- skróty klawiszowe: `/` wybór drużyny, `S` zamiana stron, `N` teren neutralny
- jasny i ciemny motyw, zgodny z ustawieniem systemu
- adres strony zapamiętuje mecz (`/?a=Poland&b=Germany&neutral=1`), więc można go komuś wysłać

## Uruchomienie

Wymagany Python 3.10 lub nowszy.

1. Zainstaluj zależności:
   ```bash
   pip install -r requirements.txt
   ```
2. Pobierz aktualne dane do folderu `data/`:
   ```bash
   python -m src.update_data
   ```
   Skrypt pobiera wyniki meczów z [martj42/international_results](https://github.com/martj42/international_results),
   historię rankingu FIFA do września 2024 z [Dato-Futbol/fifa-ranking](https://github.com/Dato-Futbol/fifa-ranking)
   i nowsze notowania z [inside.fifa.com](https://inside.fifa.com/fifa-rankings/world-ranking/men).
3. Przygotuj dane i wytrenuj modele:
   ```bash
   python -m src.verify_data
   python -m src.data_prep
   python -m src.train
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

Pole `details` pokazuje, na czym model oparł predykcję: miejsce w rankingu FIFA (`null`, gdy drużyny nie ma
w rankingu), Elo, atak (bramki strzelone przeciętnemu rywalowi), obronę (bramki stracone z przeciętnym rywalem), ważoną
formę (średnio punktów na mecz, maksimum 3), bilans meczów między drużynami i oczekiwaną liczbę bramek.

Nazwy drużyn są po angielsku, tak jak w danych źródłowych. Interaktywna dokumentacja FastAPI jest pod
`/docs`.

## Struktura

```
src/
  update_data.py   pobranie wyników meczów i rankingu FIFA
  verify_data.py   sprawdzenie i czyszczenie danych
  data_prep.py     ranking FIFA, bilans meczów między sobą, zapis stanu drużyn
  ratings.py       Elo, atak i obrona, forma
  scoreline.py     rozkład wyników, szanse 1X2 i wynik na tablicy
  train.py         trening i ocena modeli
static/            frontend (HTML, CSS, JavaScript, fonty, favicon)
main.py            serwer FastAPI
data/              pliki CSV (poza gitem)
models/            wytrenowane modele .joblib (poza gitem)
docs/screenshots/  zrzuty ekranu do README
```

## Licencja

[MIT](LICENSE) © 2026 Szymon Kaczmarczyk

Dane meczów i rankingu mają własne licencje i warunki, sprawdź je u źródeł. Flagi w interfejsie pochodzą z
[flagcdn.com](https://flagcdn.com). Fonty Instrument Serif i DM Sans są hostowane lokalnie w `static/fonts/`
na licencji SIL Open Font License, pliki licencji leżą obok fontów.
