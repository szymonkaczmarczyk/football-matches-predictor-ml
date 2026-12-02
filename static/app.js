const COUNTRY_CODES = {
    "Afghanistan": "af", "Albania": "al", "Algeria": "dz", "American Samoa": "as", "Andorra": "ad", "Angola": "ao", "Anguilla": "ai", "Antigua and Barbuda": "ag", "Argentina": "ar", "Armenia": "am", "Aruba": "aw", "Australia": "au", "Austria": "at", "Azerbaijan": "az",
    "Bahamas": "bs", "Bahrain": "bh", "Bangladesh": "bd", "Barbados": "bb", "Belarus": "by", "Belgium": "be", "Belize": "bz", "Benin": "bj", "Bermuda": "bm", "Bhutan": "bt", "Bolivia": "bo", "Bosnia and Herzegovina": "ba", "Botswana": "bw", "Brazil": "br", "British Virgin Islands": "vg", "Brunei": "bn", "Bulgaria": "bg", "Burkina Faso": "bf", "Burundi": "bi",
    "Cambodia": "kh", "Cameroon": "cm", "Canada": "ca", "Cape Verde": "cv", "Cayman Islands": "ky", "Central African Republic": "cf", "Chad": "td", "Chile": "cl", "China PR": "cn", "China": "cn", "Chinese Taipei": "tw", "Colombia": "co", "Comoros": "km", "Congo DR": "cd", "DR Congo": "cd", "Congo": "cg", "Cook Islands": "ck", "Costa Rica": "cr", "Croatia": "hr", "Cuba": "cu", "Curaçao": "cw", "Curacao": "cw", "Cyprus": "cy", "Czech Republic": "cz", "Czechia": "cz",
    "Denmark": "dk", "Djibouti": "dj", "Dominica": "dm", "Dominican Republic": "do",
    "Ecuador": "ec", "Egypt": "eg", "El Salvador": "sv", "England": "gb-eng", "Equatorial Guinea": "gq", "Eritrea": "er", "Estonia": "ee", "Eswatini": "sz", "Ethiopia": "et",
    "Faroe Islands": "fo", "Fiji": "fj", "Finland": "fi", "France": "fr",
    "Gabon": "ga", "Gambia": "gm", "Georgia": "ge", "Germany": "de", "Ghana": "gh", "Gibraltar": "gi", "Greece": "gr", "Grenada": "gd", "Guam": "gu", "Guatemala": "gt", "Guinea": "gn", "Guinea-Bissau": "gw", "Guyana": "gy",
    "Haiti": "ht", "Honduras": "hn", "Hong Kong": "hk", "Hungary": "hu",
    "Iceland": "is", "India": "in", "Indonesia": "id", "Iran": "ir", "Iraq": "iq", "Israel": "il", "Italy": "it", "Ivory Coast": "ci",
    "Jamaica": "jm", "Japan": "jp", "Jordan": "jo",
    "Kazakhstan": "kz", "Kenya": "ke", "Kosovo": "xk", "Kuwait": "kw", "Kyrgyz Republic": "kg", "Kyrgyzstan": "kg",
    "Laos": "la", "Latvia": "lv", "Lebanon": "lb", "Lesotho": "ls", "Liberia": "lr", "Libya": "ly", "Liechtenstein": "li", "Lithuania": "lt", "Luxembourg": "lu",
    "Macau": "mo", "Madagascar": "mg", "Malawi": "mw", "Malaysia": "my", "Maldives": "mv", "Mali": "ml", "Malta": "mt", "Mauritania": "mr", "Mauritius": "mu", "Mexico": "mx", "Moldova": "md", "Mongolia": "mn", "Montenegro": "me", "Montserrat": "ms", "Morocco": "ma", "Mozambique": "mz", "Myanmar": "mm",
    "Namibia": "na", "Nepal": "np", "Netherlands": "nl", "New Caledonia": "nc", "New Zealand": "nz", "Nicaragua": "ni", "Niger": "ne", "Nigeria": "ng", "North Korea": "kp", "North Macedonia": "mk", "Northern Ireland": "gb-nir", "Norway": "no",
    "Oman": "om",
    "Pakistan": "pk", "Palestine": "ps", "Panama": "pa", "Papua New Guinea": "pg", "Paraguay": "py", "Peru": "pe", "Philippines": "ph", "Poland": "pl", "Portugal": "pt", "Puerto Rico": "pr",
    "Qatar": "qa",
    "Republic of Ireland": "ie", "Ireland": "ie", "Romania": "ro", "Russia": "ru", "Rwanda": "rw",
    "Saint Kitts and Nevis": "kn", "St. Kitts and Nevis": "kn", "Saint Lucia": "lc", "St. Lucia": "lc", "Saint Vincent and the Grenadines": "vc", "St. Vincent and the Grenadines": "vc", "Samoa": "ws", "San Marino": "sm", "São Tomé and Príncipe": "st", "Saudi Arabia": "sa", "Scotland": "gb-sct", "Senegal": "sn", "Serbia": "rs", "Seychelles": "sc", "Sierra Leone": "sl", "Singapore": "sg", "Slovakia": "sk", "Slovenia": "si", "Solomon Islands": "sb", "Somalia": "so", "South Africa": "za", "South Korea": "kr", "South Sudan": "ss", "Spain": "es", "Sri Lanka": "lk", "Sudan": "sd", "Suriname": "sr", "Sweden": "se", "Switzerland": "ch", "Syria": "sy",
    "Tahiti": "pf", "Tajikistan": "tj", "Tanzania": "tz", "Thailand": "th", "East Timor": "tl", "Togo": "tg", "Tonga": "to", "Trinidad and Tobago": "tt", "Tunisia": "tn", "Turkey": "tr", "Türkiye": "tr", "Turkmenistan": "tm", "Turks and Caicos Islands": "tc",
    "Uganda": "ug", "Ukraine": "ua", "United Arab Emirates": "ae", "United States": "us", "USA": "us", "Uruguay": "uy", "Uzbekistan": "uz",
    "Vanuatu": "vu", "Venezuela": "ve", "Vietnam": "vn",
    "Wales": "gb-wls",
    "Yemen": "ye",
    "Zambia": "zm", "Zimbabwe": "zw"
};

