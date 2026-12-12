//this teambuilder builds an squad prioterising the players with the highest points first, HPF (greedy).
import { getFPLData, getAllPlayers, getPlayerId } from "../fpl.js";
import { displayPlayers } from "../players.js";

//how many players you courrently have from each club
let playersPerClub = {
    "Ars": 0,
    "Asv": 0,
    "Bom": 0,
    "Bre": 0,
    "Bri": 0,
    "Bur": 0,
    "Che": 0,
    "Cry": 0,
    "Eve": 0,
    "Ful": 0,
    "Lee": 0,
    "Liv": 0,
    "ManC": 0,
    "ManU": 0,
    "New": 0,
    "Not": 0,
    "Sun": 0,
    "Tot": 0,
    "Wes": 0,
    "Wol": 0
};

//club names associated to their abriviations for functions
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

//different positions, gona get used leter, courrently no real use.
let positions = {
    gk1: null,
    gk2: null,
    def1: null,
    def2: null,
    def3: null,
    def4: null,
    def5: null,
    mid1: null,
    mid2: null,
    mid3: null,
    mid4: null,
    mid5: null,
    att1: null,
    att2: null,
    att3: null
};

export function BuildTeamHPF() {
    const Allplayers = getAllPlayers();

    const positionLimits = {
        1: 2, // Goalkeepers
        2: 5, // Defenders
        3: 5, // Midfielders
        4: 3  // Forwards
    };

    const selectedPlayers = [];
    const positionCounts = {
        1: 0,
        2: 0,
        3: 0,
        4: 0
    };

    const clubCounts = { ...playersPerClub };

    let moneyLeft = 100;

    // Sort players by total points, highest first
    const sortedPlayers = [...Allplayers].sort(
        (a, b) => b.totalPoints - a.totalPoints
    );

    // Go through players from highest to lowest points
    for (const player of sortedPlayers) {

        // Basic validation
        if (!player || player.id == null) continue;

        const {
            price,
            position,
            club,
            chanceOfPlaying,
            gamesPlayed
        } = player;

        // Check that the player's data is valid
        if (
            !Number.isFinite(price) ||
            !Number.isFinite(position) ||
            !Number.isFinite(player.totalPoints)
        ) continue;

        // Check player eligibility
        if (gamesPlayed < 4) continue;
        if (chanceOfPlaying == null || chanceOfPlaying < 74) continue;

        // Check position
        if (positionCounts[position] === undefined) continue;

        // Check if we already have enough players in this position
        if (positionCounts[position] >= positionLimits[position]) continue;

        // Check budget
        if (price > moneyLeft) continue;

        // Check club limit
        const clubKey = clubNames[club];

        if (!clubKey || clubCounts[clubKey] === undefined) continue;
        if (clubCounts[clubKey] >= 3) continue;

        // Add player to squad
        selectedPlayers.push(player);

        // Update counters
        positionCounts[position]++;
        clubCounts[clubKey]++;
        moneyLeft -= price;
    }

    // Display final squad
    displayPlayers(selectedPlayers);

    return selectedPlayers;
}
