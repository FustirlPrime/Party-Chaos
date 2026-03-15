// Minigame 18: Pattern Match — Complete the pattern sequence
export const PatternMatch = {
  id: 'pattern-match',
  name: 'Pattern Match',
  emoji: '🧩',
  description: 'Find the next item in the pattern!',
  duration: 25000,
  create() {
    let scores = {};
    return {
      init(el, ctx) {
        scores = {};
        let correct = 0;
        Object.keys(ctx.players).forEach(id => scores[id] = 0);

        const patterns = [
          { seq: ['🔴', '🔵', '🔴', '🔵', '🔴'], answer: '🔵', options: ['🔵', '🟢', '🔴', '🟡'] },
          { seq: ['⭐', '⭐', '🌙', '⭐', '⭐'], answer: '🌙', options: ['⭐', '🌙', '☀️', '💫'] },
          { seq: ['🐶', '🐱', '🐶', '🐱', '🐶'], answer: '🐱', options: ['🐶', '🐱', '🐸', '🐰'] },
          { seq: ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣'], answer: '6️⃣', options: ['6️⃣', '7️⃣', '5️⃣', '1️⃣'] },
          { seq: ['🍎', '🍊', '🍋', '🍎', '🍊'], answer: '🍋', options: ['🍎', '🍊', '🍋', '🍇'] },
          { seq: ['⬆️', '➡️', '⬇️', '⬅️', '⬆️'], answer: '➡️', options: ['⬆️', '➡️', '⬇️', '⬅️'] },
          { seq: ['❤️', '💛', '💚', '💙', '💜'], answer: '❤️', options: ['❤️', '🖤', '💜', '🤍'] },
          { seq: ['🌑', '🌓', '🌕', '🌗', '🌑'], answer: '🌓', options: ['🌑', '🌓', '🌕', '🌗'] },
        ];

        const shuffled = [...patterns].sort(() => Math.random() - 0.5);
        let pIdx = 0;

        function showPattern() {
          if (pIdx >= shuffled.length) {
            el.innerHTML = `<div style="display:flex;align-items:center;justify-content:center;height:100%;"><div class="mg-instruction">Done! ${correct} correct! 🎉</div></div>`;
            return;
          }
          const p = shuffled[pIdx];
          const opts = [...p.options].sort(() => Math.random() - 0.5);

          el.innerHTML = `
            <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; height:100%; gap:1.5rem;">
              <div class="mg-instruction">What comes next? (${correct} correct)</div>
              <div style="display:flex; gap:0.5rem; font-size:2.5rem; align-items:center;">
                ${p.seq.map(s => `<span>${s}</span>`).join('')}
                <span style="font-size:3rem; color:var(--gold);">❓</span>
              </div>
              <div style="display:flex; gap:1rem;">
                ${opts.map(o => `
                  <button class="mg-choice" data-val="${o}" style="font-size:2.5rem; padding:1rem 1.5rem; cursor:pointer;">${o}</button>
                `).join('')}
              </div>
            </div>
          `;

          el.querySelectorAll('.mg-choice').forEach(btn => {
            btn.addEventListener('click', () => {
              if (btn.dataset.val === p.answer) {
                correct++;
                btn.style.background = 'rgba(16,185,129,0.3)';
              } else {
                btn.style.background = 'rgba(244,63,94,0.3)';
              }
              scores[ctx.myId] = correct;
              ctx.sendAction({ type: 'pattern', correct });
              pIdx++;
              setTimeout(() => showPattern(), 600);
            });
          });
        }

        showPattern();
      },
      handleAction(playerId, action) {
        if (action.type === 'pattern') scores[playerId] = action.correct;
      },
      getResults() { return scores; },
      cleanup() {},
    };
  },
};
