// Lobby Screen — Player list, invite link, start game
import { state, navigateTo } from '../main.js';
import { createElement, showToast } from '../utils/helpers.js';
import { getRandomGames } from '../minigames/registry.js';

export function createLobbyScreen() {
  const screen = createElement('div', { className: 'screen' });

  const inviteLink = state.network.getInviteLink();

  screen.innerHTML = `
    <div class="text-center" style="margin-bottom: 1.5rem;">
      <div style="font-size: 2.5rem; margin-bottom: 0.5rem;">🏠</div>
      <h1 class="title" style="font-size: 2.5rem;">Game Lobby</h1>
      <p class="subtitle">Room Code: <span style="color: var(--primary-light); font-weight: 700; letter-spacing: 0.15em; font-size: 1.4rem;">${state.roomCode}</span></p>
    </div>
    <div class="glass-card" style="max-width: 600px; margin: 0 auto;">
      <label style="font-size: 0.85rem; font-weight: 600; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.05em; display: block; margin-bottom: 0.5rem;">Invite Friends</label>
      <div class="invite-box">
        <input type="text" class="input" id="invite-link" value="${inviteLink}" readonly />
        <button class="btn btn-secondary" id="btn-copy">📋 Copy</button>
      </div>

      <label style="font-size: 0.85rem; font-weight: 600; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.05em; display: block; margin-bottom: 0.5rem;">Players (<span id="player-count">0</span>/8)</label>
      <div class="player-list" id="player-list"></div>

      ${state.isHost ? `
        <button class="btn btn-primary btn-lg btn-block" id="btn-start" disabled>
          🚀 Start Game (Need 2+ players)
        </button>
      ` : `
        <div class="text-center" style="color: var(--text-muted); padding: 1rem;">
          <div class="spinner" style="margin: 0 auto 0.5rem;"></div>
          Waiting for host to start the game...
        </div>
      `}
    </div>
  `;

  requestAnimationFrame(() => {
    const btnCopy = screen.querySelector('#btn-copy');
    const playerListEl = screen.querySelector('#player-list');
    const playerCountEl = screen.querySelector('#player-count');
    const btnStart = screen.querySelector('#btn-start');

    // Copy invite link
    btnCopy.addEventListener('click', () => {
      navigator.clipboard.writeText(inviteLink).then(() => {
        showToast('✅ Invite link copied!');
        btnCopy.textContent = '✅ Copied!';
        setTimeout(() => { btnCopy.textContent = '📋 Copy'; }, 2000);
      }).catch(() => {
        // Fallback: select input
        const input = screen.querySelector('#invite-link');
        input.select();
        showToast('📋 Select and copy the link!');
      });
    });

    function updatePlayerList() {
      playerListEl.innerHTML = '';
      const entries = Object.entries(state.players);
      playerCountEl.textContent = entries.length;

      entries.forEach(([id, player]) => {
        const card = createElement('div', { className: 'player-card' });
        card.innerHTML = `
          <div class="avatar-display">${player.avatar}</div>
          <span class="player-name">${player.username}</span>
          ${id === state.network.playerId || (state.isHost && id === state.myId) ? '<span class="player-badge" style="background: var(--success);">YOU</span>' : ''}
          ${state.isHost && id === state.myId ? '<span class="player-badge">HOST</span>' : ''}
        `;
        playerListEl.appendChild(card);
      });

      if (btnStart) {
        const canStart = entries.length >= 2;
        btnStart.disabled = !canStart;
        btnStart.textContent = canStart ? '🚀 Start Game!' : `🚀 Start Game (Need ${2 - entries.length} more)`;
      }
    }

    // Initial update
    updatePlayerList();

    // Listen for player updates
    const onUpdate = () => updatePlayerList();
    window.addEventListener('playersUpdated', onUpdate);

    // Start game (host only)
    if (btnStart) {
      btnStart.addEventListener('click', () => {
        if (Object.keys(state.players).length < 2) {
          showToast('⚠️ Need at least 2 players!');
          return;
        }

        // Pick 10 random games
        const games = getRandomGames(state.totalRounds);
        state.selectedGames = games;
        state.currentGameIndex = 0;

        // Reset wins
        for (const p of Object.values(state.players)) {
          p.wins = 0;
        }

        // Broadcast game start
        state.network.broadcast({
          type: 'GAME_START',
          games: games.map(g => ({ id: g.id, name: g.name, emoji: g.emoji, description: g.description })),
        });

        navigateTo('game');
      });
    }

    // Cleanup on screen change
    screen.addEventListener('remove', () => {
      window.removeEventListener('playersUpdated', onUpdate);
    });
  });

  return screen;
}
