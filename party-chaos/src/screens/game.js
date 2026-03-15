// Game Screen — Minigame runner with HUD
import { state, navigateTo } from '../main.js';
import { createElement, wait, showToast } from '../utils/helpers.js';
import { getGameById } from '../minigames/registry.js';

let currentMinigame = null;
let timerInterval = null;
let timeLeft = 0;

export function createGameScreen() {
  const screen = createElement('div', { className: 'screen', style: 'max-width: 1000px;' });

  screen.innerHTML = `
    <div class="game-hud" id="game-hud">
      <div class="hud-item">
        <span>🎮</span>
        <span id="hud-round">Game <span id="hud-current">1</span>/<span id="hud-total">${state.totalRounds}</span></span>
      </div>
      <div class="hud-timer" id="hud-timer">--</div>
      <div class="hud-item">
        <div class="mini-scores" id="mini-scores"></div>
      </div>
    </div>
    <div class="game-container" id="game-container">
      <div class="game-area" id="game-area"></div>
    </div>
  `;

  requestAnimationFrame(() => {
    updateMiniScores(screen);
    if (state.isHost) {
      startNextMinigame(screen);
    }

    // Listen for game events from network
    const onMinigameStart = (e) => {
      const data = e.detail;
      if (!state.isHost) {
        state.currentGameIndex = data.gameIndex;
        showMinigameIntro(screen, data.game, () => {
          runMinigameAsClient(screen, data);
        });
      }
    };

    const onMinigameEnd = (e) => {
      const data = e.detail;
      if (!state.isHost) {
        endCurrentMinigame(screen, data);
      }
    };

    const onGameAction = (e) => {
      if (currentMinigame && currentMinigame.handleAction) {
        const { peerId, action } = e.detail;
        currentMinigame.handleAction(peerId, action);
      }
    };

    const onGameActionBroadcast = (e) => {
      if (currentMinigame && currentMinigame.handleBroadcast) {
        currentMinigame.handleBroadcast(e.detail);
      }
    };

    window.addEventListener('minigameStart', onMinigameStart);
    window.addEventListener('minigameEnd', onMinigameEnd);
    window.addEventListener('gameAction', onGameAction);
    window.addEventListener('gameActionBroadcast', onGameActionBroadcast);
  });

  return screen;
}

function updateMiniScores(screen) {
  const scoresEl = screen.querySelector('#mini-scores');
  if (!scoresEl) return;

  scoresEl.innerHTML = '';
  const sorted = Object.entries(state.players)
    .sort(([, a], [, b]) => b.wins - a.wins);

  sorted.forEach(([id, player]) => {
    scoresEl.innerHTML += `
      <div class="mini-score">
        <span class="ms-avatar">${player.avatar}</span>
        <span class="ms-count">${player.wins}</span>
      </div>
    `;
  });
}

async function startNextMinigame(screen) {
  if (state.currentGameIndex >= state.totalRounds) {
    // Round is over
    const results = {
      players: { ...state.players },
    };
    state.network.broadcast({ type: 'ROUND_OVER', results });
    navigateTo('results', results);
    return;
  }

  const gameInfo = state.selectedGames[state.currentGameIndex];
  const gameModule = getGameById(gameInfo.id);

  if (!gameModule) {
    console.error('Game not found:', gameInfo.id);
    state.currentGameIndex++;
    startNextMinigame(screen);
    return;
  }

  // Broadcast minigame start
  state.network.broadcast({
    type: 'MINIGAME_START',
    gameIndex: state.currentGameIndex,
    game: { id: gameInfo.id, name: gameInfo.name, emoji: gameInfo.emoji, description: gameInfo.description },
  });

  // Update HUD
  const hudCurrent = screen.querySelector('#hud-current');
  if (hudCurrent) hudCurrent.textContent = state.currentGameIndex + 1;

  await showMinigameIntro(screen, gameInfo, async () => {
    await runMinigameAsHost(screen, gameModule, gameInfo);
  });
}

function showMinigameIntro(screen, gameInfo, onDone) {
  return new Promise(async (resolve) => {
    const gameArea = screen.querySelector('#game-area');
    if (!gameArea) return resolve();

    // Show intro
    gameArea.innerHTML = `
      <div class="minigame-intro">
        <div class="game-emoji">${gameInfo.emoji}</div>
        <div class="game-name">${gameInfo.name}</div>
        <div class="game-desc">${gameInfo.description}</div>
        <div class="countdown" id="countdown">3</div>
      </div>
    `;

    const countdownEl = gameArea.querySelector('#countdown');

    // Countdown 3..2..1
    for (let i = 3; i >= 1; i--) {
      countdownEl.textContent = i;
      countdownEl.style.animation = 'none';
      void countdownEl.offsetWidth; // force reflow
      countdownEl.style.animation = 'countPop 1s ease-out';
      await wait(1000);
    }

    countdownEl.textContent = 'GO!';
    countdownEl.style.color = 'var(--success)';
    countdownEl.style.animation = 'none';
    void countdownEl.offsetWidth;
    countdownEl.style.animation = 'countPop 0.5s ease-out';
    await wait(500);

    if (onDone) onDone();
    resolve();
  });
}

