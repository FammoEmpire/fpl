
/**
 * Renders one or more expandable squads with summary statistics.
 */
export function renderSquads(squads) {
    const container = document.getElementById("playerList");
    container.replaceChildren();

    const BUDGET = 100;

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
        title.className = "squad-title";
        title.textContent =
            squad.name || squad.type || `Squad ${index + 1}`;

        const stats = document.createElement("span");
        stats.className = "squad-stats";

        const budget = squad.budget ?? BUDGET;
        const players = squad.players ?? [];

        const pointsKey = squad.pointsKey ?? "totalPoints";
        const pointsLabel = squad.pointsLabel ?? "points";

        const spent = players.reduce(
            (total, player) => total + player.price, 0
        );

        const remaining = budget - spent;

        const points = players.reduce(
            (total, player) => total + (Number(player[pointsKey]) || 0),
            0
        );

        const playerCount = `${players.length}/15 players`;
        const costText = `£${spent.toFixed(1)}m spent`;
        const remainingText = `£${remaining.toFixed(1)}m remaining`;
        const pointsText = `${points} ${pointsLabel}`;

        const statsItems = [
            playerCount,
            costText,
            remainingText,
            pointsText
        ];

        statsItems.forEach(text => {
            const item = document.createElement("span");
            item.className = "squad-stat";
            item.textContent = text;
            stats.appendChild(item);
        });

        label.append(title, stats);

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

        if (players.length === 0) {
            const empty = document.createElement("p");
            empty.className = "squad-empty";
            empty.textContent =
                "No players were selected for this squad.";
            contentInner.appendChild(empty);
        } else {
            players.forEach(player => {
                const card = document.createElement("article");
                card.className = "player-card";

                const name = document.createElement("h3");
                name.textContent = player.name;

                const details = document.createElement("p");
                const playerPoints = Number(player[pointsKey]) || 0;

                details.textContent =
                    `${player.club} | ${playerPoints} ${pointsLabel}`;

                const price = document.createElement("p");
                price.textContent =
                    `£${player.price.toFixed(1)}m`;

                card.append(name, details, price);
                playerGrid.appendChild(card);
            });

            contentInner.appendChild(playerGrid);
        }

        content.appendChild(contentInner);

        button.addEventListener("click", () => {
            const isExpanded =
                button.getAttribute("aria-expanded") === "true";

            button.setAttribute(
                "aria-expanded",
                String(!isExpanded)
            );

            panel.classList.toggle("is-collapsed", isExpanded);
        });

        panel.append(button, content);
        container.appendChild(panel);
    });
}

