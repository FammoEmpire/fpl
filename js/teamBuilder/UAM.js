// Use All Money (UAM): balances player points with using the £100m budget.
const BUDGET = 100;
const MAX_PLAYERS_PER_CLUB = 3;
const BEAM_WIDTH = 3000;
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

const positionSlots = [
    1, 1,
    2, 2, 2, 2, 2,
    3, 3, 3, 3, 3,
    4, 4, 4
];

function isEligible(player) {
    return player &&
        player.id != null &&
        Number.isFinite(player.price) &&
        Number.isFinite(player.position) &&
        Number.isFinite(player.totalPoints) &&

        // Goalkeepers can be backups with fewer appearances.
        (player.position === 1 || player.gamesPlayed >= 4) &&

        // Only reject players with explicitly poor availability.
        (player.chanceOfPlaying == null ||
         player.chanceOfPlaying >= 74);
}

const allPlayers = getAllPlayers();

console.log("UAM total players received:", allPlayers.length);
console.log("UAM sample player data:", allPlayers.slice(0, 3));

const players = allPlayers.filter(isEligible);

console.log("UAM received:", allPlayers.length);
console.log("UAM eligible:", players.length);

console.log("UAM eligible players by position:", {
    goalkeepers: players.filter(p => p.position === 1).length,
    defenders: players.filter(p => p.position === 2).length,
    midfielders: players.filter(p => p.position === 3).length,
    forwards: players.filter(p => p.position === 4).length
});

function partialScore(state) {
    return state.points + SPEND_WEIGHT * state.spent;
}

function finalScore(state) {
    const unused = BUDGET - state.spent;

    return state.points -
        UNUSED_BUDGET_PENALTY * unused * unused;
}

export function BuildTeamUAM(allPlayers) {
    const players = getAllPlayers().filter(isEligible);

    const byPosition = new Map();

    for (const position of [1, 2, 3, 4]) {
        byPosition.set(
            position,
            players
                .filter(player => player.position === position)
                .sort((a, b) =>
                    (b.totalPoints + SPEND_WEIGHT * b.price) -
                    (a.totalPoints + SPEND_WEIGHT * a.price)
                )
        );
    }

    // Check that enough eligible players exist.
    for (const position of [1, 2, 3, 4]) {
        const required = positionSlots.filter(
            slot => slot === position
        ).length;

        if (byPosition.get(position).length < required) {
            console.error(
                `UAM: Not enough eligible players for position ${position}.`
            );
            return [];
        }
    }

    // Calculate the cheapest possible cost of filling
    // every remaining position.
    const minimumRemainingCost = Array(positionSlots.length + 1).fill(0);

    for (let i = positionSlots.length - 1; i >= 0; i--) {
        const position = positionSlots[i];
        const cheapest = byPosition.get(position)[
            byPosition.get(position).length - 1
        ];

        const minimumPrice = Math.min(
            ...byPosition.get(position).map(player => player.price)
        );

        minimumRemainingCost[i] =
            minimumRemainingCost[i + 1] + minimumPrice;
    }

    let beam = [{
        players: [],
        points: 0,
        spent: 0,
        clubCounts: {}
    }];

    for (let i = 0; i < positionSlots.length; i++) {
        const position = positionSlots[i];
        const candidates = byPosition.get(position);
        const nextBeam = [];

        for (const state of beam) {
            for (const player of candidates) {
                const club = player.club;

                if (
                    (state.clubCounts[club] ?? 0) >=
                    MAX_PLAYERS_PER_CLUB
                ) continue;

                if (
                    state.players.some(
                        selected => selected.id === player.id
                    )
                ) continue;

                const newSpent = state.spent + player.price;

                // Keep enough money for the cheapest possible
                // remaining players.
                if (
                    newSpent +
                    minimumRemainingCost[i + 1] >
                    BUDGET + 1e-9
                ) continue;

                const clubCounts = { ...state.clubCounts };
                clubCounts[club] = (clubCounts[club] ?? 0) + 1;

                nextBeam.push({
                    players: [...state.players, player],
                    points: state.points + player.totalPoints,
                    spent: newSpent,
                    clubCounts
                });
            }
        }

        if (nextBeam.length === 0) {
            console.error(
                `UAM: Could not complete the squad at position slot ${i + 1}.`
            );
            return [];
        }

        nextBeam.sort(
            (a, b) => partialScore(b) - partialScore(a)
        );

        beam = nextBeam.slice(0, BEAM_WIDTH);
    }

    beam.sort(
        (a, b) => finalScore(b) - finalScore(a)
    );

    const bestSquad = beam[0]?.players ?? [];

    console.log(
        "UAM squad:",
        bestSquad.length,
        "players. Cost: £",
        bestSquad.reduce((sum, player) => sum + player.price, 0).toFixed(1),
        "m"
    );

    return bestSquad;
}
