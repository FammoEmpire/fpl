import { getAllPlayers } from "./fpl.js";

export function displayPlayers() {
    const container = document.getElementById("playerList");

    const players = getAllPlayers();

    container.replaceChildren();

    players.forEach(player => {
        const card = document.createElement("div");
        card.className = "player-card";

        const name = document.createElement("h3");
        name.textContent = player.name;

        const details = document.createElement("p");
        details.textContent =
            `${player.club} | ${player.totalPoints} points`;

        const price = document.createElement("p");
        price.textContent = `£${player.price.toFixed(1)}m`;

        card.append(name, details, price);
        container.appendChild(card);
    });
}
