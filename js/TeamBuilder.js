import { getFPLData, getAllPlayers, getPlayerId } from "./fpl.js";
import { displayPlayers } from "./players.js";

//how many players you courrently have from each club
let playersPerClub = {
    "Ars": 0,
    "Asv": 0,
    "Bom": 0,
    "Bre": 0,
    "Bri": 0,
    "Bur": 0,
    "Che": 0,
    "Cry": 0,
    "Eve": 0,
    "Ful": 0,
    "Lee": 0,
    "Liv": 0,
    "ManC": 0,
    "ManU": 0,
    "New": 0,
    "Not": 0,
    "Sun": 0,
    "Tot": 0,
    "Wes": 0,
    "Wol": 0
};

//club names associated to their abriviations for functions
const clubNames = {
    "Arsenal": "Ars",
    "Aston Villa": "Asv",
    "Bournemouth": "Bom",
    "Brentford": "Bre",
    "Brighton": "Bri",
    "Burnley": "Bur",
    "Chelsea": "Che",
    "Crystal Palace": "Cry",
    "Everton": "Eve",
    "Fulham": "Ful",
    "Leeds": "Lee",
    "Liverpool": "Liv",
    "Manchester City": "ManC",
    "Manchester United": "ManU",
    "Newcastle": "New",
    "Nottingham Forest": "Not",
    "Sunderland": "Sun",
    "Tottenham": "Tot",
    "West Ham": "Wes",
    "Wolves": "Wol"
};

//different positions, gona get used leter, courrently no real use.
let positions = {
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

const PS = await getFPLData();  

function addToArray(addArray, toArray) {
  addArray.forEach(key => {
    toArray.push(key);
  });
  return toArray;
}

function findClubs(players) {
    const PPC = { ...playersPerClub };

    players.forEach(playerName => {
        if (typeof playerName !== "string") return;

        const playerID = getPlayerId(playerName);
        if (playerID == null) return;

        const player = PS[playerID];
        if (!player) return;

        const key = clubNames[player.club];

        if (key && PPC[key] !== undefined) {
            PPC[key]++;
        }
    });

    return PPC;
}

function findPrice(players) {
    let totPrice = 0;

    players.forEach(playerName => {
        if (typeof playerName !== "string") return;

        const playerID = getPlayerId(playerName);
        if (playerID == null) return;

        const player = PS[playerID];
        if (!player) return;

        totPrice += player.price;
    });

    return totPrice;
}

export function BuildTeam() {
  const Allplayers = getAllPlayers();

  let MoneyLeft = 100;

  let b = null;
  let b2 = null;
  let b3 = null;
  let b4 = null;
  let b5 = null;

  const atts = [b, b2, b3, b4, b5];
  const mids = [b, b2, b3, b4, b5];
  const defs = [b, b2, b3, b4, b5];
  const gks = [b, b2, b3, b4, b5];
  let players = [];
  let counter = 0;
  let ML = 100;

  Allplayers.forEach(player => {
      if (typeof player !== "string") {
          return;
      }
      
      counter++;
      players.length = 0;
      players = addToArray(atts, players);
      players = addToArray(mids, players);
      players = addToArray(defs, players);
      players = addToArray(gks, players);
      
      let PPC = findClubs(players);
      
      let money = findPrice(players);
      if (counter !== 0) {
          if (counter % 5 === 0) {
              ML = 100 - money;
          }
      }
      
      try {
          const playerID = getPlayerId(player);
      } catch {
          return;
      }
      if (playerID == -1) {
          return;
      }
      
      const price = PS[playerID].price;
      const pos = PS[playerID].position;
      const club = PS[playerID].club;
      const COP = PS[playerID].chanceOfPlaying;
      const tp = PS[playerID].totalPoints;
      const gp = PS[playerID].gamesPlayed;
      const keyClub = clubNames[club];
      const PFC = PPC[keyClub];

      if (pos == "Forward") {
          b = atts[0];
          b2 = atts[1];
          b3 = atts[2];
          b4 = atts[3];
          b5 = atts[4];

          if (gp < 4) {
            return;
          }

          if (price > ML) {
              return;
          }

          if (PFC > 3) {
              return;
          }

          if (COP == null) {
            return;
          }

          if (COP < 74) {
            return;
          }
        
          if (b == null) {
              b = player;
              return;
          }  else if (b2 == null) {
              b2 = player;
              return;
          } else if (b3 == null) {
              b3 = player;
              return;
          } else if (b4 == null) {
              b4 = player;
              return;
          } else if (b5 == null) {
              b5 = player;
              return;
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
          return;
          
      } else if (pos == "Midfielder") {
          b = mids[0];
          b2 = mids[1];
          b3 = mids[2];
          b4 = mids[3];
          b5 = mids[4];

          if (gp < 4) {
            return;
          }

          if (price > ML) {
              return;
          }

          if (PFC > 3) {
              return;
          }

          if (COP == null) {
            return;
          }

          if (COP < 74) {
            return;
          }
        
          if (b == null) {
              b = player;
              return;
          }  else if (b2 == null) {
              b2 = player;
              return;
          } else if (b3 == null) {
              b3 = player;
              return;
          } else if (b4 == null) {
              b4 = player;
              return;
          } else if (b5 == null) {
              b5 = player;
              return;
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
          mids.length = 0;
          mids.push(b, b2, b3, b4, b5);
          return;
          
      } else if (pos == "Defender") {
          b = defs[0];
          b2 = defs[1];
          b3 = defs[2];
          b4 = defs[3];
          b5 = defs[4];

          if (gp < 4) {
            return;
          }

          if (price > ML) {
              return;
          }

          if (PFC > 3) {
              return;
          }

          if (COP == null) {
            return;
          }

          if (COP < 74) {
            return;
          }
        
          if (b == null) {
              b = player;
              return;
          }  else if (b2 == null) {
              b2 = player;
              return;
          } else if (b3 == null) {
              b3 = player;
              return;
          } else if (b4 == null) {
              b4 = player;
              return;
          } else if (b5 == null) {
              b5 = player;
              return;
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
          defs.length = 0;
          defs.push(b, b2, b3, b4, b5);
          return;
          
      } else if (pos == "Goalkeeper") {
          b = gks[0];
          b2 = gks[1];
          b3 = gks[2];
          b4 = gks[3];
          b5 = gks[4];

          if (gp < 4) {
            return;
          }

          if (price > ML) {
              return;
          }

          if (PFC > 3) {
              return;
          }

          if (COP == null) {
            return;
          }

          if (COP < 74) {
            return;
          }
        
          if (b == null) {
              b = player;
              return;
          }  else if (b2 == null) {
              b2 = player;
              return;
          } else if (b3 == null) {
              b3 = player;
              return;
          } else if (b4 == null) {
              b4 = player;
              return;
          } else if (b5 == null) {
              b5 = player;
              return;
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
          gks.length = 0;
          gks.push(b, b2, b3, b4, b5);
          return;
      } 
      
  });
 players.length = 0;
 players = addToArray(atts, players);
 players = addToArray(mids, players);
 players = addToArray(defs, players);
 players = addToArray(gks, players);

 displayPlayers(players);
    
}
