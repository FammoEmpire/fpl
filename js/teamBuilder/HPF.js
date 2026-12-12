// Highest Points First (HPF): greedy squad selection by total points.
import { getAllPlayers } from "../fpl.js";

// Club abbreviations used to track the three-player-per-club limit.
const playersPerClub = {
    Ars: 0, Asv: 0, Bom: 0, Bre: 0, Bri: 0,
    Bur: 0, Che: 0, Cry: 0, Eve: 0, Ful: 0,
    Lee: 0, Liv: 0, ManC: 0, ManU: 0, New: 0,
    Not: 0, Sun: 0, Tot: 0, Wes: 0, Wol: 0
};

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

export function BuildTeamHPF() {
    const allPlayers = getAllPlayers();

    const positionLimits = {
        1: 2, // Goalkeepers
        2: 5, // Defenders
        3: 5, // Midfielders
        4: 3  // Forwards
    };

    const selectedPlayers = [];
    const positionCounts = { 1: 0, 2: 0, 3: 0, 4: 0 };
    const clubCounts = { ...playersPerClub };
    let moneyLeft = 100;

    const sortedPlayers = [...allPlayers].sort(
        (a, b) => b.totalPoints - a.totalPoints
    );

    for (const player of sortedPlayers) {
        if (!player || player.id == null) continue;

        const { price, position, club, chanceOfPlaying, gamesPlayed } = player;

        if (
            !Number.isFinite(price) ||
            !Number.isFinite(position) ||
            !Number.isFinite(player.totalPoints)
        ) continue;

        if (gamesPlayed < 4) continue;
        if (chanceOfPlaying == null || chanceOfPlaying < 74) continue;
        if (positionCounts[position] === undefined) continue;
        if (positionCounts[position] >= positionLimits[position]) continue;
        if (price > moneyLeft) continue;

        const clubKey = clubNames[club];
        if (!clubKey || clubCounts[clubKey] === undefined) continue;
        if (clubCounts[clubKey] >= 3) continue;

        selectedPlayers.push(player);
        positionCounts[position]++;
        clubCounts[clubKey]++;
        moneyLeft -= price;
    }

    // Return data; the page renderer is responsible for displaying the squad.
    return selectedPlayers;
}
