// Minigame 6: Simon Says — Repeat growing color sequences
export const SimonSays = {
  id: 'simon-says',
  name: 'Simon Says',
  emoji: '🧠',
  description: 'Watch the pattern and repeat it!',
  duration: 30000,
  create() {
    let scores = {};
    let container = null;
    let sequence = [];
    let playerInput = [];
    let level = 0;
    let canInput = false;
    let timeouts = [];

    const colors = ['#ef4444', '#3b82f6', '#22c55e', '#eab308'];
    const labels = ['🔴', '🔵', '🟢', '🟡'];

    return {
      init(el, ctx) {
        container = el;
        scores = {};
        sequence = [];
        playerInput = [];
        level = 0;
        Object.keys(ctx.players).forEach(id => scores[id] = 0);

        el.innerHTML = `
          <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; height:100%; gap:1rem;">
            <div class="mg-instruction" id="ss-msg">Watch the pattern...</div>
            <div style="font-family:var(--font-display); font-weight:900; font-size:1.5rem; color:var(--primary-light);">Level: <span id="ss-level">1</span></div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.8rem; width:240px;">
              ${colors.map((c, i) => `
                <div id="ss-btn-${i}" data-idx="${i}" style="width:100%; aspect-ratio:1; background:${c}; opacity:0.4; border-radius:16px; cursor:pointer; transition:opacity 0.15s, transform 0.15s; display:flex; align-items:center; justify-content:center; font-size:2rem;">${labels[i]}</div>
              `).join('')}
            </div>
          </div>
        `;

        const btns = colors.map((_, i) => el.querySelector(`#ss-btn-${i}`));
        const msgEl = el.querySelector('#ss-msg');
        const levelEl = el.querySelector('#ss-level');

        btns.forEach((btn, i) => {
          btn.addEventListener('click', () => {
            if (!canInput) return;
            playerInput.push(i);
            flashBtn(btn);

            if (playerInput[playerInput.length - 1] !== sequence[playerInput.length - 1]) {
              // Wrong! Game over for this player
              canInput = false;
              msgEl.textContent = `Wrong! You reached level ${level} 😵`;
              scores[ctx.myId] = level;
              ctx.sendAction({ type: 'simon', level });
              return;
            }

            if (playerInput.length === sequence.length) {
              // Correct! Next level
              level++;
              levelEl.textContent = level;
              canInput = false;
              playerInput = [];
              
              const t = setTimeout(() => nextRound(btns, msgEl, ctx), 800);
              timeouts.push(t);
            }
          });
        });

        function flashBtn(btn) {
          btn.style.opacity = '1';
          btn.style.transform = 'scale(1.1)';
          setTimeout(() => {
            btn.style.opacity = '0.4';
            btn.style.transform = 'scale(1)';
          }, 200);
        }

        function nextRound(btns, msgEl, ctx) {
          sequence.push(Math.floor(Math.random() * 4));
          level = sequence.length;
          msgEl.textContent = 'Watch...';

          // Play sequence
          sequence.forEach((c, i) => {
            const t = setTimeout(() => flashBtn(btns[c]), (i + 1) * 600);
            timeouts.push(t);
          });

          const t = setTimeout(() => {
            canInput = true;
            playerInput = [];
            msgEl.textContent = 'Your turn!';
          }, (sequence.length + 1) * 600);
          timeouts.push(t);
        }

        // Start first round
        const t = setTimeout(() => nextRound(btns, msgEl, ctx), 1000);
        timeouts.push(t);
      },
      handleAction(playerId, action) {
        if (action.type === 'simon') {
          scores[playerId] = action.level;
        }
      },
      getResults() { return scores; },
      cleanup() {
        timeouts.forEach(clearTimeout);
        timeouts = [];
      },
    };
  },
};
