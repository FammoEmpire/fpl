/**
 * Renders one or more squads. Each squad gets its own expandable header,
 * so adding another team-building algorithm only requires adding another
 * squad object to the array passed to renderSquads().
 *
 * Expected shape:
 * [
 *   { type: "HPF", name: "Highest Points First", players: [...] }
 * ]
 */
export function renderSquads(squads) {
    const container = document.getElementById("playerList");
    container.replaceChildren();

    squads.forEach((squad, index) => {
        const panel = document.createElement("section");
        panel.className = "squad-panel is-collapsed";

        const button = document.createElement("button");
        button.className = "squad-toggle";
        button.type = "button";
        button.setAttribute("aria-expanded", "false");

        const label = document.createElement("span");
        label.className = "squad-toggle-label";

        const title = document.createElement("span");
        title.textContent = squad.name || squad.type || `Squad ${index + 1}`;

        const count = document.createElement("span");
        count.className = "squad-count";
        const budget = squad.budget ?? 100;
        const spent = squad.players.reduce((total, player) => total + player.price, 0);
        count.textContent = `${squad.players.length} players · £${spent.toFixed(1)}m / £${budget.toFixed(1)}m`;

        label.append(title, count);

        const chevron = document.createElement("span");
        chevron.className = "squad-chevron";
        chevron.setAttribute("aria-hidden", "true");
        chevron.textContent = "▼";

        button.append(label, chevron);

        const content = document.createElement("div");
        content.className = "squad-content";

        const contentInner = document.createElement("div");
        contentInner.className = "squad-content-inner";

        const playerGrid = document.createElement("div");
        playerGrid.className = "squad-player-grid";

        if (squad.players.length === 0) {
            const empty = document.createElement("p");
            empty.className = "squad-empty";
            empty.textContent = "No players were selected for this squad.";
            contentInner.appendChild(empty);
        } else {
            squad.players.forEach(player => {
                const card = document.createElement("article");
                card.className = "player-card";

                const name = document.createElement("h3");
                name.textContent = player.name;

                const details = document.createElement("p");
                details.textContent = `${player.club} | ${player.totalPoints} points`;

                const price = document.createElement("p");
                price.textContent = `£${player.price.toFixed(1)}m`;

                card.append(name, details, price);
                playerGrid.appendChild(card);
            });

            contentInner.appendChild(playerGrid);
        }

        content.appendChild(contentInner);

        button.addEventListener("click", () => {
            const isExpanded = button.getAttribute("aria-expanded") === "true";
            button.setAttribute("aria-expanded", String(!isExpanded));
            panel.classList.toggle("is-collapsed", isExpanded);
        });

        panel.append(button, content);
        container.appendChild(panel);
    });
}