const POLISH_NAME_OVERRIDES = {
    "gb-eng": "Anglia",
    "gb-sct": "Szkocja",
    "gb-wls": "Walia",
    "gb-nir": "Irlandia Północna",
    "xk": "Kosowo",
    "tw": "Chińskie Tajpej",
    "cd": "DR Konga",
    "cg": "Kongo",
    "hk": "Hongkong",
    "mo": "Makau",
    "ps": "Palestyna",
    "ci": "Wybrzeże Kości Słoniowej",
    "mm": "Mjanma",
    "kr": "Korea Południowa",
    "kp": "Korea Północna",
    "us": "USA"
};

const DEFAULT_MATCHUP = { team1: 'Poland', team2: 'Argentina' };
const PREDICT_DEBOUNCE_MS = 120;
const RANK_SCALE_LIMIT = 212;
const LONG_NAME_LENGTH = 14;
const TEAM_GROUPS = {
    national: { order: 0, label: 'Reprezentacje' },
    other: { order: 1, label: 'Drużyny regionalne i spoza FIFA' },
    historic: { order: 2, label: 'Dawne reprezentacje' }
};

const regionNames = typeof Intl.DisplayNames === 'function' ? new Intl.DisplayNames(['pl'], { type: 'region' }) : null;
const decimalFormat = new Intl.NumberFormat('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const oneDecimalFormat = new Intl.NumberFormat('pl-PL', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const integerFormat = new Intl.NumberFormat('pl-PL');
const ELO_SCALE = 400;
const longDateFormat = new Intl.DateTimeFormat('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' });
const nameCollator = new Intl.Collator('pl');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const state = {
    teams: [],
    teamsByName: new Map(),
    team1: null,
    team2: null,
    neutral: false,
    prediction: null,
    rankingUntil: null,
    requestController: null,
    debounceTimer: null,
    pickerSide: null,
    pickerOptions: [],
    pickerActiveIndex: -1,
    pickerReturnFocus: null
};

const elements = {
    headerMeta: document.getElementById('header-meta'),
    themeToggle: document.getElementById('theme-toggle'),
    venueInputs: document.querySelectorAll('input[name="venue"]'),
    swapButton: document.getElementById('swap-button'),
    alert: document.getElementById('alert'),
    alertTitle: document.getElementById('alert-title'),
    alertBody: document.getElementById('alert-body'),
    alertRetry: document.getElementById('alert-retry'),
    scoreSummary: document.getElementById('score-summary'),
    expectedGoals: document.getElementById('expected-goals'),
    verdict: document.getElementById('verdict'),
    oddsBar: document.getElementById('odds-bar'),
    oddsTooltip: document.getElementById('odds-tooltip'),
    oddsChart: document.getElementById('odds-chart'),
    factorList: document.getElementById('factor-list'),
    methodMatches: document.getElementById('method-matches'),
    picker: document.getElementById('picker'),
    pickerTitle: document.getElementById('picker-title'),
    pickerInput: document.getElementById('picker-input'),
    pickerList: document.getElementById('picker-list'),
    pickerEmpty: document.getElementById('picker-empty'),
    sides: {
        team1: sideElements('team1'),
        team2: sideElements('team2')
    }
};