async function runMinigameAsHost(screen, gameModule, gameInfo) {
  const gameArea = screen.querySelector('#game-area');
  const timerEl = screen.querySelector('#hud-timer');
  if (!gameArea) return;

  gameArea.innerHTML = '';

  const duration = gameModule.duration || 15000;
  timeLeft = Math.ceil(duration / 1000);

  // Create game context
  const context = {
    players: state.players,
    myId: state.myId,
    isHost: true,
    sendAction: (action) => {
      // Host sends action to self
      if (currentMinigame && currentMinigame.handleAction) {
        currentMinigame.handleAction(state.myId, action);
      }
    },
    broadcastAction: (data) => {
      state.network.broadcast({ type: 'GAME_ACTION_BROADCAST', ...data });
    },
    sendToPlayer: (peerId, data) => {
      state.network.sendTo(peerId, { type: 'GAME_ACTION_BROADCAST', ...data });
    },
  };

  // Initialize the minigame
  currentMinigame = gameModule.create();
  currentMinigame.init(gameArea, context);

  // Timer
  updateTimerDisplay(timerEl, timeLeft);
  timerInterval = setInterval(() => {
    timeLeft--;
    updateTimerDisplay(timerEl, timeLeft);
    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      finishMinigame(screen);
    }
  }, 1000);

  // Some games might finish early
  currentMinigame.onFinish = () => {
    clearInterval(timerInterval);
    finishMinigame(screen);
  };
}

function runMinigameAsClient(screen, data) {
  const gameArea = screen.querySelector('#game-area');
  const timerEl = screen.querySelector('#hud-timer');
  const hudCurrent = screen.querySelector('#hud-current');
  if (!gameArea) return;

  if (hudCurrent) hudCurrent.textContent = data.gameIndex + 1;

  gameArea.innerHTML = '';

  const gameModule = getGameById(data.game.id);
  if (!gameModule) {
    gameArea.innerHTML = '<div class="flex-center" style="height:100%; color: var(--text-muted);">Waiting for game...</div>';
    return;
  }

  const context = {
    players: state.players,
    myId: state.myId,
    isHost: false,
    sendAction: (action) => {
      state.network.sendToHost({ type: 'GAME_ACTION', action });
    },
    broadcastAction: () => {}, // Clients can't broadcast
    sendToPlayer: () => {},
  };

  currentMinigame = gameModule.create();
  currentMinigame.init(gameArea, context);

  // Start a visual timer (synced approximately)
  const duration = gameModule.duration || 15000;
  timeLeft = Math.ceil(duration / 1000);
  updateTimerDisplay(timerEl, timeLeft);
  timerInterval = setInterval(() => {
    timeLeft--;
    updateTimerDisplay(timerEl, timeLeft);
    if (timeLeft <= 0) clearInterval(timerInterval);
  }, 1000);
}

function finishMinigame(screen) {
  if (!currentMinigame) return;

  const results = currentMinigame.getResults ? currentMinigame.getResults() : {};

  // Find winner
  let winnerId = null;
  let highestScore = -1;
  for (const [id, score] of Object.entries(results)) {
    if (score > highestScore) {
      highestScore = score;
      winnerId = id;
    }
  }

  if (winnerId && state.players[winnerId]) {
    state.players[winnerId].wins++;
  }

  const endData = {
    results,
    winnerId,
    winnerName: winnerId ? state.players[winnerId]?.username : 'Nobody',
    winnerAvatar: winnerId ? state.players[winnerId]?.avatar : '❓',
    gameIndex: state.currentGameIndex,
  };

  // Broadcast end
  state.network.broadcast({
    type: 'MINIGAME_END',
    ...endData,
    players: state.players,
  });

  endCurrentMinigame(screen, endData);
}

function endCurrentMinigame(screen, data) {
  clearInterval(timerInterval);
  if (currentMinigame && currentMinigame.cleanup) {
    currentMinigame.cleanup();
  }
  currentMinigame = null;

  // Update player wins from host data
  if (data.players) {
    state.players = data.players;
  } else if (data.winnerId && state.players[data.winnerId]) {
    state.players[data.winnerId].wins++;
  }

  const gameArea = screen.querySelector('#game-area');
  if (!gameArea) return;

  // Show round result overlay
  gameArea.innerHTML = `
    <div class="round-result">
      <div class="winner-emoji">${data.winnerAvatar || '🏆'}</div>
      <div class="winner-text"><span class="winner-name">${data.winnerName || 'Nobody'}</span> wins!</div>
      <div style="color: var(--text-muted); margin-top: 0.5rem;">
        Game ${(data.gameIndex || 0) + 1}/${state.totalRounds} complete
      </div>
    </div>
  `;

  updateMiniScores(screen);

  // After 3 seconds, move to next game
  setTimeout(() => {
    state.currentGameIndex++;
    if (state.isHost) {
      startNextMinigame(screen);
    }
  }, 3000);
}

function updateTimerDisplay(el, seconds) {
  if (!el) return;
  el.textContent = seconds;
  if (seconds <= 5) {
    el.classList.add('danger');
  } else {
    el.classList.remove('danger');
  }
}
