
const BASE_URL = "https://proxy.cors.dev/https://fantasy.premierleague.com/api";
const STANDINGS_URL =
    "https://site.api.espn.com/apis/v2/sports/soccer/eng.1/standings";

let playerMap = {};

let teamFixtureData = {
    opponentsByClub: {},
    positionsByClub: {}
};

function normaliseClubName(name) {
    const key = String(name ?? "")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");

    const aliases = {
        afcbournemouth: "Bournemouth",
        bournemouth: "Bournemouth",
        brightonandhovealbion: "Brighton",
        brighton: "Brighton",
        leedsunited: "Leeds",
        leeds: "Leeds",
        newcastleunited: "Newcastle",
        newcastle: "Newcastle",
        manchestercity: "Manchester City",
        manchesterunited: "Manchester United",
        nottinghamforest: "Nottingham Forest",
        tottenhamhotspur: "Tottenham",
        westhamunited: "West Ham",
        wolverhamptonwanderers: "Wolves",
        wolves: "Wolves"
    };

    return aliases[key] ?? name;
}


async function loadLastThreeGameweekPoints(events) {
    const recentEvents = [...events]
        .filter(event => event.finished)
        .sort((a, b) => b.id - a.id)
        .slice(0, 3)
        .sort((a, b) => a.id - b.id);

    for (const player of Object.values(playerMap)) {
        player.last3Points = 0;
        player.last3Gameweeks = recentEvents.map(event => event.id);
    }

    if (recentEvents.length === 0) {
        console.warn("L3MP: No completed gameweeks available.");
        return;
    }

    const results = await Promise.allSettled(
        recentEvents.map(async event => {
            const response = await fetch(
                `${BASE_URL}/event/${event.id}/live/`,
                { credentials: "omit" }
            );

            if (!response.ok) {
                throw new Error(
                    `Could not load gameweek ${event.id}: ${response.status}`
                );
            }

            return {
                eventId: event.id,
                data: await response.json()
            };
        })
    );

    results.forEach((result, index) => {
        if (result.status !== "fulfilled") {
            console.warn(
                `L3MP: Could not load GW ${recentEvents[index].id}.`,
                result.reason
            );
            return;
        }

        const { eventId, data } = result.value;

        for (const element of data.elements ?? []) {
            const player = playerMap[element.id];
            if (!player) continue;

            const points = Number(element.stats?.total_points ?? 0);

            player.last3Points += Number.isFinite(points) ? points : 0;
        }

        console.log(`L3MP: Loaded GW ${eventId}`);
    });

    console.log(
        "L3MP gameweeks:",
        recentEvents.map(event => event.id)
    );
}


function collectStandingsEntries(node, result = []) {
    if (!node || typeof node !== "object") return result;

    if (
        Array.isArray(node.entries) &&
        node.entries.some(entry => entry.team)
    ) {
        result.push(...node.entries);
    }

    for (const [key, value] of Object.entries(node)) {
        if (key !== "entries" && value && typeof value === "object") {
            collectStandingsEntries(value, result);
        }
    }

    return result;
}

async function loadFixtureData(teams) {
    const [fixturesResult, standingsResult] = await Promise.allSettled([
        fetch(`${BASE_URL}/fixtures/`).then(response => {
            if (!response.ok) throw new Error("Could not load FPL fixtures");
            return response.json();
        }),

        fetch(STANDINGS_URL).then(response => {
            if (!response.ok) throw new Error("Could not load league standings");
            return response.json();
        })
    ]);

    const opponentsByClub = {};
    const positionsByClub = {};

    // Map FPL team IDs to their names.
    const teamNamesById = {};

    teams.forEach(team => {
        teamNamesById[team.id] = team.name;
    });

    // Find the next unplayed fixture for every club.
    if (fixturesResult.status === "fulfilled") {
        const fixtures = fixturesResult.value;

        const upcomingFixtures = fixtures
            .filter(fixture =>
                !fixture.finished &&
                fixture.kickoff_time &&
                Date.parse(fixture.kickoff_time) > Date.now()
            )
            .sort((a, b) =>
                Date.parse(a.kickoff_time) - Date.parse(b.kickoff_time)
            );

        for (const fixture of upcomingFixtures) {
            const home = teamNamesById[fixture.team_h];
            const away = teamNamesById[fixture.team_a];

            if (!home || !away) continue;

            // Only save the first upcoming fixture for each team.
            if (!opponentsByClub[home]) opponentsByClub[home] = away;
            if (!opponentsByClub[away]) opponentsByClub[away] = home;
        }
    } else {
        console.warn("FAMP: Could not load fixtures.", fixturesResult.reason);
    }

    // Load actual Premier League positions.
    if (standingsResult.status === "fulfilled") {
        const entries = collectStandingsEntries(standingsResult.value);

        entries.forEach((entry, index) => {
            const rawName =
                entry.team?.displayName ??
                entry.team?.name ??
                entry.team?.shortDisplayName;

            if (!rawName) return;

            const clubName = normaliseClubName(rawName);

            const rankStat = entry.stats?.find(stat =>
                ["rank", "playoffSeed", "position"].includes(stat.name)
            );

            const position = Number(rankStat?.value ?? index + 1);

            if (Number.isFinite(position)) {
                positionsByClub[clubName] = position;
            }
        });

        if (Object.keys(positionsByClub).length === 0) {
            console.warn("FAMP: No league positions found in standings data.");
        }
    } else {
        console.warn(
            "FAMP: Could not load league standings.",
            standingsResult.reason
        );
    }

    teamFixtureData = {
        opponentsByClub,
        positionsByClub
    };

    console.log("FAMP fixture data:", teamFixtureData);
}

export async function getFPLData() {
    try {
        const response = await fetch(
            `${BASE_URL}/bootstrap-static/`,
            { credentials: "omit" }
        );

        if (!response.ok) {
            throw new Error(`FPL API error: ${response.status}`);
        }

        const data = await response.json();
        const teams = data.teams;

        playerMap = {};

        data.elements.forEach(player => {
            const team = teams.find(t => t.id === player.team);

            playerMap[player.id] = {
                id: player.id,
                name: player.web_name,
                firstName: player.first_name,
                secondName: player.second_name,
                club: team?.name ?? "Unknown",
                totalPoints: player.total_points,
                gamesPlayed: player.starts + player.sub_appearances,
                chanceOfPlaying: player.chance_of_playing_next_round,
                price: player.now_cost / 10,
                position: player.element_type,
                last3Points: 0,
                last3Gameweeks: [],
            };
        });

        await Promise.all([
            loadFixtureData(teams),
            loadLastThreeGameweekPoints(data.events ?? [])
        ]);

        return playerMap;

    } catch (error) {
        console.error("FPL API error:", error);
        throw error;
    }
}

export function getAllPlayers() {
    return Object.values(playerMap);
}

export function getPlayerId(playerName) {
    if (typeof playerName !== "string") return -1;

    const player = Object.values(playerMap).find(
        p => p.name.toLowerCase() === playerName.toLowerCase()
    );

    return player ? player.id : null;
}

export function getPlayer(id) {
    return playerMap[id] ?? null;
}

export function getPlayersByClub(clubName) {
    return getAllPlayers().filter(
        player => player.club === clubName
    );
}

export function getPlayersByPoints() {
    return getAllPlayers().sort(
        (a, b) => b.totalPoints - a.totalPoints
    );
}

export function getTeamFixtureData() {
    return teamFixtureData;
}

