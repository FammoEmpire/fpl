import { getFPLData } from "./fpl.js";

const playersPerClub {
    Ars: 0;
    Asv: 0,
    Bom: 0,
    Bre: 0,
    Bri: 0,
    Bur: 0,
    Che: 0,
    Cry: 0,
    Eve: 0,
    Ful: 0,
    Lee: 0,
    Liv: 0,
    ManC: 0,
    ManU: 0,
    New: 0,
    Not: 0,
    Sun: 0,
    Tot: 0,
    Wes: 0,
    Wol: 0
};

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

function addToArray(addArray, toArray) {
  addArray.forEach(key => {
    toArray.push(key);
  });
  return toArray;
}

function findClubs(players) {
  const PPG = playersPerClub;
  
  players.forEach(player => {
    const pc = player.club;
    const key = clubNames[pc];

    if (key) {
      PPG[key]++;
    }
    
  });
  return PPG;
}

export function BuildTeam() {
  let players = getAllPlayers();
  const AllPlayers = players;

  let MoneyLeft = 100;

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
      
      const PPG = findClubs(players);
    
      const price = player.price;
      const pos = player.position;
      const club = player.club;
      const COP = player.chanceOfPlaying;
      const tp = player.totalPoints;
      const gp = player.gamesPlayed;

      if (pos == "Forward") {
          b = atts[0];
          b2 = atts[1];
          b3 = atts[2];
          b4 = atts[3];
          b5 = atts[4];

          if (gp < 4) {
            continue;
          }

          if (COP == null) {
            continue;
          }

          if (COP < 74) {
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

    if (pos == "Midfielder") {
          b = mids[0];
          b2 = mids[1];
          b3 = mids[2];
          b4 = mids[3];
          b5 = mids[4];

          if (gp < 4) {
            continue;
          }

          if (COP == null) {
            continue;
          }

          if (COP < 74) {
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
          mids.length = 0;
          mids.push(b, b2, b3, b4, b5);
      }

      
  });
}
