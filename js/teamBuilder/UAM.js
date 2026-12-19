// Use All Money (UAM): balances player points with using the £100m budget.
import { getAllPlayers } from "../fpl.js";

const BUDGET = 100;
const MAX_PLAYERS_PER_CLUB = 3;
const BEAM_WIDTH = 1200;
const SPEND_WEIGHT = 4;
const UNUSED_BUDGET_PENALTY = 0.8;

const clubNames = {
    "Arsenal": "Ars",
    "Aston Villa": "Asv",
    "Bournemouth": "Bom",
    "Brentford": "Bre",
    "Brighton": "Bri",
    "Burnley": "Bur",
    "Chelsea": "Che",
    "Crystal Palace": "Cry",
    "Everton": "Eve",
    "Fulham": "Ful",
    "Leeds": "Lee",
    "Liverpool": "Liv",
    "Manchester City": "ManC",
    "Manchester United": "ManU",
    "Newcastle": "New",
    "Nottingham Forest": "Not",
    "Sunderland": "Sun",
    "Tottenham": "Tot",
    "West Ham": "Wes",
    "Wolves": "Wol"
};

const positionSlots = [1, 1, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 4, 4, 4];

function isEligible(player) {
    return player &&
        player.id != null &&
        Number.isFinite(player.price) &&
        Number.isFinite(player.position) &&
        Number.isFinite(player.totalPoints) &&
        player.gamesPlayed >= 4 &&
        player.chanceOfPlaying != null &&
        player.chanceOfPlaying >= 74 &&
        clubNames[player.club] != null;
}

function partialScore(state) {
    // During the search, points and spend both contribute to the beam ranking.
    return state.points + SPEND_WEIGHT * state.spent;
}

function finalScore(state) {
    // At the end, unused budget is penalized more strongly as it grows.
    const unused = BUDGET - state.spent;
    return state.points - UNUSED_BUDGET_PENALTY * unused * unused;
}

export function BuildTeamUAM() {
    const players = getAllPlayers().filter(isEligible);
    const byPosition = new Map();

    for (const position of [1, 2, 3, 4]) {
        byPosition.set(
            position,
            players
                .filter(player => player.position === position)
                .sort((a, b) => (b.totalPoints + SPEND_WEIGHT * b.price) -
                    (a.totalPoints + SPEND_WEIGHT * a.price))
        );
    }

    let beam = [{ players: [], points: 0, spent: 0, clubCounts: {} }];

    for (const position of positionSlots) {
        const candidates = byPosition.get(position) ?? [];
        const nextBeam = [];

        for (const state of beam) {
            for (const player of candidates) {
                const club = clubNames[player.club];
                if ((state.clubCounts[club] ?? 0) >= MAX_PLAYERS_PER_CLUB) continue;
                if (state.spent + player.price > BUDGET + 1e-9) continue;

                // The same player can only appear once in the squad.
                if (state.players.some(selected => selected.id === player.id)) continue;

                const clubCounts = { ...state.clubCounts };
                clubCounts[club] = (clubCounts[club] ?? 0) + 1;

                nextBeam.push({
                    players: [...state.players, player],
                    points: state.points + player.totalPoints,
                    spent: state.spent + player.price,
                    clubCounts
                });
            }
        }

        if (nextBeam.length === 0) return [];

        nextBeam.sort((a, b) => partialScore(b) - partialScore(a));
        beam = nextBeam.slice(0, BEAM_WIDTH);
    }

    beam.sort((a, b) => finalScore(b) - finalScore(a));
    return beam[0]?.players ?? [];
}
