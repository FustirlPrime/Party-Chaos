// Minigame 22: Coin Flip — Predict heads/tails, longest streak wins
export const CoinFlip = {
  id: 'coin-flip',
  name: 'Coin Flip Streak',
  emoji: '🪙',
  description: 'Predict heads or tails! Longest streak wins!',
  duration: 20000,
  create() {
    let scores = {};
    return {
      init(el, ctx) {
        scores = {};
        Object.keys(ctx.players).forEach(id => scores[id] = 0);

        let streak = 0;
        let bestStreak = 0;
        let flipping = false;

        el.innerHTML = `
          <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; height:100%; gap:1.5rem;">
            <div class="mg-instruction">Predict heads or tails!</div>
            <div style="font-family:var(--font-display); font-weight:900; font-size:1.2rem; color:var(--primary-light);">
              Streak: <span id="cf-streak">0</span> | Best: <span id="cf-best">0</span>
            </div>
            <div id="cf-coin" style="font-size:6rem; transition:transform 0.5s;">🪙</div>
            <div id="cf-result" style="font-size:1.2rem; font-weight:700; color:var(--text-muted); min-height:2rem;"></div>
            <div style="display:flex; gap:1rem;">
              <button class="btn btn-primary btn-lg" id="cf-heads">👑 Heads</button>
              <button class="btn btn-secondary btn-lg" id="cf-tails">🦅 Tails</button>
            </div>
          </div>
        `;

        const coinEl = el.querySelector('#cf-coin');
        const streakEl = el.querySelector('#cf-streak');
        const bestEl = el.querySelector('#cf-best');
        const resultEl = el.querySelector('#cf-result');

        function flip(guess) {
          if (flipping) return;
          flipping = true;
          coinEl.style.transform = 'rotateY(720deg)';

          setTimeout(() => {
            const result = Math.random() < 0.5 ? 'heads' : 'tails';
            coinEl.textContent = result === 'heads' ? '👑' : '🦅';
            coinEl.style.transform = '';

            if (guess === result) {
              streak++;
              resultEl.textContent = `✅ ${result.toUpperCase()}! Streak: ${streak}`;
              resultEl.style.color = 'var(--success)';
            } else {
              streak = 0;
              resultEl.textContent = `❌ It was ${result.toUpperCase()}! Streak reset!`;
              resultEl.style.color = 'var(--accent)';
            }

            bestStreak = Math.max(bestStreak, streak);
            streakEl.textContent = streak;
            bestEl.textContent = bestStreak;

            scores[ctx.myId] = bestStreak;
            ctx.sendAction({ type: 'coin', best: bestStreak });

            setTimeout(() => {
              coinEl.textContent = '🪙';
              flipping = false;
            }, 300);
          }, 500);
        }

        el.querySelector('#cf-heads').addEventListener('click', () => flip('heads'));
        el.querySelector('#cf-tails').addEventListener('click', () => flip('tails'));
      },
      handleAction(playerId, action) {
        if (action.type === 'coin') scores[playerId] = action.best;
      },
      getResults() { return scores; },
      cleanup() {},
    };
  },
};
