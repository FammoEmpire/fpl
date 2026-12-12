import { getFPLData } from "./fpl.js";
import { BuildTeamHPF } from "./teamBuilder/HPF.js";
import { renderSquads } from "./players.js";

async function init() {
    const container = document.getElementById("playerList");

    try {
        container.textContent = "Loading FPL players...";

        await getFPLData();

        // Keep squads as data here so additional team types can be added later.
        const squads = [
            {
                type: "HPF",
                name: "Highest Points First",
                players: BuildTeamHPF()
            }
        ];

        renderSquads(squads);
    } catch (error) {
        console.error("FPL loading error:", error);
        container.textContent = `Could not load players: ${error.message}`;
    }
}

init();
