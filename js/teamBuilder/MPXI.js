
import { buildMaximumPointsSquad } from "./MaximumPointsBuilder.js";

export function BuildTeamMPXI(allPlayers) {
    return buildMaximumPointsSquad(allPlayers, "totalPoints", {
        optimiseStartingXI: true
    });
}
