const BASE_URL = "https://proxy.cors.dev/https://fantasy.premierleague.com/api";

let playerMap = {};

export async function getFPLData() {
    try {
        const response = await fetch(`${BASE_URL}/bootstrap-static/`, { credentials: "omit" });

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
                position: player.element_type
            };
        });

        return playerMap;

    } catch (error) {
        console.error("FPL API error:", error);
        throw error;
    }
}

// Get all players
export function getAllPlayers() {
    return Object.values(playerMap);
}
// Get ID of a player
export function getPlayerId(playerName) {
    if (typeof playerName !== "string") {
        return -1;
    }
    const player = Object.values(playerMap).find(
        p => p.name.toLowerCase() === playerName.toLowerCase()
    );

    return player ? player.id : null;
}

// Get one player by ID
export function getPlayer(id) {
    return playerMap[id] ?? null;
}

// Get players by club
export function getPlayersByClub(clubName) {
    return getAllPlayers().filter(
        player => player.club === clubName
    );
}

// Get players sorted by points
export function getPlayersByPoints() {
    return getAllPlayers().sort(
        (a, b) => b.totalPoints - a.totalPoints
    );
}
