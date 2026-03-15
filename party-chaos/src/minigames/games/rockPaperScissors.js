// Minigame 27: Rock Paper Scissors — Best of 3
export const RockPaperScissors = {
  id: 'rock-paper-scissors',
  name: 'Rock Paper Scissors',
  emoji: '✊',
  description: 'Best of 5! Pick your weapon!',
  duration: 25000,
  create() {
    let scores = {};
    return {
      init(el, ctx) {
        scores = {};
        Object.keys(ctx.players).forEach(id => scores[id] = 0);

        let wins = 0;
        let losses = 0;
        let draws = 0;
        let round = 0;
        const maxRounds = 5;
        const choices = [
          { name: 'Rock', emoji: '🪨' },
          { name: 'Paper', emoji: '📄' },
          { name: 'Scissors', emoji: '✂️' },
        ];
        const beats = { Rock: 'Scissors', Paper: 'Rock', Scissors: 'Paper' };

        function showRound() {
          if (round >= maxRounds) {
            el.innerHTML = `
              <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; height:100%; gap:1rem;">
                <div style="font-size:3rem;">🏁</div>
                <div class="mg-instruction">Final: ${wins}W - ${losses}L - ${draws}D</div>
              </div>
            `;
            return;
          }

          el.innerHTML = `
            <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; height:100%; gap:1.5rem;">
              <div class="mg-instruction">Round ${round + 1}/${maxRounds} — Pick your move!</div>
              <div style="font-family:var(--font-display); font-weight:900; color:var(--primary-light);">
                W: ${wins} | L: ${losses} | D: ${draws}
              </div>
              <div id="rps-arena" style="display:flex; gap:3rem; align-items:center; font-size:4rem;">
                <div id="rps-player">❓</div>
                <div style="font-size:2rem; color:var(--text-dim);">VS</div>
                <div id="rps-cpu">❓</div>
              </div>
              <div style="display:flex; gap:1rem;">
                ${choices.map(c => `
                  <button class="btn btn-ghost btn-lg rps-choice" data-choice="${c.name}" style="font-size:2rem; padding:1rem 1.5rem;">
                    ${c.emoji} ${c.name}
                  </button>
                `).join('')}
              </div>
            </div>
          `;

          el.querySelectorAll('.rps-choice').forEach(btn => {
            btn.addEventListener('click', () => {
              const playerChoice = btn.dataset.choice;
              const cpuChoice = choices[Math.floor(Math.random() * 3)].name;

              const playerEmoji = choices.find(c => c.name === playerChoice).emoji;
              const cpuEmoji = choices.find(c => c.name === cpuChoice).emoji;

              el.querySelector('#rps-player').textContent = playerEmoji;
              el.querySelector('#rps-cpu').textContent = cpuEmoji;

              if (playerChoice === cpuChoice) {
                draws++;
              } else if (beats[playerChoice] === cpuChoice) {
                wins++;
              } else {
                losses++;
              }

              scores[ctx.myId] = wins * 100 + draws * 30;
              ctx.sendAction({ type: 'rps', score: wins * 100 + draws * 30 });

              round++;
              setTimeout(() => showRound(), 1200);
            });
          });
        }

        showRound();
      },
      handleAction(playerId, action) {
        if (action.type === 'rps') scores[playerId] = action.score;
      },
      getResults() { return scores; },
      cleanup() {},
    };
  },
};
