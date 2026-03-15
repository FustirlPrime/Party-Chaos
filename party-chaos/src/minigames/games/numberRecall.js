// Minigame 8: Number Recall — Remember & type back numbers
export const NumberRecall = {
  id: 'number-recall',
  name: 'Number Recall',
  emoji: '🔢',
  description: 'Remember the number sequence!',
  duration: 30000,
  create() {
    let scores = {};
    let container = null;
    let timeouts = [];
    let level = 0;

    return {
      init(el, ctx) {
        container = el;
        scores = {};
        level = 0;
        Object.keys(ctx.players).forEach(id => scores[id] = 0);

        function generateNumber(len) {
          let n = '';
          for (let i = 0; i < len; i++) n += Math.floor(Math.random() * 10);
          return n;
        }

        function showRound() {
          level++;
          const numLen = level + 2;
          const number = generateNumber(numLen);

          el.innerHTML = `
            <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; height:100%; gap:1rem;">
              <div class="mg-instruction">Level ${level} — Remember this number!</div>
              <div class="mg-word" id="nr-number" style="font-size:3rem; letter-spacing:0.3em;">${number}</div>
            </div>
          `;

          // Show for duration based on length
          const showTime = 1000 + numLen * 400;
          const t = setTimeout(() => {
            el.innerHTML = `
              <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; height:100%; gap:1rem;">
                <div class="mg-instruction">Type the number!</div>
                <input type="text" id="nr-input" class="input" style="font-size:2rem; text-align:center; letter-spacing:0.2em; max-width:300px;" placeholder="???" maxlength="${numLen}" inputmode="numeric" />
                <button class="btn btn-primary" id="nr-submit">Submit</button>
              </div>
            `;

            const input = el.querySelector('#nr-input');
            const btn = el.querySelector('#nr-submit');
            input.focus();

            const checkAnswer = () => {
              if (input.value === number) {
                scores[ctx.myId] = level;
                ctx.sendAction({ type: 'recall', level });
                const t2 = setTimeout(() => showRound(), 500);
                timeouts.push(t2);
              } else {
                el.innerHTML = `
                  <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; height:100%; gap:1rem;">
                    <div style="font-size:3rem;">😵</div>
                    <div class="mg-instruction">Wrong! The number was ${number}</div>
                    <div style="font-family:var(--font-display); font-size:2rem; font-weight:900; color:var(--primary-light);">You reached level ${level}</div>
                  </div>
                `;
                scores[ctx.myId] = level - 1;
                ctx.sendAction({ type: 'recall', level: level - 1 });
              }
            };

            btn.addEventListener('click', checkAnswer);
            input.addEventListener('keydown', (e) => {
              if (e.key === 'Enter') checkAnswer();
            });
          }, showTime);
          timeouts.push(t);
        }

        showRound();
      },
      handleAction(playerId, action) {
        if (action.type === 'recall') {
          scores[playerId] = action.level;
        }
      },
      getResults() { return scores; },
      cleanup() { timeouts.forEach(clearTimeout); timeouts = []; },
    };
  },
};
