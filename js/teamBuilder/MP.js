 // Maximum Points (MP)
 // Searches for a high-points squad while respecting FPL rules.

const BUDGET = 1000; // £100m in tenths
const MAX_PER_CLUB = 3;
const BEAM_WIDTH = 1500;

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
        player.position >= 1 &&
        player.position <= 4 &&
        (player.chanceOfPlaying == null ||
         player.chanceOfPlaying >= 74);
}

export function BuildTeamMP(allPlayers) {
    const players = allPlayers.filter(isEligible);

    const byPosition = new Map();

    for (const position of [1, 2, 3, 4]) {
        byPosition.set(
            position,
            players
                .filter(p => p.position === position)
                .sort((a, b) => b.totalPoints - a.totalPoints)
        );
    }

    // Check that enough players exist.
    for (const position of [1, 2, 3, 4]) {
        const required = positionSlots.filter(
            p => p === position
        ).length;

        if (byPosition.get(position).length < required) {
            console.error("MP: Not enough players for position", position);
            return [];
        }
    }

    // Minimum possible cost for the remaining slots.
    const cheapestRemaining = Array(16).fill(0);

    for (let i = 14; i >= 0; i--) {
        const position = positionSlots[i];
        const cheapest = Math.min(
            ...byPosition.get(position).map(p =>
                Math.round(p.price * 10)
            )
        );

        cheapestRemaining[i] =
            cheapestRemaining[i + 1] + cheapest;
    }

    // Optimistic points estimate for remaining slots.
    const maxRemainingPoints = Array(16).fill(0);

    for (let i = 14; i >= 0; i--) {
        const position = positionSlots[i];
        const best = byPosition.get(position)[0].totalPoints;

        maxRemainingPoints[i] =
            maxRemainingPoints[i + 1] + best;
    }

    let beam = [{
        players: [],
        points: 0,
        cost: 0,
        clubCounts: {}
    }];

    for (let i = 0; i < positionSlots.length; i++) {
        const position = positionSlots[i];
        const candidates = byPosition.get(position);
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

                const playerCost = Math.round(player.price * 10);
                const newCost = state.cost + playerCost;

                if (newCost > BUDGET) continue;

                if (
                    newCost + cheapestRemaining[i + 1] >
                    BUDGET
                ) continue;

                const clubCounts = { ...state.clubCounts };
                clubCounts[club] = (clubCounts[club] ?? 0) + 1;

                nextBeam.push({
                    players: [...state.players, player],
                    points: state.points + player.totalPoints,
                    cost: newCost,
                    clubCounts
                });
            }
        }

        if (nextBeam.length === 0) {
            console.error("MP: Could not complete the squad.");
            return [];
        }

        // Rank by current points plus an optimistic estimate
        // of the points still available.
        nextBeam.sort((a, b) => {
            const scoreA = a.points + maxRemainingPoints[i + 1];
            const scoreB = b.points + maxRemainingPoints[i + 1];

            return scoreB - scoreA;
        });

        beam = nextBeam.slice(0, BEAM_WIDTH);
    }

    beam.sort((a, b) =>
        b.points - a.points || a.cost - b.cost
    );

    const bestSquad = beam[0]?.players ?? [];

    console.log("MP selected:", bestSquad.length);
    console.log(
        "MP total points:",
        bestSquad.reduce((sum, p) => sum + p.totalPoints, 0)
    );
    console.log(
        "MP cost: £",
        (bestSquad.reduce(
            (sum, p) => sum + Math.round(p.price * 10), 0
        ) / 10).toFixed(1),
        "m"
    );

    return bestSquad;
}
