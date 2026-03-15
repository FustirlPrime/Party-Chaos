// Minigame 21: Lucky Number — Pick number closest to random target
export const LuckyNumber = {
  id: 'lucky-number',
  name: 'Lucky Number',
  emoji: '🍀',
  description: 'Pick a number 1-100. Closest to the secret number wins!',
  duration: 15000,
  create() {
    let scores = {};
    let secretNumber = Math.floor(Math.random() * 100) + 1;
    let guesses = {};

    return {
      init(el, ctx) {
        scores = {};
        guesses = {};
        Object.keys(ctx.players).forEach(id => scores[id] = 0);

        el.innerHTML = `
          <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; height:100%; gap:1.5rem;">
            <div style="font-size:4rem;">🍀</div>
            <div class="mg-instruction">Pick a number between 1 and 100!</div>
            <div style="color:var(--text-muted);">Closest to the secret number wins!</div>
            <input type="number" id="ln-input" class="input" style="max-width:200px; text-align:center; font-size:2rem; font-weight:900;" min="1" max="100" placeholder="?" />
            <button class="btn btn-primary btn-lg" id="ln-submit">🎯 Lock In!</button>
            <div id="ln-result" style="display:none; text-align:center;"></div>
          </div>
        `;

        const input = el.querySelector('#ln-input');
        const btn = el.querySelector('#ln-submit');
        const result = el.querySelector('#ln-result');

        btn.addEventListener('click', () => {
          const guess = parseInt(input.value);
          if (isNaN(guess) || guess < 1 || guess > 100) return;

          btn.disabled = true;
          input.disabled = true;
          btn.textContent = '✅ Locked!';

          guesses[ctx.myId] = guess;
          const diff = Math.abs(guess - secretNumber);
          scores[ctx.myId] = Math.max(0, 100 - diff);

          ctx.sendAction({ type: 'lucky', guess });

          result.style.display = 'block';
          result.innerHTML = `
            <div style="font-family:var(--font-display); font-weight:900; font-size:1.5rem; color:var(--text-muted);">
              Your guess: ${guess} — Waiting for results...
            </div>
          `;
        });

        input.addEventListener('keydown', (e) => { if (e.key === 'Enter') btn.click(); });
      },
      handleAction(playerId, action) {
        if (action.type === 'lucky') {
          const diff = Math.abs(action.guess - secretNumber);
          scores[playerId] = Math.max(0, 100 - diff);
        }
      },
      getResults() { return scores; },
      cleanup() {},
    };
  },
};
