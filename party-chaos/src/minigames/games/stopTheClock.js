// Minigame 13: Stop the Clock — Stop timer as close to 5.00s as possible
export const StopTheClock = {
  id: 'stop-the-clock',
  name: 'Stop the Clock',
  emoji: '⏱️',
  description: 'Stop the timer as close to 5.00 seconds as possible!',
  duration: 15000,
  create() {
    let scores = {};
    let interval = null;

    return {
      init(el, ctx) {
        scores = {};
        Object.keys(ctx.players).forEach(id => scores[id] = 0);

        let startTime = Date.now();
        let stopped = false;
        const target = 5.0;

        el.innerHTML = `
          <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; height:100%; gap:1.5rem;">
            <div class="mg-instruction">Stop at exactly <span style="color:var(--gold); font-weight:900;">5.00</span> seconds!</div>
            <div id="stc-timer" style="font-family:var(--font-display); font-size:6rem; font-weight:900; color:var(--secondary-light);">0.00</div>
            <button class="btn btn-accent btn-lg" id="stc-btn" style="font-size:1.5rem; padding:1.5rem 4rem;">⏱️ STOP!</button>
          </div>
        `;

        const timerEl = el.querySelector('#stc-timer');
        const btn = el.querySelector('#stc-btn');

        interval = setInterval(() => {
          if (stopped) return;
          const elapsed = (Date.now() - startTime) / 1000;
          timerEl.textContent = elapsed.toFixed(2);
        }, 10);

        btn.addEventListener('click', () => {
          if (stopped) return;
          stopped = true;
          clearInterval(interval);
          const elapsed = (Date.now() - startTime) / 1000;
          timerEl.textContent = elapsed.toFixed(2);

          const diff = Math.abs(elapsed - target);
          const score = Math.max(0, Math.round((5 - diff) * 1000));

          if (diff < 0.05) {
            timerEl.style.color = 'var(--success)';
            btn.textContent = '🎯 PERFECT!';
          } else if (diff < 0.3) {
            timerEl.style.color = 'var(--gold)';
            btn.textContent = `👏 Close! (${diff.toFixed(2)}s off)`;
          } else {
            timerEl.style.color = 'var(--accent)';
            btn.textContent = `😬 ${diff.toFixed(2)}s off`;
          }

          scores[ctx.myId] = score;
          ctx.sendAction({ type: 'clock', score, time: elapsed });
        });
      },
      handleAction(playerId, action) {
        if (action.type === 'clock') scores[playerId] = action.score;
      },
      getResults() { return scores; },
      cleanup() { if (interval) clearInterval(interval); },
    };
  },
};
