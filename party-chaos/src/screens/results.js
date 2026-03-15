// Results Screen — Final scoreboard with podium
import { state, navigateTo } from '../main.js';
import { createElement, spawnConfetti } from '../utils/helpers.js';

export function createResultsScreen(results = {}) {
  const screen = createElement('div', { className: 'screen results-screen' });

  const players = results.players || state.players;
  const sorted = Object.entries(players)
    .sort(([, a], [, b]) => b.wins - a.wins);

  // Build podium (reorder: 2nd, 1st, 3rd)
  const podiumOrder = [];
  if (sorted[1]) podiumOrder.push({ ...sorted[1][1], id: sorted[1][0], place: 2 });
  if (sorted[0]) podiumOrder.push({ ...sorted[0][1], id: sorted[0][0], place: 1 });
  if (sorted[2]) podiumOrder.push({ ...sorted[2][1], id: sorted[2][0], place: 3 });

  const placeClass = ['', 'first', 'second', 'third'];
  const placeEmoji = ['', '👑', '🥈', '🥉'];

  screen.innerHTML = `
    <div class="text-center" style="margin-bottom: 1rem;">
      <h1 class="title" style="font-size: 2.5rem;">🏆 Game Over!</h1>
      <p class="subtitle">${sorted[0] ? sorted[0][1].username + ' wins the round!' : 'It\'s a tie!'}</p>
    </div>

    <div class="podium">
      ${podiumOrder.map(p => `
        <div class="podium-spot ${placeClass[p.place]}">
          <div class="podium-wins">${p.wins} wins</div>
          <div class="podium-avatar">${p.avatar}</div>
          <div class="podium-name">${p.username}</div>
          <div class="podium-bar">
            ${placeEmoji[p.place]}
          </div>
        </div>
      `).join('')}
    </div>

    <div class="glass-card" style="max-width: 500px; margin: 0 auto;">
      <div class="scoreboard">
        ${sorted.map(([id, p], i) => `
          <div class="score-row">
            <span class="rank ${i === 0 ? 'gold' : i === 1 ? 'silver' : i === 2 ? 'bronze' : ''}">#${i + 1}</span>
            <div class="avatar-display" style="width: 36px; height: 36px; font-size: 1.2rem;">${p.avatar}</div>
            <span class="player-name">${p.username}</span>
            <span class="score">${p.wins} 🏅</span>
          </div>
        `).join('')}
      </div>

      <div class="btn-group mt-3">
        ${state.isHost ? '<button class="btn btn-primary btn-block" id="btn-play-again">🔄 Play Again</button>' : ''}
        <button class="btn btn-ghost btn-block" id="btn-lobby">🏠 Back to Lobby</button>
      </div>
    </div>
  `;

  requestAnimationFrame(() => {
    // Confetti for the winner!
    spawnConfetti(80);

    const btnPlayAgain = screen.querySelector('#btn-play-again');
    const btnLobby = screen.querySelector('#btn-lobby');

    if (btnPlayAgain) {
      btnPlayAgain.addEventListener('click', () => {
        // Reset game state
        state.currentGameIndex = 0;
        for (const p of Object.values(state.players)) {
          p.wins = 0;
        }
        // Import dynamically to avoid circular dependency
        import('../minigames/registry.js').then(({ getRandomGames }) => {
          const games = getRandomGames(state.totalRounds);
          state.selectedGames = games;

          state.network.broadcast({
            type: 'GAME_START',
            games: games.map(g => ({ id: g.id, name: g.name, emoji: g.emoji, description: g.description })),
          });

          navigateTo('game');
        });
      });
    }

    if (btnLobby) {
      btnLobby.addEventListener('click', () => {
        state.currentGameIndex = 0;
        for (const p of Object.values(state.players)) {
          p.wins = 0;
        }
        navigateTo('lobby');
      });
    }
  });

  return screen;
}
