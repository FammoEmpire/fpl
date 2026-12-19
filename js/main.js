import { getFPLData } from "./fpl.js";
import { BuildTeamHPF } from "./teamBuilder/HPF.js";
import { BuildTeamUAM } from "./teamBuilder/UAM.js";
import { renderSquads } from "./players.js";

async function init() {
    const container = document.getElementById("playerList");

    try {
        container.textContent = "Loading FPL players...";
        await getFPLData();

        const squads = [
            {
                type: "HPF",
                name: "Highest Points First (HPF)",
                players: BuildTeamHPF()
            },
            {
                type: "UAM",
                name: "Use All Money (UAM)",
                players: BuildTeamUAM()
            }
        ];

        renderSquads(squads);
    } catch (error) {
        console.error("FPL loading error:", error);
        container.textContent = `Could not load players: ${error.message}`;
    }
}

init();
