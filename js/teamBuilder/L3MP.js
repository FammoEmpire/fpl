
import { buildMaximumPointsSquad } from "./MaximumPointsBuilder.js";

export function BuildTeamL3MP(allPlayers) {
    return buildMaximumPointsSquad(allPlayers, "last3Points");
}
