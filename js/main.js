import { getFPLData } from "./fpl.js";
import { displayPlayers } from "./players.js";

async function init() {
    const container = document.getElementById("playerList");

    try {
        container.textContent = "Loading FPL players...";

        await getFPLData();

        displayPlayers();

    } catch (error) {
        container.textContent =
            "Could not load FPL data. Please try again later.";
    }
}

init();
