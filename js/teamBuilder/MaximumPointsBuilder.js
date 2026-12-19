
const BUDGET = 1000; // £100m in tenths
const MAX_PER_CLUB = 3;
const BEAM_WIDTH = 1800;

const POSITION_SLOTS = [
    1, 1,
    2, 2, 2, 2, 2,
    3, 3, 3, 3, 3,
    4, 4, 4
];

function isEligible(player, pointsKey) {
    return player &&
        player.id != null &&
        Number.isFinite(player.price) &&
        Number.isFinite(player.position) &&
        Number.isFinite(player[pointsKey]) &&
        player.position >= 1 &&
        player.position <= 4 &&
        (player.chanceOfPlaying == null ||
         player.chanceOfPlaying >= 74);
}

function getBestStartingXIPoints(players, pointsKey) {
    const byPosition = {
        1: [], 2: [], 3: [], 4: []
    };

    for (const player of players) {
        byPosition[player.position].push(player[pointsKey]);
    }

    for (const position of [1, 2, 3, 4]) {
        byPosition[position].sort((a, b) => b - a);
    }

    let best = 0;

    // A legal starting XI: 1 GK, 3-5 DEF, 2-5 MID, 1-3 FWD.
    for (let defenders = 3; defenders <= 5; defenders++) {
        for (let midfielders = 2; midfielders <= 5; midfielders++) {
            const forwards = 10 - defenders - midfielders;

            if (forwards < 1 || forwards > 3) continue;
            if (defenders > byPosition[2].length) continue;
            if (midfielders > byPosition[3].length) continue;
            if (forwards > byPosition[4].length) continue;
            if (byPosition[1].length < 1) continue;

            const score =
                byPosition[1][0] +
                byPosition[2].slice(0, defenders).reduce((a, b) => a + b, 0) +
                byPosition[3].slice(0, midfielders).reduce((a, b) => a + b, 0) +
                byPosition[4].slice(0, forwards).reduce((a, b) => a + b, 0);

            best = Math.max(best, score);
        }
    }

    return best;
}

export function buildMaximumPointsSquad(
    allPlayers,
    pointsKey,
    { optimiseStartingXI = false } = {}
) {
    const players = allPlayers.filter(p => isEligible(p, pointsKey));
    const byPosition = new Map();

    for (const position of [1, 2, 3, 4]) {
        byPosition.set(
            position,
            players
                .filter(p => p.position === position)
                .sort((a, b) => b[pointsKey] - a[pointsKey])
        );
    }

    for (const position of [1, 2, 3, 4]) {
        const required = POSITION_SLOTS.filter(p => p === position).length;

        if (byPosition.get(position).length < required) {
            console.error("Not enough players for position:", position);
            return [];
        }
    }

    const cheapestRemaining = Array(16).fill(0);
    const maxRemainingPoints = Array(16).fill(0);

    for (let i = 14; i >= 0; i--) {
        const candidates = byPosition.get(POSITION_SLOTS[i]);

        cheapestRemaining[i] =
            cheapestRemaining[i + 1] +
            Math.min(...candidates.map(p => Math.round(p.price * 10)));

        maxRemainingPoints[i] =
            maxRemainingPoints[i + 1] + candidates[0][pointsKey];
    }

    let beam = [{
        players: [],
        points: 0,
        cost: 0,
        clubCounts: {}
    }];

    for (let i = 0; i < POSITION_SLOTS.length; i++) {
        const candidates = byPosition.get(POSITION_SLOTS[i]);
        const nextBeam = [];

        for (const state of beam) {
            for (const player of candidates) {
                const club = player.club;

                if ((state.clubCounts[club] ?? 0) >= MAX_PER_CLUB) {
                    continue;
                }

                if (state.players.some(p => p.id === player.id)) {
                    continue;
                }

                const cost = state.cost + Math.round(player.price * 10);

                if (cost > BUDGET) continue;
                if (cost + cheapestRemaining[i + 1] > BUDGET) continue;

                const clubCounts = { ...state.clubCounts };
                clubCounts[club] = (clubCounts[club] ?? 0) + 1;

                nextBeam.push({
                    players: [...state.players, player],
                    points: state.points + player[pointsKey],
                    cost,
                    clubCounts
                });
            }
        }

        if (nextBeam.length === 0) {
            console.error("Could not complete squad.");
            return [];
        }

        // Keep the search bounded to protect browser performance.
        nextBeam.sort((a, b) => {
            const scoreA = a.points + maxRemainingPoints[i + 1];
            const scoreB = b.points + maxRemainingPoints[i + 1];
            return scoreB - scoreA || a.cost - b.cost;
        });

        beam = nextBeam.slice(0, BEAM_WIDTH);
    }

    if (optimiseStartingXI) {
        beam.sort((a, b) => {
            const aStarters = getBestStartingXIPoints(a.players, pointsKey);
            const bStarters = getBestStartingXIPoints(b.players, pointsKey);

            // Starting XI is the priority; bench points break ties.
            return (
                (bStarters - aStarters) * 10000 ||
                b.points - a.points ||
                a.cost - b.cost
            );
        });
    } else {
        beam.sort((a, b) =>
            b.points - a.points || a.cost - b.cost
        );
    }

    const bestSquad = beam[0]?.players ?? [];

    console.log("Maximum points squad selected:", bestSquad.length);
    console.log(
        "Points:",
        bestSquad.reduce((sum, p) => sum + p[pointsKey], 0)
    );

    if (optimiseStartingXI) {
        console.log(
            "Best starting XI points:",
            getBestStartingXIPoints(bestSquad, pointsKey)
        );
    }

    return bestSquad;
}