function sideElements(side) {
    return {
        trigger: document.getElementById(`${side}-trigger`),
        flag: document.getElementById(`${side}-flag`),
        name: document.getElementById(`${side}-name`),
        role: document.getElementById(`${side}-role`),
        subline: document.getElementById(`${side}-subline`),
        score: document.getElementById(`${side}-score`),
        oddsName: document.getElementById(`odds-${side}-name`),
        oddsValue: document.getElementById(`odds-${side}-value`),
        legend: document.getElementById(`legend-${side}`)
    };
}

function polishName(team) {
    const code = COUNTRY_CODES[team];
    if (!code) return team;
    if (POLISH_NAME_OVERRIDES[code]) return POLISH_NAME_OVERRIDES[code];
    if (!regionNames || code.length !== 2) return team;
    try {
        return regionNames.of(code.toUpperCase()) || team;
    } catch (error) {
        return team;
    }
}

function flagUrl(team, width) {
    const code = COUNTRY_CODES[team];
    return code ? `https://flagcdn.com/w${width}/${code}.png` : null;
}

function normalizeForSearch(text) {
    return text
        .toLowerCase()
        .replace(/ł/g, 'l')
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '');
}

function displayName(team) {
    return state.teamsByName.get(team)?.displayName ?? team;
}

function sideRoleLabel(side) {
    if (state.neutral) return side === 'team1' ? 'Drużyna A' : 'Drużyna B';
    return side === 'team1' ? 'Gospodarz' : 'Gość';
}

function sideSubline(team) {
    const info = state.teamsByName.get(team);
    if (!info) return '';
    if (info.historic) return `Dawna reprezentacja, ostatni mecz w ${info.last_match.slice(0, 4)}`;
    return `Ostatni mecz: ${formatDate(info.last_match)}`;
}

function formatDate(isoDate) {
    return longDateFormat.format(new Date(`${isoDate}T12:00:00`));
}

async function fetchJson(url, options = {}) {
    const response = await fetch(url, options);
    let body = null;
    try {
        body = await response.json();
    } catch (error) {
        body = null;
    }
    if (!response.ok) {
        const failure = new Error(body?.detail || `HTTP ${response.status}`);
        failure.status = response.status;
        throw failure;
    }
    return body;
}

function showAlert(title, body, retryAction) {
    elements.alertTitle.textContent = title;
    elements.alertBody.textContent = body;
    elements.alert.hidden = false;
    elements.alertRetry.hidden = !retryAction;
    elements.alertRetry.onclick = retryAction || null;
}

function hideAlert() {
    elements.alert.hidden = true;
}

function describeFailure(error) {
    if (error.status === 503) {
        return {
            title: 'Serwer działa, ale nie ma wytrenowanych modeli',
            body: 'Uruchom po kolei src/verify_data.py, src/data_prep.py i src/train.py, a potem uruchom serwer ponownie.'
        };
    }
    if (error.status === 400) {
        return {
            title: 'Model nie mógł policzyć tego meczu',
            body: 'Wybierz dwie różne drużyny z listy. Szczegóły z serwera: ' + error.message
        };
    }
    return {
        title: 'Nie mogę połączyć się z serwerem',
        body: 'Uruchom backend poleceniem python main.py w folderze projektu i spróbuj ponownie.'
    };
}

async function loadOverview() {
    hideAlert();
    try {
        const overview = await fetchJson('/api/overview');
        state.teams = overview.teams
            .map((team) => {
                const name = polishName(team.name);
                return {
                    ...team,
                    displayName: name,
                    group: team.historic ? 'historic' : (COUNTRY_CODES[team.name] ? 'national' : 'other'),
                    searchText: normalizeForSearch(`${name} ${team.name}`)
                };
            })
            .sort((first, second) => TEAM_GROUPS[first.group].order - TEAM_GROUPS[second.group].order || nameCollator.compare(first.displayName, second.displayName));
        state.teamsByName = new Map(state.teams.map((team) => [team.name, team]));
        renderOverview(overview);
        applyInitialMatchup();
        renderTeams();
        Object.values(elements.sides).forEach((side) => { side.trigger.disabled = false; });
        schedulePrediction(0);
    } catch (error) {
        elements.headerMeta.textContent = '';
        const failure = describeFailure(error);
        showAlert(failure.title, failure.body, loadOverview);
    }
}

