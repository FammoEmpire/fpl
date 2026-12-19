
 // Fixture-Adjusted Maximum Points (FAMP)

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

// Calculate a multiplier based on the difference
// between the two clubs' league positions.
function getFixtureMultiplier(
    club,
    opponentsByClub,
    positionsByClub
) {
    const opponent = opponentsByClub[club];

    if (!opponent) return 1;

    const clubPosition = positionsByClub[club];
    const opponentPosition = positionsByClub[opponent];

    // Missing standings data means a neutral multiplier.
    if (
        !Number.isFinite(clubPosition) ||
        !Number.isFinite(opponentPosition)
    ) {
        return 1;
    }

    const difference = Math.abs(clubPosition - opponentPosition);

    if (difference <= 2) return 1;

    const clubIsHigher = clubPosition < opponentPosition;

    if (difference <= 7) {
        return clubIsHigher ? 1.25 : 0.75;
    }

    return clubIsHigher ? 1.5 : 0.5;
}

export function BuildTeamFAMP(allPlayers, fixtureData) {
    const opponentsByClub =
        fixtureData?.opponentsByClub ?? {};

    const positionsByClub =
        fixtureData?.positionsByClub ?? {};

    // Give each player a temporary algorithm-only score.
    const players = allPlayers
        .filter(isEligible)
        .map(player => {
            const multiplier = getFixtureMultiplier(
                player.club,
                opponentsByClub,
                positionsByClub
            );

            return {
                player,
                adjustedPoints: player.totalPoints * multiplier
            };
        });

    const byPosition = new Map();

    for (const position of [1, 2, 3, 4]) {
        byPosition.set(
            position,
            players
                .filter(item => item.player.position === position)
                .sort((a, b) =>
                    b.adjustedPoints - a.adjustedPoints
                )
        );
    }

    // Check that enough players are available.
    for (const position of [1, 2, 3, 4]) {
        const required = positionSlots.filter(
            p => p === position
        ).length;

        if (byPosition.get(position).length < required) {
            console.error(
                "FAMP: Not enough players for position",
                position
            );
            return [];
        }
    }

    // Calculate cheapest possible remaining players.
    const cheapestRemaining = Array(16).fill(0);

    // Calculate maximum possible remaining adjusted points.
    const maxRemainingPoints = Array(16).fill(0);

    for (let i = 14; i >= 0; i--) {
        const position = positionSlots[i];
        const candidates = byPosition.get(position);

        const cheapest = Math.min(
            ...candidates.map(item =>
                Math.round(item.player.price * 10)
            )
        );

        cheapestRemaining[i] =
            cheapestRemaining[i + 1] + cheapest;

        maxRemainingPoints[i] =
            maxRemainingPoints[i + 1] +
            candidates[0].adjustedPoints;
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
            for (const item of candidates) {
                const player = item.player;
                const club = player.club;

                if (
                    (state.clubCounts[club] ?? 0) >= MAX_PER_CLUB
                ) continue;

                if (
                    state.players.some(p => p.id === player.id)
                ) continue;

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
                    points: state.points + item.adjustedPoints,
                    cost: newCost,
                    clubCounts
                });
            }
        }

        if (nextBeam.length === 0) {
            console.error("FAMP: Could not complete the squad.");
            return [];
        }

        // Rank by adjusted points plus the best possible
        // adjusted points from the remaining positions.
        nextBeam.sort((a, b) => {
            const scoreA =
                a.points + maxRemainingPoints[i + 1];

            const scoreB =
                b.points + maxRemainingPoints[i + 1];

            return scoreB - scoreA;
        });

        beam = nextBeam.slice(0, BEAM_WIDTH);
    }

    beam.sort((a, b) =>
        b.points - a.points || a.cost - b.cost
    );

    const bestSquad = beam[0]?.players ?? [];

    const realPoints = bestSquad.reduce(
        (sum, player) => sum + player.totalPoints,
        0
    );

    console.log("FAMP selected:", bestSquad.length);
    console.log("FAMP adjusted points:", beam[0]?.points ?? 0);
    console.log("FAMP actual FPL points:", realPoints);
    console.log(
        "FAMP cost: £",
        (beam[0]?.cost / 10).toFixed(1),
        "m"
    );

    return bestSquad;
}
