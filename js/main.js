import { getFPLData, getAllPlayers } from "./fpl.js";
import { BuildTeamHPF } from "./teamBuilder/HPF.js";
import { BuildTeamUAM } from "./teamBuilder/UAM.js";
import { BuildTeamMP } from "./teamBuilder/MP.js";
import { renderSquads } from "./players.js";

async function init() {
    const container = document.getElementById("playerList");

    try {
        container.textContent = "Loading FPL players...";

        await getFPLData();

        console.log("Players after loading:", getAllPlayers().length);

        const hpfPlayers = BuildTeamHPF();
        console.log("HPF selected:", hpfPlayers.length);

        const uamPlayers = BuildTeamUAM(getAllPlayers());
        console.log("UAM selected:", uamPlayers.length);

        const mpPlayers = BuildTeamMP(getAllPlayers());
        console.log("MP selected:", mpPlayers.length);

        const squads = [
            {
                type: "HPF",
                name: "Highest Points First (HPF)",
                players: hpfPlayers
            },
            {
                type: "UAM",
                name: "Use All Money (UAM)",
                players: uamPlayers
            },
            {
                type: "MP",
                name: "Maximum Points (MP)",
                players: mpPlayers
            }
        ];

        renderSquads(squads);

    } catch (error) {
        console.error("FPL loading error:", error);
        container.textContent = `Could not load players: ${error.message}`;
    }
}

init();
