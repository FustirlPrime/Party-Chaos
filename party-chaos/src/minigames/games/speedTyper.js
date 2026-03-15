// Minigame 10: Speed Typer — Type words as fast as possible
export const SpeedTyper = {
  id: 'speed-typer',
  name: 'Speed Typer',
  emoji: '⌨️',
  description: 'Type the words as fast as you can!',
  duration: 20000,
  create() {
    let scores = {};
    const words = ['banana', 'rocket', 'pizza', 'ninja', 'dragon', 'monkey', 'castle', 'wizard', 'pirate', 'galaxy', 'thunder', 'cookie', 'zombie', 'burger', 'penguin', 'tornado', 'volcano', 'dolphin', 'rainbow', 'cactus', 'muffin', 'waffle', 'pickle', 'noodle', 'flamingo'];
    let wordIndex = 0;
    let typed = 0;
    let wordList = [];

    return {
      init(el, ctx) {
        scores = {};
        typed = 0;
        Object.keys(ctx.players).forEach(id => scores[id] = 0);

        // Shuffle words
        wordList = [...words].sort(() => Math.random() - 0.5);

        el.innerHTML = `
          <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; height:100%; gap:1.5rem;">
            <div class="mg-instruction">Type the word and press Enter!</div>
            <div style="font-family:var(--font-display); font-weight:900; color:var(--primary-light); font-size:1.3rem;">Words: <span id="st-count">0</span></div>
            <div class="mg-word" id="st-word">${wordList[0]}</div>
            <input type="text" id="st-input" class="input" style="max-width:300px; text-align:center; font-size:1.3rem;" autocomplete="off" autofocus />
          </div>
        `;

        const wordEl = el.querySelector('#st-word');
        const input = el.querySelector('#st-input');
        const countEl = el.querySelector('#st-count');
        input.focus();

        input.addEventListener('input', () => {
          const current = wordList[wordIndex % wordList.length];
          if (input.value.toLowerCase().trim() === current) {
            typed++;
            countEl.textContent = typed;
            wordIndex++;
            wordEl.textContent = wordList[wordIndex % wordList.length];
            input.value = '';
            wordEl.style.animation = 'none';
            void wordEl.offsetWidth;
            wordEl.style.animation = 'bounce 0.3s ease-out';
            scores[ctx.myId] = typed;
            ctx.sendAction({ type: 'typed', count: typed });
          }
        });
      },
      handleAction(playerId, action) {
        if (action.type === 'typed') scores[playerId] = action.count;
      },
      getResults() { return scores; },
      cleanup() {},
    };
  },
};
