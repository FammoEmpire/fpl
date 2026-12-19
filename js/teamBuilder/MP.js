// Maximum Points (MP)
// Finds the highest-total-points squad under the FPL rules.

const BUDGET = 1000; // £100m, stored in tenths
const MAX_PLAYERS_PER_CLUB = 3;

const POSITION_LIMITS = {
    1: 2, // Goalkeepers
    2: 5, // Defenders
    3: 5, // Midfielders
    4: 3  // Forwards
};

const REQUIRED_PLAYERS = 15;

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

// Generate every valid selection of up to three players
// from one club. Equivalent selections are compressed.
function getClubOptions(players) {
    const options = new Map();

    function saveSelection(selected, counts, cost, points) {
        const key = `${counts[1]},${counts[2]},${counts[3]},${counts[4]},${cost}`;
        const existing = options.get(key);

        if (!existing || points > existing.points) {
            options.set(key, {
                counts: [...counts],
                cost,
                points,
                players: [...selected]
            });
        }
    }

    function choose(start, selected, counts, cost, points) {
        saveSelection(selected, counts, cost, points);

        if (selected.length === MAX_PLAYERS_PER_CLUB) return;

        for (let i = start; i < players.length; i++) {
            const player = players[i];
            const position = player.position;
            const price = Math.round(player.price * 10);

            if (counts[position] >= POSITION_LIMITS[position]) continue;

            const newCost = cost + price;
            if (newCost > BUDGET) continue;

            counts[position]++;

            selected.push(player);

            choose(
                i + 1,
                selected,
                counts,
                newCost,
                points + player.totalPoints
            );

            selected.pop();
            counts[position]--;
        }
    }

    choose(0, [], [0, 0, 0, 0, 0], 0, 0);

    return [...options.values()];
}

function stateKey(counts, cost) {
    return `${counts[1]},${counts[2]},${counts[3]},${counts[4]},${cost}`;
}

export function BuildTeamMP(allPlayers) {
    const eligiblePlayers = allPlayers.filter(isEligible);

    // Group eligible players by club.
    const clubs = new Map();

    for (const player of eligiblePlayers) {
        if (!clubs.has(player.club)) {
            clubs.set(player.club, []);
        }

        clubs.get(player.club).push(player);
    }

    const clubOptions = [...clubs.values()].map(getClubOptions);

    // Remaining player availability, used to discard impossible states.
    const remaining = Array.from(
        { length: clubOptions.length + 1 },
        () => [0, 0, 0, 0, 0]
    );

    for (let i = clubOptions.length - 1; i >= 0; i--) {
        remaining[i] = [...remaining[i + 1]];

        const clubPlayers = [...clubs.values()][i];

        for (const player of clubPlayers) {
            remaining[i][player.position]++;
        }
    }

    // Start with an empty squad.
    let states = new Map();

    states.set("0,0,0,0,0", {
        counts: [0, 0, 0, 0, 0],
        cost: 0,
        points: 0,
        players: []
    });

    // Process one club at a time.
    for (let i = 0; i < clubOptions.length; i++) {
        const nextStates = new Map();
        const options = clubOptions[i];

        for (const state of states.values()) {
            for (const option of options) {
                const counts = [0, 0, 0, 0, 0];

                let valid = true;
                let playerCount = 0;

                for (let position = 1; position <= 4; position++) {
                    counts[position] =
                        state.counts[position] +
                        option.counts[position];

                    playerCount += counts[position];

                    if (counts[position] > POSITION_LIMITS[position]) {
                        valid = false;
                        break;
                    }

                    // Check whether enough players remain to fill this position.
                    if (
                        counts[position] +
                        remaining[i + 1][position] <
                        POSITION_LIMITS[position]
                    ) {
                        valid = false;
                        break;
                    }
                }

                if (!valid || playerCount > REQUIRED_PLAYERS) continue;

                const cost = state.cost + option.cost;
                if (cost > BUDGET) continue;

                const points = state.points + option.points;
                const key = stateKey(counts, cost);
                const existing = nextStates.get(key);

                if (!existing || points > existing.points) {
                    nextStates.set(key, {
                        counts,
                        cost,
                        points,
                        players: [...state.players, ...option.players]
                    });
                }
            }
        }

        states = nextStates;

        if (states.size === 0) {
            console.error("MP: No valid squad could be completed.");
            return [];
        }
    }

    // Find the completed 15-player squad with the most points.
    let bestSquad = null;

    for (const state of states.values()) {
        if (state.players.length !== REQUIRED_PLAYERS) continue;

        if (
            !bestSquad ||
            state.points > bestSquad.points ||
            (
                state.points === bestSquad.points &&
                state.cost < bestSquad.cost
            )
        ) {
            bestSquad = state;
        }
    }

    if (!bestSquad) {
        console.error("MP: No valid 15-player squad found.");
        return [];
    }

    console.log("MP selected:", bestSquad.players.length);
    console.log("MP total points:", bestSquad.points);
    console.log("MP cost: £" + (bestSquad.cost / 10).toFixed(1) + "m");

    return bestSquad.players;
}
