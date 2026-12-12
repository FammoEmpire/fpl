import { getFPLData } from "./fpl.js";
import { BuildTeamHPF } from "./teamBuilder/HPF.js";

async function init() {
    const container = document.getElementById("playerList");

    try {
        container.textContent = "Loading FPL players...";

        await getFPLData();

        BuildTeam();

    } catch (error) {
        console.error("FPL loading error:", error);

        container.textContent =
            `Could not load players: ${error.message}`;
    }
}

init();
