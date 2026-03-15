// Minigame 28: Hot Potato — Click before timer runs out
export const HotPotato = {
  id: 'hot-potato',
  name: 'Hot Potato',
  emoji: '🥔',
  description: 'Click to pass the potato! Don\'t get caught holding it!',
  duration: 20000,
  create() {
    let scores = {};
    let interval = null;

    return {
      init(el, ctx) {
        scores = {};
        Object.keys(ctx.players).forEach(id => scores[id] = 0);

        let survived = 0;
        let hasPotato = true;
        let bombTimer = 2 + Math.random() * 3;
        let timeHolding = 0;

        function newRound() {
          hasPotato = true;
          bombTimer = 1.5 + Math.random() * 3;
          timeHolding = 0;
          updateDisplay();
        }

        function updateDisplay() {
          el.innerHTML = `
            <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; height:100%; gap:1.5rem;">
              <div class="mg-instruction">${hasPotato ? '🔥 PASS IT! Click to throw!' : '😌 Safe! Waiting...'}</div>
              <div style="font-family:var(--font-display); font-weight:900; color:var(--primary-light);">Survived: ${survived} rounds</div>
              <div id="hp-potato" style="font-size:${hasPotato ? '6rem' : '3rem'}; transition:all 0.3s; cursor:${hasPotato ? 'pointer' : 'default'}; ${hasPotato ? 'animation: pulse 0.3s ease-in-out infinite;' : ''}">
                ${hasPotato ? '🥔💣' : '✅'}
              </div>
              ${hasPotato ? '<div style="color:var(--accent); font-weight:700; font-size:1.2rem;">CLICK TO PASS!</div>' : ''}
            </div>
          `;

          if (hasPotato) {
            el.querySelector('#hp-potato').addEventListener('click', () => {
              if (!hasPotato) return;
              hasPotato = false;
              survived++;
              scores[ctx.myId] = survived;
              ctx.sendAction({ type: 'potato', survived });
              updateDisplay();

              // Potato comes back after delay
              setTimeout(() => {
                newRound();
              }, 1000 + Math.random() * 2000);
            });
          }
        }

        updateDisplay();

        // Bomb timer
        interval = setInterval(() => {
          if (hasPotato) {
            timeHolding += 0.1;
            if (timeHolding >= bombTimer) {
              // BOOM!
              el.innerHTML = `
                <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; height:100%; gap:1rem;">
                  <div style="font-size:5rem;">💥</div>
                  <div class="mg-instruction" style="color:var(--accent);">BOOM! You held it too long!</div>
                  <div style="font-family:var(--font-display); font-weight:900; color:var(--primary-light);">Survived ${survived} rounds</div>
                </div>
              `;
              scores[ctx.myId] = survived;
              ctx.sendAction({ type: 'potato', survived });

              // Reset after a moment
              setTimeout(() => newRound(), 2000);
            }
          }
        }, 100);
      },
      handleAction(playerId, action) {
        if (action.type === 'potato') scores[playerId] = action.survived;
      },
      getResults() { return scores; },
      cleanup() { if (interval) clearInterval(interval); },
    };
  },
};
