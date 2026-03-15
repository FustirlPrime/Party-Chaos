// Minigame 11: Word Scramble — Unscramble jumbled words
import { shuffle } from '../../utils/helpers.js';

export const WordScramble = {
  id: 'word-scramble',
  name: 'Word Scramble',
  emoji: '🔤',
  description: 'Unscramble the jumbled words!',
  duration: 25000,
  create() {
    let scores = {};
    const words = ['elephant', 'computer', 'chocolate', 'dinosaur', 'mountain', 'butterfly', 'treasure', 'umbrella', 'sandwich', 'kangaroo', 'firework', 'mushroom', 'avocado', 'skeleton', 'broccoli'];
    let solved = 0;
    let wordIdx = 0;

    return {
      init(el, ctx) {
        scores = {};
        solved = 0;
        wordIdx = 0;
        Object.keys(ctx.players).forEach(id => scores[id] = 0);

        const shuffledWords = [...words].sort(() => Math.random() - 0.5);

        function showWord() {
          const word = shuffledWords[wordIdx % shuffledWords.length];
          const scrambled = shuffle(word.split('')).join('');

          el.innerHTML = `
            <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; height:100%; gap:1.5rem;">
              <div class="mg-instruction">Unscramble this word!</div>
              <div style="font-family:var(--font-display); font-weight:900; color:var(--primary-light); font-size:1.3rem;">Solved: <span id="ws-count">${solved}</span></div>
              <div class="mg-word" style="color:var(--warning); letter-spacing:0.3em;">${scrambled.toUpperCase()}</div>
              <input type="text" id="ws-input" class="input" style="max-width:300px; text-align:center; font-size:1.3rem;" placeholder="Type the word..." autocomplete="off" />
              <button class="btn btn-primary" id="ws-submit">Submit</button>
            </div>
          `;

          const input = el.querySelector('#ws-input');
          const btn = el.querySelector('#ws-submit');
          input.focus();

          const check = () => {
            if (input.value.toLowerCase().trim() === word.toLowerCase()) {
              solved++;
              wordIdx++;
              scores[ctx.myId] = solved;
              ctx.sendAction({ type: 'scramble', solved });
              showWord();
            } else {
              input.style.border = '2px solid var(--accent)';
              setTimeout(() => input.style.border = '', 500);
            }
          };

          btn.addEventListener('click', check);
          input.addEventListener('keydown', (e) => { if (e.key === 'Enter') check(); });
        }

        showWord();
      },
      handleAction(playerId, action) {
        if (action.type === 'scramble') scores[playerId] = action.solved;
      },
      getResults() { return scores; },
      cleanup() {},
    };
  },
};
