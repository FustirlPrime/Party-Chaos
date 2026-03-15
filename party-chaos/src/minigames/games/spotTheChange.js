// Minigame 9: Spot the Change — Find what changed in a grid
export const SpotTheChange = {
  id: 'spot-the-change',
  name: 'Spot the Change',
  emoji: '🔍',
  description: 'Something changed! Find it!',
  duration: 20000,
  create() {
    let scores = {};
    let container = null;
    let found = 0;
    let timeouts = [];

    const emojis = ['🍎', '🍊', '🍋', '🍇', '🍉', '🍓', '🫐', '🥝', '🍑', '🥭', '🍍', '🥥', '🌽', '🥕', '🧅', '🍄'];

    return {
      init(el, ctx) {
        container = el;
        scores = {};
        found = 0;
        Object.keys(ctx.players).forEach(id => scores[id] = 0);

        function showRound() {
          const gridSize = 16;
          const grid = [];
          for (let i = 0; i < gridSize; i++) {
            grid.push(emojis[Math.floor(Math.random() * emojis.length)]);
          }

          // Show original grid
          el.innerHTML = `
            <div style="display:flex; flex-direction:column; align-items:center; height:100%; padding:0.5rem;">
              <div class="mg-instruction">Memorize this grid!</div>
              <div style="font-family:var(--font-display); font-weight:900; color:var(--primary-light);">Found: <span id="stc-found">${found}</span></div>
              <div id="stc-grid" style="display:grid; grid-template-columns:repeat(4,1fr); gap:0.5rem; width:100%; max-width:320px; flex:1; align-content:center;"></div>
            </div>
          `;

          const gridEl = el.querySelector('#stc-grid');
          grid.forEach(emoji => {
            const cell = document.createElement('div');
            cell.style.cssText = 'aspect-ratio:1; background:var(--bg-glass); border-radius:12px; display:flex; align-items:center; justify-content:center; font-size:2rem; border:2px solid var(--border-glass);';
            cell.textContent = emoji;
            gridEl.appendChild(cell);
          });

          // After 2 seconds, change one item
          const t = setTimeout(() => {
            const changeIdx = Math.floor(Math.random() * gridSize);
            let newEmoji;
            do {
              newEmoji = emojis[Math.floor(Math.random() * emojis.length)];
            } while (newEmoji === grid[changeIdx]);

            const cells = gridEl.children;
            cells[changeIdx].textContent = newEmoji;
            el.querySelector('.mg-instruction').textContent = 'Find what changed! 🔍';

            // Make cells clickable
            Array.from(cells).forEach((cell, i) => {
              cell.style.cursor = 'pointer';
              cell.addEventListener('click', () => {
                if (i === changeIdx) {
                  found++;
                  el.querySelector('#stc-found').textContent = found;
                  cell.style.background = 'rgba(16,185,129,0.3)';
                  cell.style.border = '2px solid var(--success)';
                  scores[ctx.myId] = found;
                  ctx.sendAction({ type: 'spot', found });
                  const t2 = setTimeout(() => showRound(), 800);
                  timeouts.push(t2);
                } else {
                  cell.style.background = 'rgba(244,63,94,0.3)';
                  cell.style.border = '2px solid var(--accent)';
                  setTimeout(() => {
                    cell.style.background = 'var(--bg-glass)';
                    cell.style.border = '2px solid var(--border-glass)';
                  }, 300);
                }
              });
            });
          }, 2500);
          timeouts.push(t);
        }

        showRound();
      },
      handleAction(playerId, action) {
        if (action.type === 'spot') {
          scores[playerId] = action.found;
        }
      },
      getResults() { return scores; },
      cleanup() { timeouts.forEach(clearTimeout); timeouts = []; },
    };
  },
};
