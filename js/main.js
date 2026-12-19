
import {
    getFPLData,
    getAllPlayers,
    getTeamFixtureData
} from "./fpl.js";

import { BuildTeamHPF } from "./teamBuilder/HPF.js";
import { BuildTeamUAM } from "./teamBuilder/UAM.js";
import { BuildTeamMPXI } from "./teamBuilder/MPXI.js";
import { BuildTeamL3MP } from "./teamBuilder/L3MP.js";
import { BuildTeamMP } from "./teamBuilder/MP.js";
import { BuildTeamFAMP } from "./teamBuilder/FAMP.js";
import { renderSquads } from "./players.js";

async function init() {
    const container = document.getElementById("playerList");

    try {
        container.textContent = "Loading FPL players...";

        await getFPLData();

        console.log("Players after loading:", getAllPlayers().length);

        const allPlayers = getAllPlayers();

        const hpfPlayers = BuildTeamHPF();
        console.log("HPF selected:", hpfPlayers.length);

        const uamPlayers = BuildTeamUAM(allPlayers);
        console.log("UAM selected:", uamPlayers.length);

        const mpPlayers = BuildTeamMP(allPlayers);
        console.log("MP selected:", mpPlayers.length);

        const fampPlayers = BuildTeamFAMP(
            allPlayers,
            getTeamFixtureData()
        );
        console.log("FAMP selected:", fampPlayers.length);

        const mpxiPlayers = BuildTeamMPXI(allPlayers);
        console.log("MP-XI selected:", mpxiPlayers.length);

        const l3mpPlayers = BuildTeamL3MP(allPlayers);
        console.log("L3MP selected:", l3mpPlayers.length);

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
            },
            {
                type: "FAMP",
                name: "Fixture-Adjusted Maximum Points (FAMP)",
                players: fampPlayers
            },
            {
                type: "MPXI",
                name: "Maximum Points – Starting XI (MP-XI)",
                players: mpxiPlayers,
                pointsKey: "totalPoints",
                pointsLabel: "squad points"
            },
            {
                type: "L3MP",
                name: "Last 3 Gameweeks Maximum Points (L3MP)",
                players: l3mpPlayers,
                pointsKey: "last3Points",
                pointsLabel: "last 3 GW points"
            }
        ];

        renderSquads(squads);

    } catch (error) {
        console.error("FPL loading error:", error);
        container.textContent =
            `Could not load players: ${error.message}`;
    }
}

init();

