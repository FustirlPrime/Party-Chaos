// Minigame 2: Quick Draw — First to click when screen turns green
export const QuickDraw = {
  id: 'quick-draw',
  name: 'Quick Draw',
  emoji: '⚡',
  description: 'Click when the screen turns GREEN! Don\'t click too early!',
  duration: 15000,
  create() {
    let scores = {};
    let container = null;
    let canClick = false;
    let startTime = 0;
    let timeout = null;

    return {
      init(el, ctx) {
        container = el;
        scores = {};
        Object.keys(ctx.players).forEach(id => scores[id] = 0);

        el.innerHTML = `
          <div id="qd-screen" style="display:flex; align-items:center; justify-content:center; height:100%; cursor:pointer; background: var(--accent); border-radius: var(--radius); transition: background 0.1s;">
            <div style="text-align:center;">
              <div style="font-size:3rem;">🤠</div>
              <div id="qd-text" style="font-family:var(--font-display); font-size:2rem; font-weight:900; color:white;">Wait for GREEN...</div>
              <div id="qd-sub" style="color: rgba(255,255,255,0.7); margin-top:0.5rem;">Don't click yet!</div>
            </div>
          </div>
        `;

        const screen = el.querySelector('#qd-screen');
        const text = el.querySelector('#qd-text');
        const sub = el.querySelector('#qd-sub');

        // Random delay before turning green
        const delay = 2000 + Math.random() * 5000;
        timeout = setTimeout(() => {
          canClick = true;
          startTime = Date.now();
          screen.style.background = 'var(--success)';
          text.textContent = 'CLICK NOW!';
          sub.textContent = 'Be the fastest!';
        }, delay);

        screen.addEventListener('click', () => {
          if (!canClick) {
            // Clicked too early
            text.textContent = 'Too early! 😵';
            sub.textContent = 'Wait for green!';
            screen.style.background = '#333';
            scores[ctx.myId] = 0;
            ctx.sendAction({ type: 'draw', time: 99999 });
            return;
          }
          const reactionTime = Date.now() - startTime;
          scores[ctx.myId] = Math.max(0, 10000 - reactionTime);
          text.textContent = `${reactionTime}ms!`;
          sub.textContent = 'Waiting for others...';
          screen.style.background = 'var(--primary)';
          ctx.sendAction({ type: 'draw', time: reactionTime });
        });
      },
      handleAction(playerId, action) {
        if (action.type === 'draw') {
          scores[playerId] = Math.max(0, 10000 - action.time);
        }
      },
      getResults() { return scores; },
      cleanup() {
        if (timeout) clearTimeout(timeout);
        container = null;
      },
    };
  },
};