function renderOverview(overview) {
    elements.headerMeta.textContent = `Dane do ${formatDate(overview.data_until)} · ${integerFormat.format(overview.matches)} meczów`;
    elements.methodMatches.textContent = integerFormat.format(overview.matches);
    state.rankingUntil = overview.ranking_until;
}

function applyInitialMatchup() {
    const params = new URLSearchParams(window.location.search);
    const requested1 = params.get('a');
    const requested2 = params.get('b');
    const fallback = state.teams.filter((team) => team.group === 'national');
    state.team1 = state.teamsByName.has(requested1) ? requested1 : (state.teamsByName.has(DEFAULT_MATCHUP.team1) ? DEFAULT_MATCHUP.team1 : fallback[0]?.name);
    state.team2 = state.teamsByName.has(requested2) && requested2 !== state.team1 ? requested2 : (state.teamsByName.has(DEFAULT_MATCHUP.team2) && DEFAULT_MATCHUP.team2 !== state.team1 ? DEFAULT_MATCHUP.team2 : fallback.find((team) => team.name !== state.team1)?.name);
    state.neutral = params.get('neutral') === '1';
    elements.venueInputs.forEach((input) => { input.checked = (input.value === 'neutral') === state.neutral; });
}

function syncUrl() {
    const params = new URLSearchParams();
    params.set('a', state.team1);
    params.set('b', state.team2);
    if (state.neutral) params.set('neutral', '1');
    history.replaceState(null, '', `${window.location.pathname}?${params.toString()}`);
}

function renderTeams() {
    ['team1', 'team2'].forEach((side) => {
        const team = state[side];
        const view = elements.sides[side];
        const name = displayName(team);
        const flag = flagUrl(team, 160);
        view.name.textContent = name;
        view.name.classList.toggle('is-long', name.length > LONG_NAME_LENGTH);
        view.trigger.setAttribute('aria-label', `${sideRoleLabel(side)}: ${name}. Zmień drużynę`);
        view.role.textContent = sideRoleLabel(side);
        view.subline.textContent = sideSubline(team);
        view.oddsName.textContent = name;
        view.legend.textContent = name;
        if (flag) {
            view.flag.src = flag;
            view.flag.alt = `Flaga: ${name}`;
            view.flag.hidden = false;
        } else {
            view.flag.hidden = true;
            view.flag.removeAttribute('src');
        }
    });
}

function schedulePrediction(delay = PREDICT_DEBOUNCE_MS) {
    window.clearTimeout(state.debounceTimer);
    state.debounceTimer = window.setTimeout(runPrediction, delay);
}

async function runPrediction() {
    if (!state.team1 || !state.team2) return;
    syncUrl();
    state.requestController?.abort();
    const controller = new AbortController();
    state.requestController = controller;
    document.body.classList.add('is-predicting');
    try {
        const prediction = await fetchJson('/api/predict', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ team1: state.team1, team2: state.team2, neutral: state.neutral }),
            signal: controller.signal
        });
        hideAlert();
        state.prediction = prediction;
        renderPrediction(prediction);
    } catch (error) {
        if (error.name === 'AbortError') return;
        const failure = describeFailure(error);
        showAlert(failure.title, failure.body, () => schedulePrediction(0));
    } finally {
        if (state.requestController === controller) document.body.classList.remove('is-predicting');
    }
}

function setDigit(element, value) {
    const text = String(value);
    if (element.textContent === text) return;
    element.textContent = text;
    element.classList.remove('is-changing');
    void element.offsetWidth;
    element.classList.add('is-changing');
}

