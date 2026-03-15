// Minigame 23: Aim Trainer — Click appearing targets, accuracy + speed
export const AimTrainer = {
  id: 'aim-trainer',
  name: 'Aim Trainer',
  emoji: '🎯',
  description: 'Click the targets as fast and accurately as you can!',
  duration: 15000,
  create() {
    let scores = {};
    let intervals = [];
    return {
      init(el, ctx) {
        scores = {};
        let hits = 0;
        let misses = 0;
        Object.keys(ctx.players).forEach(id => scores[id] = 0);

        el.style.position = 'relative';
        el.style.cursor = 'crosshair';
        el.innerHTML = `
          <div style="position:absolute; top:0.5rem; left:50%; transform:translateX(-50%); text-align:center; z-index:2; pointer-events:none;">
            <span style="font-family:var(--font-display); font-weight:900; color:var(--success);">Hits: <span id="at-hits">0</span></span>
            <span style="margin:0 0.5rem; color:var(--text-dim);">|</span>
            <span style="font-family:var(--font-display); font-weight:900; color:var(--accent);">Miss: <span id="at-miss">0</span></span>
          </div>
        `;

        const hitsEl = el.querySelector('#at-hits');
        const missEl = el.querySelector('#at-miss');

        // Click on background = miss
        el.addEventListener('click', (e) => {
          if (e.target === el || e.target.tagName === 'DIV') {
            if (!e.target.classList.contains('mg-target')) {
              misses++;
              missEl.textContent = misses;
            }
          }
        });

        function spawnTarget() {
          const size = 25 + Math.random() * 25;
          const target = document.createElement('div');
          target.className = 'mg-target';
          target.style.width = size + 'px';
          target.style.height = size + 'px';
          target.style.left = (Math.random() * (el.clientWidth - size - 10) + 5) + 'px';
          target.style.top = (Math.random() * (el.clientHeight - size - 40) + 30) + 'px';
          target.style.background = `radial-gradient(circle, #f43f5e, #e11d48)`;
          target.style.boxShadow = '0 0 10px rgba(244,63,94,0.5)';

          target.addEventListener('click', (e) => {
            e.stopPropagation();
            hits++;
            hitsEl.textContent = hits;
            target.style.transform = 'scale(0)';
            setTimeout(() => target.remove(), 100);
            const score = hits * 10 - misses * 5;
            scores[ctx.myId] = Math.max(0, score);
            ctx.sendAction({ type: 'aim', score: Math.max(0, score) });
          });

          el.appendChild(target);
          setTimeout(() => {
            if (target.parentNode) {
              target.style.opacity = '0';
              setTimeout(() => target.remove(), 200);
            }
          }, 1500);
        }

        intervals.push(setInterval(spawnTarget, 700));
        spawnTarget();
      },
      handleAction(playerId, action) {
        if (action.type === 'aim') scores[playerId] = action.score;
      },
      getResults() { return scores; },
      cleanup() { intervals.forEach(clearInterval); intervals = []; },
    };
  },
};
