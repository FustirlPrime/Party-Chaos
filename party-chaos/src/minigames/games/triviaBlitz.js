// Minigame 30: Trivia Blitz — Answer trivia questions
export const TriviaBlitz = {
  id: 'trivia-blitz',
  name: 'Trivia Blitz',
  emoji: '🧠',
  description: 'Answer trivia questions as fast as you can!',
  duration: 25000,
  create() {
    let scores = {};
    return {
      init(el, ctx) {
        scores = {};
        let correct = 0;
        let qIdx = 0;
        Object.keys(ctx.players).forEach(id => scores[id] = 0);

        const questions = [
          { q: 'What planet is closest to the Sun?', a: 'Mercury', o: ['Venus', 'Mercury', 'Mars', 'Earth'] },
          { q: 'How many legs does a spider have?', a: '8', o: ['6', '8', '10', '12'] },
          { q: 'What is the largest ocean?', a: 'Pacific', o: ['Atlantic', 'Pacific', 'Indian', 'Arctic'] },
          { q: 'What gas do plants breathe in?', a: 'CO2', o: ['Oxygen', 'CO2', 'Nitrogen', 'Helium'] },
          { q: 'How many continents are there?', a: '7', o: ['5', '6', '7', '8'] },
          { q: 'What is the hardest natural substance?', a: 'Diamond', o: ['Gold', 'Iron', 'Diamond', 'Quartz'] },
          { q: 'Which animal is the tallest?', a: 'Giraffe', o: ['Elephant', 'Giraffe', 'Horse', 'Camel'] },
          { q: 'What color is an emerald?', a: 'Green', o: ['Blue', 'Red', 'Green', 'Yellow'] },
          { q: 'How many sides does a hexagon have?', a: '6', o: ['5', '6', '7', '8'] },
          { q: 'Which country is shaped like a boot?', a: 'Italy', o: ['France', 'Spain', 'Italy', 'Greece'] },
          { q: 'What is the fastest land animal?', a: 'Cheetah', o: ['Lion', 'Cheetah', 'Horse', 'Leopard'] },
          { q: 'How many bones are in the human body?', a: '206', o: ['106', '206', '306', '186'] },
          { q: 'What is the chemical symbol for water?', a: 'H2O', o: ['HO2', 'H2O', 'OH', 'H3O'] },
          { q: 'Which planet has rings?', a: 'Saturn', o: ['Jupiter', 'Saturn', 'Neptune', 'Mars'] },
          { q: 'What year did the Titanic sink?', a: '1912', o: ['1905', '1912', '1920', '1898'] },
        ];

        const shuffled = [...questions].sort(() => Math.random() - 0.5);

        function showQuestion() {
          if (qIdx >= shuffled.length) {
            el.innerHTML = `
              <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; height:100%;">
                <div style="font-size:3rem;">🧠</div>
                <div class="mg-instruction">Done! ${correct} correct answers!</div>
              </div>
            `;
            return;
          }

          const q = shuffled[qIdx];
          const opts = [...q.o].sort(() => Math.random() - 0.5);

          el.innerHTML = `
            <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; height:100%; gap:1.5rem; padding:1rem;">
              <div style="color:var(--text-muted); font-size:0.9rem;">Question ${qIdx + 1} | ${correct} correct</div>
              <div style="font-family:var(--font-display); font-size:1.5rem; font-weight:700; text-align:center; max-width:500px;">
                ${q.q}
              </div>
              <div class="mg-choices" style="max-width:450px; width:100%;">
                ${opts.map(o => `
                  <div class="mg-choice" data-val="${o}">${o}</div>
                `).join('')}
              </div>
            </div>
          `;

          el.querySelectorAll('.mg-choice').forEach(choice => {
            choice.addEventListener('click', () => {
              const isCorrect = choice.dataset.val === q.a;
              if (isCorrect) {
                correct++;
                choice.classList.add('correct');
              } else {
                choice.classList.add('wrong');
                // Show correct answer
                el.querySelectorAll('.mg-choice').forEach(c => {
                  if (c.dataset.val === q.a) c.classList.add('correct');
                });
              }
              scores[ctx.myId] = correct;
              ctx.sendAction({ type: 'trivia', correct });
              qIdx++;
              setTimeout(() => showQuestion(), 800);
            });
          });
        }

        showQuestion();
      },
      handleAction(playerId, action) {
        if (action.type === 'trivia') scores[playerId] = action.correct;
      },
      getResults() { return scores; },
      cleanup() {},
    };
  },
};
