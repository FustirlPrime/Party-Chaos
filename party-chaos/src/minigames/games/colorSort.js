// Minigame 17: Color Sort — Sort colored items into correct bins
export const ColorSort = {
  id: 'color-sort',
  name: 'Color Sort',
  emoji: '🎨',
  description: 'Sort the colors into the right bins!',
  duration: 20000,
  create() {
    let scores = {};
    return {
      init(el, ctx) {
        scores = {};
        Object.keys(ctx.players).forEach(id => scores[id] = 0);

        const colors = [
          { name: 'Red', hex: '#ef4444', emoji: '🔴' },
          { name: 'Blue', hex: '#3b82f6', emoji: '🔵' },
          { name: 'Green', hex: '#22c55e', emoji: '🟢' },
          { name: 'Yellow', hex: '#eab308', emoji: '🟡' },
        ];

        let sorted = 0;
        let items = [];
        for (let i = 0; i < 20; i++) {
          items.push(colors[Math.floor(Math.random() * colors.length)]);
        }
        let currentItem = 0;

        el.innerHTML = `
          <div style="display:flex; flex-direction:column; align-items:center; height:100%; padding:1rem; gap:1rem;">
            <div class="mg-instruction">Drop the ball in the matching bin!</div>
            <div style="font-family:var(--font-display); font-weight:900; color:var(--primary-light);">Sorted: <span id="cs-count">0</span>/20</div>
            <div id="cs-current" style="font-size:4rem; transition:transform 0.2s;">${items[0].emoji}</div>
            <div style="display:flex; gap:1rem; flex-wrap:wrap; justify-content:center;">
              ${colors.map(c => `
                <button class="btn" data-color="${c.name}" style="background:${c.hex}; padding:1.5rem 2rem; font-size:1.2rem; min-width:80px;">
                  ${c.emoji} ${c.name}
                </button>
              `).join('')}
            </div>
          </div>
        `;

        const currentEl = el.querySelector('#cs-current');
        const countEl = el.querySelector('#cs-count');

        el.querySelectorAll('[data-color]').forEach(btn => {
          btn.addEventListener('click', () => {
            if (currentItem >= items.length) return;
            const isCorrect = btn.dataset.color === items[currentItem].name;
            if (isCorrect) {
              sorted++;
              countEl.textContent = sorted;
              currentEl.style.transform = 'scale(0)';
            } else {
              currentEl.style.transform = 'rotate(20deg)';
            }

            currentItem++;
            setTimeout(() => {
              if (currentItem < items.length) {
                currentEl.textContent = items[currentItem].emoji;
                currentEl.style.transform = 'scale(1)';
              } else {
                currentEl.textContent = '✅';
                currentEl.style.transform = 'scale(1)';
              }
            }, 200);

            scores[ctx.myId] = sorted;
            ctx.sendAction({ type: 'sort', sorted });
          });
        });
      },
      handleAction(playerId, action) {
        if (action.type === 'sort') scores[playerId] = action.sorted;
      },
      getResults() { return scores; },
      cleanup() {},
    };
  },
};
