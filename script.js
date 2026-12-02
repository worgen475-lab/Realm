(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const elements = ["Fire", "Water", "Wood"];
  const beats = { Fire: "Wood", Wood: "Water", Water: "Fire" };
  let selectedFaction = "Demonic";
  let state = null;

  const random = (min, max) => Math.random() * (max - min) + min;
  const choose = (items) => items[Math.floor(Math.random() * items.length)];
  const fmt = (n) => Number(n).toLocaleString(undefined, { maximumFractionDigits: 2 });
  const factionLabel = (f) => f.toUpperCase() + " PATH";

  document.querySelectorAll(".faction-card").forEach((button) => {
    button.addEventListener("click", () => {
      selectedFaction = button.dataset.faction;
      document.querySelectorAll(".faction-card").forEach((card) => {
        const active = card === button;
        card.classList.toggle("selected", active);
        card.setAttribute("aria-pressed", String(active));
      });
    });
  });

  $("findBtn").addEventListener("click", startBattle);
  $("restartBtn").addEventListener("click", showSetup);
  $("againBtn").addEventListener("click", showSetup);

  function startBattle() {
    const level = $("levelInput").value.trim();
    const power = Number($("powerInput").value);
    $("formError").textContent = "";
    if (!Number.isFinite(power) || power <= 0) {
      $("formError").textContent = "Enter a valid base power greater than zero.";
      $("powerInput").focus();
      return;
    }
    const opponentFaction = choose(["Demonic", "Immortal"]);
    const sameFaction = opponentFaction === selectedFaction;
    const range = sameFaction ? 0.05 : 0.10;
    const opponentPower = power * random(1 - range, 1 + range);

    state = {
      player: { level: level || "Unspecified Realm", power, faction: selectedFaction },
      opponent: { level: "Unknown Realm", power: opponentPower, faction: opponentFaction },
      modifier: sameFaction ? 0.05 : 0.10,
      match: 1, turn: 0, playerScore: 0, opponentScore: 0,
      history: [], matchOneWon: false
    };
    $("setupView").classList.add("hidden");
    $("resultView").classList.add("hidden");
    $("battleView").classList.remove("hidden");
    $("playerFaction").textContent = factionLabel(selectedFaction);
    $("opponentFaction").textContent = factionLabel(opponentFaction);
    $("playerLevel").textContent = state.player.level;
    $("opponentLevel").textContent = state.opponent.level;
    $("playerPower").textContent = fmt(power);
    $("opponentPower").textContent = fmt(opponentPower);
    $("matchNote").textContent = sameFaction
      ? "Same path matchup · opponent power randomized within ±5% · combat modifier ±5%"
      : "Different path matchup · opponent power randomized within ±10% · combat modifier ±10%";
    updateBattleUI();
    $("turnResult").textContent = "Your first move awaits...";
    $("history").innerHTML = "";
    $("battleView").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function updateBattleUI() {
    $("matchKicker").textContent = `MATCH ${state.match} OF 2`;
    $("turnCount").textContent = `TURN ${state.turn + 1} / 3`;
    $("playerScore").textContent = state.playerScore;
    $("opponentScore").textContent = state.opponentScore;
    $("turnProgress").style.width = `${(state.turn / 3) * 100}%`;
    document.querySelector(".match-stamp").innerHTML = `MATCH<br><b>0${state.match}</b>`;
    $("history").innerHTML = state.history.map((item, index) => {
      const cls = item.winner === "player" ? "won" : "lost";
      return `<div class="history-item ${cls}"><b>TURN ${index + 1}</b>${item.player} vs ${item.opponent}<br>${item.winner === "player" ? "YOU WON" : "OPPONENT WON"}</div>`;
    }).join("");
  }

  function pickElement(playerElement) {
    if (!state || state.turn >= 3) return;
    const opponentElement = choose(elements);
    const advantage = beats[playerElement] === opponentElement ? "player"
      : beats[opponentElement] === playerElement ? "opponent" : "none";
    let playerEffective = state.player.power;
    let opponentEffective = state.opponent.power;
    if (advantage === "player") {
      playerEffective *= 1 + state.modifier;
      opponentEffective *= 1 - state.modifier;
    } else if (advantage === "opponent") {
      opponentEffective *= 1 + state.modifier;
      playerEffective *= 1 - state.modifier;
    }

    let winner;
    if (advantage === "none" && Math.abs(playerEffective - opponentEffective) < 1e-9) {
      winner = Math.random() < 0.5 ? "player" : "opponent";
    } else if (Math.abs(playerEffective - opponentEffective) < 1e-9) {
      winner = Math.random() < 0.5 ? "player" : "opponent";
    } else {
      winner = playerEffective > opponentEffective ? "player" : "opponent";
    }
    if (winner === "player") state.playerScore++; else state.opponentScore++;
    state.turn++;
    state.history.push({ player: playerElement, opponent: opponentElement, winner });

    const advantageText = advantage === "none" ? "No elemental advantage."
      : advantage === "player" ? "Your element has the advantage."
      : "Your opponent's element has the advantage.";
    const outcome = winner === "player" ? "YOU WIN THIS TURN" : "OPPONENT WINS THIS TURN";
    $("turnResult").innerHTML = `<strong>${outcome}</strong><br>You chose ${playerElement}; opponent chose ${opponentElement}. ${advantageText} Effective power: ${fmt(playerEffective)} vs ${fmt(opponentEffective)}.`;
    updateBattleUI();

    if (state.turn === 3) {
      window.setTimeout(resolveMatch, 1100);
    } else {
      document.querySelectorAll(".element-btn").forEach((btn) => btn.disabled = false);
      $("turnCount").textContent = `TURN ${state.turn + 1} / 3`;
    }
  }

  function resolveMatch() {
    if (!state) return;
    const won = state.playerScore >= 2;
    if (state.match === 1 && !won) {
      finish(false, "You lost Match 1. The battle ends here; find a new opponent to try again.", "A new opponent will be generated when you restart.");
      return;
    }
    if (state.match === 1 && won) {
      state.matchOneWon = true;
      state.match = 2;
      state.turn = 0;
      state.playerScore = 0;
      state.opponentScore = 0;
      state.history = [];
      updateBattleUI();
      $("turnResult").innerHTML = "<strong>MATCH 1 CLEARED</strong><br>You won the first match. The same opponent awaits in Match 2.";
      document.querySelectorAll(".element-btn").forEach((btn) => btn.disabled = false);
      return;
    }
    finish(won,
      won ? "You conquered both matches against the same opponent. Your path continues!" : "You won Match 1 but lost Match 2. Your opponent claims the series.",
      won ? "Series victory · 2 matches won" : "Series defeat · Match 1 won, Match 2 lost");
  }

  function finish(won, message, sub) {
    $("battleView").classList.add("hidden");
    $("resultView").classList.remove("hidden");
    $("resultSigil").textContent = won ? "✦" : "☽";
    $("resultTitle").textContent = won ? "VICTORY" : "DEFEAT";
    $("resultMessage").textContent = message;
    $("finalPlayerScore").textContent = state.playerScore;
    $("finalOpponentScore").textContent = state.opponentScore;
    $("resultSub").textContent = sub;
    $("resultView").scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function showSetup() {
    state = null;
    $("battleView").classList.add("hidden");
    $("resultView").classList.add("hidden");
    $("setupView").classList.remove("hidden");
    $("formError").textContent = "";
    $("powerInput").value = "";
    $("levelInput").value = "";
    $("setupView").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  document.querySelectorAll(".element-btn").forEach((button) => {
    button.addEventListener("click", () => {
      if (!state || state.turn >= 3) return;
      document.querySelectorAll(".element-btn").forEach((btn) => btn.disabled = true);
      pickElement(button.dataset.element);
    });
  });
})();