function animateNumber(element, target, suffix) {
    const start = Number.parseFloat(element.dataset.value ?? '0') || 0;
    element.dataset.value = String(target);
    if (reducedMotion.matches || start === target) {
        element.textContent = `${target}${suffix}`;
        return;
    }
    const duration = 600;
    const startedAt = performance.now();
    const tick = (now) => {
        const progress = Math.min(1, (now - startedAt) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        element.textContent = `${Math.round(start + (target - start) * eased)}${suffix}`;
        if (progress < 1 && element.dataset.value === String(target)) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
}

function renderPrediction(prediction) {
    const name1 = displayName(state.team1);
    const name2 = displayName(state.team2);
    const { team1: score1, team2: score2 } = prediction.predicted_score;
    const probabilities = prediction.probabilities;
    const expected = prediction.details?.expected_goals;

    setDigit(elements.sides.team1.score, score1);
    setDigit(elements.sides.team2.score, score2);
    elements.scoreSummary.textContent = `Najbardziej prawdopodobny wynik: ${name1} ${score1}, ${name2} ${score2}.`;
    elements.expectedGoals.textContent = expected
        ? `Oczekiwane bramki: ${decimalFormat.format(expected.team1)} i ${decimalFormat.format(expected.team2)}`
        : '';

    animateNumber(elements.sides.team1.oddsValue, probabilities.team1, '%');
    animateNumber(document.getElementById('odds-draw-value'), probabilities.draw, '%');
    animateNumber(elements.sides.team2.oddsValue, probabilities.team2, '%');

    const segments = elements.oddsBar.querySelectorAll('.odds-segment');
    segments[0].style.flexBasis = `${probabilities.team1}%`;
    segments[1].style.flexBasis = `${probabilities.draw}%`;
    segments[2].style.flexBasis = `${probabilities.team2}%`;
    elements.oddsBar.setAttribute('aria-label', `Szanse: ${name1} wygrywa ${probabilities.team1}%, remis ${probabilities.draw}%, ${name2} wygrywa ${probabilities.team2}%.`);

    renderVerdict(name1, name2, probabilities);
    renderFactors(prediction.details, name1, name2);
}

function renderVerdict(name1, name2, probabilities) {
    const leaderIsTeam1 = probabilities.team1 >= probabilities.team2;
    const leaderName = leaderIsTeam1 ? name1 : name2;
    const leaderChance = Math.max(probabilities.team1, probabilities.team2);
    const gap = Math.abs(probabilities.team1 - probabilities.team2);
    const verdict = elements.verdict;
    verdict.replaceChildren();
    const headline = document.createElement('strong');
    if (gap < 8) {
        headline.textContent = 'Mecz bez faworyta.';
        verdict.append(headline, ` Szanse obu drużyn różnią się o ${gap} pkt proc., a remis ma ${probabilities.draw}%.`);
        return;
    }
    const level = leaderChance >= 60 ? 'Wyraźny faworyt' : leaderChance >= 45 ? 'Faworyt' : 'Lekki faworyt';
    headline.textContent = `${level}: ${leaderName}.`;
    verdict.append(headline, ` Szansa na zwycięstwo ${leaderChance}%, na remis ${probabilities.draw}%.`);
}

function shareOf(value1, value2) {
    const total = value1 + value2;
    return total > 0 ? (value1 / total) * 100 : 50;
}

function buildFactorRow({ title, note, value1, value2, leader, parts }) {
    const row = document.createElement('li');
    row.className = 'factor-row';

    const left = document.createElement('span');
    left.className = 'factor-value';
    left.textContent = value1;
    if (leader !== 'team2') left.classList.add('is-leading');

    const right = document.createElement('span');
    right.className = 'factor-value';
    right.textContent = value2;
    if (leader !== 'team1') right.classList.add('is-leading');

    const body = document.createElement('div');
    body.className = 'factor-body';
    const titleElement = document.createElement('p');
    titleElement.className = 'factor-title';
    titleElement.textContent = title;
    const tug = document.createElement('div');
    tug.className = 'tug';
    tug.setAttribute('aria-hidden', 'true');
    if (!parts) tug.classList.add('is-neutral');
    (parts || [{ outcome: 'team1', share: 50 }, { outcome: 'team2', share: 50 }]).forEach((part) => {
        const segment = document.createElement('span');
        segment.className = 'tug-part';
        segment.dataset.outcome = part.outcome;
        segment.style.flexBasis = `${part.share}%`;
        tug.append(segment);
    });
    const noteElement = document.createElement('p');
    noteElement.className = 'factor-note';
    noteElement.textContent = note;
    body.append(titleElement, tug, noteElement);

    row.append(left, body, right);
    return row;
}

function leaderOf(value1, value2) {
    if (value1 === value2) return 'even';
    return value1 > value2 ? 'team1' : 'team2';
}

function rankStrength(rank) {
    return Math.log(RANK_SCALE_LIMIT / rank);
}

function buildRankRow(team1, team2, name1, name2) {
    const rankingDate = state.rankingUntil ? formatDate(state.rankingUntil) : 'ostatniego notowania w danych';
    const formatRank = (rank) => (rank === null ? 'brak' : `${rank}.`);
    const unranked = [[team1, name1], [team2, name2]].filter(([team]) => team.fifa_rank === null).map(([, name]) => name);
    if (unranked.length > 0) {
        return buildFactorRow({
            title: 'Ranking FIFA',
            note: `${unranked.join(' i ')} nie ${unranked.length > 1 ? 'mają' : 'ma'} miejsca w rankingu FIFA, więc model przyjmuje 150. pozycję.`,
            value1: formatRank(team1.fifa_rank),
            value2: formatRank(team2.fifa_rank),
            leader: 'even',
            parts: null
        });
    }
    const rankShare = shareOf(rankStrength(team1.fifa_rank), rankStrength(team2.fifa_rank));
    return buildFactorRow({
        title: 'Ranking FIFA',
        note: `Miejsce w rankingu z ${rankingDate}, ostatniego w danych. Niższe miejsce to silniejsza drużyna.`,
        value1: formatRank(team1.fifa_rank),
        value2: formatRank(team2.fifa_rank),
        leader: leaderOf(team2.fifa_rank, team1.fifa_rank),
        parts: [{ outcome: 'team1', share: rankShare }, { outcome: 'team2', share: 100 - rankShare }]
    });
}

function renderFactors(details, name1, name2) {
    if (!details) return;
    const { team1, team2, h2h } = details;
    const formShare = shareOf(team1.weighted_form, team2.weighted_form);
    const eloShare = 100 / (1 + 10 ** ((team2.elo - team1.elo) / ELO_SCALE));
    const attackShare = shareOf(team1.attack_goals, team2.attack_goals);
    const defenseShare = shareOf(team2.defense_goals, team1.defense_goals);

    const rows = [
        buildFactorRow({
            title: 'Ranking Elo',
            note: 'Liczony po każdym meczu od 1872 roku. Rośnie za wygrane z mocnymi rywalami, pasek to szansa na wygraną z samego Elo.',
            value1: integerFormat.format(team1.elo),
            value2: integerFormat.format(team2.elo),
            leader: leaderOf(team1.elo, team2.elo),
            parts: [{ outcome: 'team1', share: eloShare }, { outcome: 'team2', share: 100 - eloShare }]
        }),
        buildFactorRow({
            title: 'Atak',
            note: 'Ile bramek drużyna strzeliłaby przeciętnemu rywalowi. Gol z mocnym rywalem liczy się bardziej niż ze słabym.',
            value1: oneDecimalFormat.format(team1.attack_goals),
            value2: oneDecimalFormat.format(team2.attack_goals),
            leader: leaderOf(team1.attack_goals, team2.attack_goals),
            parts: [{ outcome: 'team1', share: attackShare }, { outcome: 'team2', share: 100 - attackShare }]
        }),
        buildFactorRow({
            title: 'Obrona',
            note: 'Ile bramek drużyna straciłaby z przeciętnym rywalem. Mniej znaczy lepiej.',
            value1: oneDecimalFormat.format(team1.defense_goals),
            value2: oneDecimalFormat.format(team2.defense_goals),
            leader: leaderOf(team2.defense_goals, team1.defense_goals),
            parts: [{ outcome: 'team1', share: defenseShare }, { outcome: 'team2', share: 100 - defenseShare }]
        }),
        buildFactorRow({
            title: 'Forma',
            note: 'Średnio punktów na mecz, nowsze mecze ważą więcej. Maksimum to 3.',
            value1: decimalFormat.format(team1.weighted_form),
            value2: decimalFormat.format(team2.weighted_form),
            leader: leaderOf(team1.weighted_form, team2.weighted_form),
            parts: [{ outcome: 'team1', share: formShare }, { outcome: 'team2', share: 100 - formShare }]
        }),
        buildRankRow(team1, team2, name1, name2)
    ];

    if (h2h.matches > 0) {
        const toShare = (count) => (count / h2h.matches) * 100;
        rows.push(buildFactorRow({
            title: 'Mecze między sobą',
            note: `${h2h.matches} ${pluralMatches(h2h.matches)}. Bilans: ${name1} ${h2h.team1_wins}, ${pluralDraws(h2h.draws)} ${h2h.draws}, ${name2} ${h2h.team2_wins}.`,
            value1: String(h2h.team1_wins),
            value2: String(h2h.team2_wins),
            leader: leaderOf(h2h.team1_wins, h2h.team2_wins),
            parts: [
                { outcome: 'team1', share: toShare(h2h.team1_wins) },
                { outcome: 'draw', share: toShare(h2h.draws) },
                { outcome: 'team2', share: toShare(h2h.team2_wins) }
            ]
        }));
    } else {
        rows.push(buildFactorRow({
            title: 'Mecze między sobą',
            note: 'Te drużyny jeszcze ze sobą nie grały, więc model zakłada wyrównany bilans.',
            value1: '0',
            value2: '0',
            leader: 'even',
            parts: null
        }));
    }

    elements.factorList.replaceChildren(...rows);
}

function pluralMatches(count) {
    return pluralize(count, 'mecz', 'mecze', 'meczów');
}

function pluralDraws(count) {
    return pluralize(count, 'remis', 'remisy', 'remisów');
}

function pluralize(count, one, few, many) {
    if (count === 1) return one;
    const lastDigit = count % 10;
    const lastTwo = count % 100;
    if (lastDigit >= 2 && lastDigit <= 4 && (lastTwo < 12 || lastTwo > 14)) return few;
    return many;
}

function setTeam(side, team) {
    const otherSide = side === 'team1' ? 'team2' : 'team1';
    if (state[otherSide] === team) {
        state[otherSide] = state[side];
    }
    state[side] = team;
    renderTeams();
    schedulePrediction();
}

function swapTeams() {
    if (!state.team1 || !state.team2) return;
    [state.team1, state.team2] = [state.team2, state.team1];
    renderTeams();
    schedulePrediction(0);
}

function setNeutral(neutral) {
    state.neutral = neutral;
    elements.venueInputs.forEach((input) => { input.checked = (input.value === 'neutral') === neutral; });
    renderTeams();
    schedulePrediction(0);
}

function openPicker(side) {
    if (!state.teams.length) return;
    state.pickerSide = side;
    state.pickerReturnFocus = elements.sides[side].trigger;
    elements.pickerTitle.textContent = state.neutral
        ? `Wybierz ${side === 'team1' ? 'drużynę A' : 'drużynę B'}`
        : `Wybierz ${side === 'team1' ? 'gospodarza' : 'gościa'}`;
    elements.pickerInput.value = '';
    elements.picker.hidden = false;
    document.body.classList.add('has-picker');
    elements.sides[side].trigger.setAttribute('aria-expanded', 'true');
    renderPickerOptions('');
    elements.pickerInput.focus();
}

function closePicker() {
    if (elements.picker.hidden) return;
    elements.picker.hidden = true;
    document.body.classList.remove('has-picker');
    elements.sides[state.pickerSide].trigger.setAttribute('aria-expanded', 'false');
    state.pickerReturnFocus?.focus();
    state.pickerSide = null;
}

function renderPickerOptions(query) {
    const needle = normalizeForSearch(query.trim());
    const matches = needle
        ? state.teams.filter((team) => team.searchText.split(/\s+/).some((word) => word.startsWith(needle)) || team.searchText.includes(needle))
        : state.teams;
    const current = state[state.pickerSide];
    const items = [];
    const options = [];
    let lastGroup = null;

    matches.forEach((team) => {
        const group = TEAM_GROUPS[team.group].label;
        if (group !== lastGroup) {
            const heading = document.createElement('li');
            heading.className = 'picker-group';
            heading.setAttribute('role', 'presentation');
            heading.textContent = group;
            items.push(heading);
            lastGroup = group;
        }
        const option = document.createElement('li');
        option.className = 'picker-option';
        option.id = `team-option-${options.length}`;
        option.setAttribute('role', 'option');
        option.setAttribute('aria-selected', 'false');
        option.dataset.team = team.name;
        if (team.name === current) option.classList.add('is-current');

        const flag = flagUrl(team.name, 80);
        if (flag) {
            const image = document.createElement('img');
            image.src = flag;
            image.alt = '';
            image.width = 32;
            image.height = 24;
            image.loading = 'lazy';
            option.append(image);
        } else {
            const placeholder = document.createElement('span');
            placeholder.className = 'picker-flag-fallback';
            option.append(placeholder);
        }

        const text = document.createElement('span');
        text.className = 'picker-option-text';
        const nameElement = document.createElement('span');
        nameElement.className = 'picker-option-name';
        nameElement.textContent = team.displayName;
        text.append(nameElement);
        if (team.displayName !== team.name) {
            const original = document.createElement('span');
            original.className = 'picker-option-original';
            original.textContent = team.name;
            text.append(original);
        }

        const rank = document.createElement('span');
        rank.className = 'picker-option-rank';
        rank.textContent = team.historic ? `do ${team.last_match.slice(0, 4)}` : '';

        option.append(text, rank);
        items.push(option);
        options.push(option);
    });

    elements.pickerList.replaceChildren(...items);
    elements.pickerEmpty.hidden = options.length > 0;
    state.pickerOptions = options;
    const currentIndex = needle ? 0 : options.findIndex((option) => option.dataset.team === current);
    setActiveOption(options.length ? Math.max(0, currentIndex) : -1, !needle);
}

function setActiveOption(index, alignToCenter = false, scroll = true) {
    const options = state.pickerOptions;
    if (state.pickerActiveIndex >= 0 && options[state.pickerActiveIndex]) {
        options[state.pickerActiveIndex].setAttribute('aria-selected', 'false');
    }
    state.pickerActiveIndex = index;
    if (index < 0 || !options[index]) {
        elements.pickerInput.removeAttribute('aria-activedescendant');
        return;
    }
    const option = options[index];
    option.setAttribute('aria-selected', 'true');
    elements.pickerInput.setAttribute('aria-activedescendant', option.id);
    if (scroll) option.scrollIntoView({ block: alignToCenter ? 'center' : 'nearest' });
}

function choosePickerOption(option) {
    if (!option) return;
    const side = state.pickerSide;
    closePicker();
    setTeam(side, option.dataset.team);
}

function handlePickerKeys(event) {
    const count = state.pickerOptions.length;
    if (event.key === 'ArrowDown' && count) {
        event.preventDefault();
        setActiveOption((state.pickerActiveIndex + 1) % count);
    } else if (event.key === 'ArrowUp' && count) {
        event.preventDefault();
        setActiveOption((state.pickerActiveIndex - 1 + count) % count);
    } else if (event.key === 'Enter') {
        event.preventDefault();
        choosePickerOption(state.pickerOptions[state.pickerActiveIndex]);
    } else if (event.key === 'Escape') {
        event.preventDefault();
        closePicker();
    } else if (event.key === 'Tab') {
        const focusable = [...elements.picker.querySelectorAll('button, input')];
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    }
}

function effectiveTheme() {
    const explicit = document.documentElement.dataset.theme;
    if (explicit) return explicit;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function updateThemeToggle() {
    const next = effectiveTheme() === 'dark' ? 'jasny' : 'ciemny';
    elements.themeToggle.setAttribute('aria-label', `Zmień motyw na ${next}`);
}

function toggleTheme() {
    const next = effectiveTheme() === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try {
        localStorage.setItem('theme', next);
    } catch (error) {}
    updateThemeToggle();
}

function showOddsTooltip(event) {
    const segment = event.target.closest('.odds-segment');
    if (!segment || !state.prediction) return;
    const outcome = segment.dataset.outcome;
    const probabilities = state.prediction.probabilities;
    const labels = {
        team1: `${displayName(state.team1)} wygrywa`,
        draw: 'Remis',
        team2: `${displayName(state.team2)} wygrywa`
    };
    const tooltip = elements.oddsTooltip;
    tooltip.replaceChildren();
    const title = document.createElement('strong');
    const swatch = document.createElement('span');
    swatch.className = 'swatch';
    swatch.dataset.outcome = outcome;
    title.append(swatch, labels[outcome]);
    const value = document.createElement('span');
    value.textContent = `${probabilities[outcome]}% szans według modelu`;
    tooltip.append(title, value);
    const chartBox = elements.oddsChart.getBoundingClientRect();
    const segmentBox = segment.getBoundingClientRect();
    const center = segmentBox.left + segmentBox.width / 2 - chartBox.left;
    const clamped = Math.min(Math.max(center, 100), chartBox.width - 100);
    tooltip.style.left = `${clamped}px`;
    tooltip.hidden = false;
}

function hideOddsTooltip() {
    elements.oddsTooltip.hidden = true;
}

function isTypingTarget(target) {
    return target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target?.isContentEditable;
}

function handleShortcuts(event) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (!elements.picker.hidden || isTypingTarget(event.target)) return;
    if (!state.teams.length) return;
    const key = event.key.toLowerCase();
    if (key === 's') {
        swapTeams();
    } else if (key === 'n') {
        setNeutral(!state.neutral);
    } else if (key === '/') {
        event.preventDefault();
        openPicker('team1');
    }
}

elements.sides.team1.trigger.addEventListener('click', () => openPicker('team1'));
elements.sides.team2.trigger.addEventListener('click', () => openPicker('team2'));
elements.swapButton.addEventListener('click', swapTeams);
elements.venueInputs.forEach((input) => input.addEventListener('change', () => setNeutral(input.value === 'neutral')));
elements.themeToggle.addEventListener('click', toggleTheme);
elements.pickerInput.addEventListener('input', () => renderPickerOptions(elements.pickerInput.value));
elements.picker.addEventListener('keydown', handlePickerKeys);
elements.picker.addEventListener('click', (event) => {
    if (event.target.closest('[data-close-picker]')) {
        closePicker();
        return;
    }
    choosePickerOption(event.target.closest('.picker-option'));
});
elements.pickerList.addEventListener('pointermove', (event) => {
    const option = event.target.closest('.picker-option');
    if (!option) return;
    const index = state.pickerOptions.indexOf(option);
    if (index !== state.pickerActiveIndex) setActiveOption(index, false, false);
});
elements.oddsBar.addEventListener('pointermove', showOddsTooltip);
elements.oddsBar.addEventListener('pointerleave', hideOddsTooltip);
document.addEventListener('keydown', handleShortcuts);
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', updateThemeToggle);

updateThemeToggle();
loadOverview();
