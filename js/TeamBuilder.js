import { getFPLData } from "./fpl.js";

export function BuildTeam() {
  let players = getAllPlayers();
  const AllPlayers = players;

  let MoneyLeft = 100;

  const positions = {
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

  const container.replaceChildren();

  players.forEach(player => {
      const price = player.price;
      const pos = player.position;
      const club = player.club;
      const COP = player.chanceOfPlaying;

      if (pos == "Forward") {
        
      }

      
  });
}
