// Minigame 1: Button Mash — Tap a button as fast as possible
export const ButtonMash = {
  id: 'button-mash',
  name: 'Button Mash',
  emoji: '🔘',
  description: 'Tap the button as fast as you can!',
  duration: 10000,
  create() {
    let scores = {};
    let container = null;
    let counterEl = null;
    let myCount = 0;

    return {
      init(el, ctx) {
        container = el;
        scores = {};
        myCount = 0;
        Object.keys(ctx.players).forEach(id => scores[id] = 0);

        el.innerHTML = `
          <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; height:100%; gap:1.5rem;">
            <div class="mg-instruction">SMASH THAT BUTTON!</div>
            <div class="mg-counter" id="mg-counter">0</div>
            <button class="mg-btn" id="mg-btn" style="font-size:2rem; padding:2.5rem 4rem;">
              👊 MASH!
            </button>
          </div>
        `;

        counterEl = el.querySelector('#mg-counter');
        const btn = el.querySelector('#mg-btn');

        btn.addEventListener('click', () => {
          myCount++;
          counterEl.textContent = myCount;
          counterEl.style.transform = 'scale(1.2)';
          setTimeout(() => counterEl.style.transform = 'scale(1)', 100);
          btn.style.transform = 'scale(0.9)';
          setTimeout(() => btn.style.transform = 'scale(1)', 80);
          ctx.sendAction({ type: 'mash', count: myCount });
        });

        btn.addEventListener('touchstart', (e) => e.preventDefault());
      },
      handleAction(playerId, action) {
        if (action.type === 'mash') {
          scores[playerId] = action.count;
        }
      },
      getResults() { return scores; },
      cleanup() { container = null; },
    };
  },
};
