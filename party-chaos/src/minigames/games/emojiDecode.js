// Minigame 12: Emoji Decode — Guess the movie/phrase from emojis
export const EmojiDecode = {
  id: 'emoji-decode',
  name: 'Emoji Decode',
  emoji: '😂',
  description: 'Guess what the emojis mean!',
  duration: 25000,
  create() {
    let scores = {};
    const puzzles = [
      { emojis: '🦁👑', answer: 'lion king', choices: ['Lion King', 'Jungle Book', 'Madagascar', 'Zootopia'] },
      { emojis: '⭐🔫', answer: 'star wars', choices: ['Star Wars', 'Star Trek', 'Guardians', 'Space Force'] },
      { emojis: '🕷️🧑', answer: 'spider man', choices: ['Spider Man', 'Ant Man', 'Iron Man', 'Batman'] },
      { emojis: '🧊❄️👸', answer: 'frozen', choices: ['Frozen', 'Ice Age', 'Snow White', 'Winter'] },
      { emojis: '🐠🔍', answer: 'finding nemo', choices: ['Finding Nemo', 'Shark Tale', 'Deep Blue', 'Ocean'] },
      { emojis: '👻👻👻🔫', answer: 'ghostbusters', choices: ['Ghostbusters', 'Casper', 'Scooby Doo', 'Paranormal'] },
      { emojis: '🦇🧑', answer: 'batman', choices: ['Batman', 'Dracula', 'Man-Bat', 'Dark Wing'] },
      { emojis: '🧙‍♂️💍', answer: 'lord of the rings', choices: ['Lord of the Rings', 'Harry Potter', 'Narnia', 'Hobbit'] },
      { emojis: '🦈🌊', answer: 'jaws', choices: ['Jaws', 'Shark Tale', 'Deep Blue', 'Sharknado'] },
      { emojis: '👽📞🏠', answer: 'et', choices: ['E.T.', 'Aliens', 'Contact', 'Mars Attacks'] },
      { emojis: '🏴‍☠️🚢💀', answer: 'pirates of the caribbean', choices: ['Pirates of the Caribbean', 'Treasure Island', 'Black Sails', 'Hook'] },
      { emojis: '🤖❤️🌱', answer: 'wall-e', choices: ['Wall-E', 'Robots', 'I Robot', 'Big Hero 6'] },
    ];
    let puzzleIdx = 0;
    let correct = 0;

    return {
      init(el, ctx) {
        scores = {};
        correct = 0;
        puzzleIdx = 0;
        Object.keys(ctx.players).forEach(id => scores[id] = 0);

        const shuffled = [...puzzles].sort(() => Math.random() - 0.5);

        function showPuzzle() {
          if (puzzleIdx >= shuffled.length) {
            el.innerHTML = `
              <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; height:100%;">
                <div style="font-size:3rem;">🎬</div>
                <div class="mg-instruction">All done! You got ${correct} right!</div>
              </div>
            `;
            return;
          }

          const puzzle = shuffled[puzzleIdx];
          const shuffledChoices = [...puzzle.choices].sort(() => Math.random() - 0.5);

          el.innerHTML = `
            <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; height:100%; gap:1.5rem;">
              <div class="mg-instruction">What movie is this? (${correct} correct)</div>
              <div style="font-size:4rem; letter-spacing:0.3em;">${puzzle.emojis}</div>
              <div class="mg-choices" style="max-width:400px; width:100%;">
                ${shuffledChoices.map(c => `
                  <div class="mg-choice" data-choice="${c.toLowerCase()}">${c}</div>
                `).join('')}
              </div>
            </div>
          `;

          el.querySelectorAll('.mg-choice').forEach(choice => {
            choice.addEventListener('click', () => {
              const isCorrect = choice.dataset.choice === puzzle.answer;
              if (isCorrect) {
                correct++;
                choice.classList.add('correct');
              } else {
                choice.classList.add('wrong');
              }
              scores[ctx.myId] = correct;
              ctx.sendAction({ type: 'emoji', correct });
              puzzleIdx++;
              setTimeout(() => showPuzzle(), 800);
            });
          });
        }

        showPuzzle();
      },
      handleAction(playerId, action) {
        if (action.type === 'emoji') scores[playerId] = action.correct;
      },
      getResults() { return scores; },
      cleanup() {},
    };
  },
};
