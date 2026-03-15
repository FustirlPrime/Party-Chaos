// Minigame 7: Card Match — Find matching pairs
import { shuffle } from '../../utils/helpers.js';

export const CardMatch = {
  id: 'card-match',
  name: 'Card Match',
  emoji: '🃏',
  description: 'Find all matching pairs!',
  duration: 30000,
  create() {
    let scores = {};
    let container = null;

    return {
      init(el, ctx) {
        container = el;
        scores = {};
        Object.keys(ctx.players).forEach(id => scores[id] = 0);

        const emojis = ['🐶', '🐱', '🐸', '🦊', '🐼', '🦄', '🐙', '🦋'];
        const cards = shuffle([...emojis, ...emojis]);
        let flipped = [];
        let matched = 0;
        let pairs = 0;
        let locked = false;

        el.innerHTML = `
          <div style="display:flex; flex-direction:column; align-items:center; height:100%; padding:0.5rem;">
            <div style="display:flex; gap:1rem; margin-bottom:0.5rem;">
              <div class="mg-instruction">Find the pairs!</div>
              <div style="font-family:var(--font-display); font-weight:900; color:var(--primary-light);">Pairs: <span id="cm-pairs">0</span>/8</div>
            </div>
            <div id="cm-grid" style="display:grid; grid-template-columns:repeat(4,1fr); gap:0.5rem; width:100%; max-width:380px; flex:1;"></div>
          </div>
        `;

        const grid = el.querySelector('#cm-grid');
        const pairsEl = el.querySelector('#cm-pairs');

        cards.forEach((emoji, i) => {
          const card = document.createElement('div');
          card.style.cssText = 'aspect-ratio:1; background:var(--primary); border-radius:12px; display:flex; align-items:center; justify-content:center; font-size:2rem; cursor:pointer; transition:transform 0.3s, background 0.3s; user-select:none;';
          card.textContent = '❓';
          card.dataset.idx = i;
          card.dataset.emoji = emoji;
          card.dataset.flipped = 'false';
          card.dataset.matched = 'false';

          card.addEventListener('click', () => {
            if (locked || card.dataset.flipped === 'true' || card.dataset.matched === 'true') return;

            card.dataset.flipped = 'true';
            card.textContent = emoji;
            card.style.background = 'var(--bg-glass)';
            card.style.transform = 'rotateY(180deg)';
            flipped.push(card);

            if (flipped.length === 2) {
              locked = true;
              const [a, b] = flipped;

              if (a.dataset.emoji === b.dataset.emoji) {
                a.dataset.matched = 'true';
                b.dataset.matched = 'true';
                pairs++;
                pairsEl.textContent = pairs;
                flipped = [];
                locked = false;

                a.style.background = 'rgba(16,185,129,0.3)';
                b.style.background = 'rgba(16,185,129,0.3)';

                if (pairs === 8) {
                  scores[ctx.myId] = 1000 + (30000 - (Date.now() - performance.now()));
                  ctx.sendAction({ type: 'match_done', pairs });
                }
              } else {
                setTimeout(() => {
                  a.dataset.flipped = 'false';
                  b.dataset.flipped = 'false';
                  a.textContent = '❓';
                  b.textContent = '❓';
                  a.style.background = 'var(--primary)';
                  b.style.background = 'var(--primary)';
                  a.style.transform = '';
                  b.style.transform = '';
                  flipped = [];
                  locked = false;
                }, 600);
              }
            }
          });

          grid.appendChild(card);
        });

        // Track partial progress
        this._interval = setInterval(() => {
          scores[ctx.myId] = pairs * 100;
          ctx.sendAction({ type: 'match_progress', pairs });
        }, 2000);
      },
      handleAction(playerId, action) {
        if (action.type === 'match_done') {
          scores[playerId] = 1000;
        } else if (action.type === 'match_progress') {
          scores[playerId] = action.pairs * 100;
        }
      },
      getResults() { return scores; },
      cleanup() {
        if (this._interval) clearInterval(this._interval);
      },
    };
  },
};
