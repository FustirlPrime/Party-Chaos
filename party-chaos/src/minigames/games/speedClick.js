// Minigame 5: Speed Click — Click 20 targets as fast as possible
export const SpeedClick = {
  id: 'speed-click',
  name: 'Speed Click',
  emoji: '🎯',
  description: 'Click 20 targets as fast as you can!',
  duration: 20000,
  create() {
    let scores = {};
    let container = null;
    let clicked = 0;
    const totalTargets = 20;
    let startTime = 0;

    return {
      init(el, ctx) {
        container = el;
        scores = {};
        clicked = 0;
        Object.keys(ctx.players).forEach(id => scores[id] = 0);
        startTime = Date.now();

        el.style.position = 'relative';
        el.innerHTML = `
          <div style="position:absolute; top:1rem; left:50%; transform:translateX(-50%); text-align:center; z-index:2;">
            <div class="mg-instruction">Click the targets!</div>
            <div style="font-family:var(--font-display); font-weight:900; font-size:1.5rem; color:var(--primary-light);">
              <span id="sc-count">0</span>/${totalTargets}
            </div>
          </div>
        `;

        const countEl = el.querySelector('#sc-count');

        function spawnTarget() {
          if (clicked >= totalTargets) return;
          const target = document.createElement('div');
          const size = 40 + Math.random() * 30;
          target.className = 'mg-target';
          target.style.width = size + 'px';
          target.style.height = size + 'px';
          target.style.left = (Math.random() * (el.clientWidth - size - 20) + 10) + 'px';
          target.style.top = (Math.random() * (el.clientHeight - size - 80) + 60) + 'px';
          target.style.background = `hsl(${Math.random()*360}, 70%, 55%)`;
          target.style.boxShadow = '0 0 15px rgba(0,0,0,0.3)';

          target.addEventListener('click', () => {
            clicked++;
            countEl.textContent = clicked;
            target.style.transform = 'scale(0)';
            setTimeout(() => target.remove(), 150);

            if (clicked >= totalTargets) {
              const elapsed = Date.now() - startTime;
              const score = Math.max(0, 20000 - elapsed);
              scores[ctx.myId] = score;
              ctx.sendAction({ type: 'done', time: elapsed });
              el.innerHTML += `
                <div style="position:absolute; inset:0; display:flex; align-items:center; justify-content:center; background:rgba(0,0,0,0.5); z-index:5;">
                  <div style="font-family:var(--font-display); font-size:2rem; font-weight:900; color:var(--success);">
                    Done in ${(elapsed/1000).toFixed(2)}s! 🎉
                  </div>
                </div>
              `;
            } else {
              spawnTarget();
            }
          });

          el.appendChild(target);
        }

        // Spawn first target
        spawnTarget();
      },
      handleAction(playerId, action) {
        if (action.type === 'done') {
          scores[playerId] = Math.max(0, 20000 - action.time);
        }
      },
      getResults() { return scores; },
      cleanup() { container = null; },
    };
  },
};
