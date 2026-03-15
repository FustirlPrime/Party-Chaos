// Minigame 3: Whack-a-Mole — Hit moles that pop up
export const WhackAMole = {
  id: 'whack-a-mole',
  name: 'Whack-a-Mole',
  emoji: '🔨',
  description: 'Whack as many moles as you can!',
  duration: 12000,
  create() {
    let scores = {};
    let container = null;
    let myHits = 0;
    let intervals = [];

    return {
      init(el, ctx) {
        container = el;
        scores = {};
        myHits = 0;
        Object.keys(ctx.players).forEach(id => scores[id] = 0);

        el.innerHTML = `
          <div style="display:flex; flex-direction:column; align-items:center; height:100%; padding:1rem;">
            <div class="mg-instruction">Whack the moles! 🔨</div>
            <div style="font-family:var(--font-display); font-size:2rem; font-weight:900; color:var(--primary-light);" id="wam-score">0</div>
            <div id="wam-grid" style="display:grid; grid-template-columns:repeat(4,1fr); gap:0.8rem; width:100%; max-width:400px; flex:1; align-content:center;"></div>
          </div>
        `;

        const grid = el.querySelector('#wam-grid');
        const scoreEl = el.querySelector('#wam-score');
        const holes = [];

        for (let i = 0; i < 12; i++) {
          const hole = document.createElement('div');
          hole.style.cssText = 'aspect-ratio:1; background:rgba(139,69,19,0.3); border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:2.5rem; cursor:pointer; transition: transform 0.1s; border: 2px solid rgba(139,69,19,0.5);';
          hole.textContent = '🕳️';
          hole.dataset.hasMole = 'false';

          hole.addEventListener('click', () => {
            if (hole.dataset.hasMole === 'true') {
              myHits++;
              scoreEl.textContent = myHits;
              hole.dataset.hasMole = 'false';
              hole.textContent = '💥';
              hole.style.transform = 'scale(1.2)';
              setTimeout(() => {
                hole.textContent = '🕳️';
                hole.style.transform = 'scale(1)';
              }, 200);
              ctx.sendAction({ type: 'whack', hits: myHits });
            }
          });

          holes.push(hole);
          grid.appendChild(hole);
        }

        // Spawn moles randomly
        const spawnMole = () => {
          const available = holes.filter(h => h.dataset.hasMole === 'false');
          if (available.length === 0) return;
          const hole = available[Math.floor(Math.random() * available.length)];
          hole.dataset.hasMole = 'true';
          hole.textContent = '🐹';
          hole.style.transform = 'scale(1.1)';

          setTimeout(() => {
            if (hole.dataset.hasMole === 'true') {
              hole.dataset.hasMole = 'false';
              hole.textContent = '🕳️';
              hole.style.transform = 'scale(1)';
            }
          }, 1200);
        };

        intervals.push(setInterval(spawnMole, 600));
        spawnMole();
      },
      handleAction(playerId, action) {
        if (action.type === 'whack') {
          scores[playerId] = action.hits;
        }
      },
      getResults() { return scores; },
      cleanup() {
        intervals.forEach(clearInterval);
        intervals = [];
      },
    };
  },
};
