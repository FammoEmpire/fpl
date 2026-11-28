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

  let b = null;
  let b2 = null;
  let b3 = null;
  let b4 = null;
  let b5 = null;

  const atts = [b, b2, b3, b4, b5];
  const mids = [b, b2, b3, b4, b5];
  const defs = [b, b2, b3, b4, b5];
  const gks = [b, b2, b3, b4, b5];

  players.forEach(player => {
      const price = player.price;
      const pos = player.position;
      const club = player.club;
      const COP = player.chanceOfPlaying;
      const tp = player.totalPoints;
      const gp = player.gamesPlayed;

      if (pos == "Forward") {
          b = att[0];
          b2 = att[1];
          b3 = att[2];
          b4 = att[3];
          b5 = att[4];

          if (gp < 4) {
            continue;
          }
        
          if (b == null) {
              b = player;
              continue;
          }  else if (b2 == null) {
              b2 = player;
              continue;
          } else if (b3 == null) {
              b3 = player;
              continue;
          } else if (b4 == null) {
              b4 = player;
              continue;
          } else if (b5 == null) {
              b5 = player;
              continue;
          }

          if (tp > b.totalPoints) {
            b5 = b4;
            b4 = b3;
            b3 = b2;
            b2 = b;
            b = player;
          } else if (tp > b2.totalPoints) {
            b5 = b4;
            b4 = b3;
            b3 = b2;
            b2 = player;
          } else if (tp > b3.totalPoints) {
            b5 = b4;
            b4 = b3;
            b3 = player;
          } else if (tp > b4.totalPoints) {
            b5 = b4;
            b4 = player;
          } else if (tp > b5.totalPoints) {
            b5 = player;
          } 
          atts.length = 0;
          atts.push(b, b2, b3, b4, b5);
      } 

      

      if (pos == "Forward") {

          if (gp < 4) {
            continue;
          }
        
          if (b == null) {
              b = player;
              continue;
          }  else if (b2 == null) {
              b2 = player;
              continue;
          } else if (b3 == null) {
              b3 = player;
              continue;
          } else if (b4 == null) {
              b4 = player;
              continue;
          } else if (b5 == null) {
              b5 = player;
              continue;
          }

          if (tp > b.totalPoints) {
            b5 = b4;
            b4 = b3;
            b3 = b2;
            b2 = b;
            b = player;
          } else if (tp > b2.totalPoints) {
            b5 = b4;
            b4 = b3;
            b3 = b2;
            b2 = player;
          } else if (tp > b3.totalPoints) {
            b5 = b4;
            b4 = b3;
            b3 = player;
          } else if (tp > b4.totalPoints) {
            b5 = b4;
            b4 = player;
          } else if (tp > b5.totalPoints) {
            b5 = player;
          } 
          
        
      }

      
  });
}
