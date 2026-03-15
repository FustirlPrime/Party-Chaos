// Minigame 19: Dice Duel — Roll dice, highest total wins
export const DiceDuel = {
  id: 'dice-duel',
  name: 'Dice Duel',
  emoji: '🎲',
  description: 'Roll the dice! Highest total wins!',
  duration: 12000,
  create() {
    let scores = {};
    return {
      init(el, ctx) {
        scores = {};
        Object.keys(ctx.players).forEach(id => scores[id] = 0);
        const diceEmoji = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
        let rolls = 0;
        let total = 0;
        const maxRolls = 3;

        el.innerHTML = `
          <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; height:100%; gap:1.5rem;">
            <div class="mg-instruction">Roll ${maxRolls} times! Highest total wins!</div>
            <div style="font-family:var(--font-display); font-weight:900; font-size:1.5rem; color:var(--primary-light);">Total: <span id="dd-total">0</span></div>
            <div style="display:flex; gap:1rem;">
              <div id="dd-die1" style="font-size:5rem; transition:transform 0.3s;">🎲</div>
              <div id="dd-die2" style="font-size:5rem; transition:transform 0.3s;">🎲</div>
            </div>
            <div style="color:var(--text-muted);">Rolls left: <span id="dd-rolls">${maxRolls}</span></div>
            <button class="btn btn-primary btn-lg" id="dd-roll">🎲 ROLL!</button>
          </div>
        `;

        const die1 = el.querySelector('#dd-die1');
        const die2 = el.querySelector('#dd-die2');
        const totalEl = el.querySelector('#dd-total');
        const rollsEl = el.querySelector('#dd-rolls');
        const btn = el.querySelector('#dd-roll');

        btn.addEventListener('click', () => {
          if (rolls >= maxRolls) return;
          rolls++;
          rollsEl.textContent = maxRolls - rolls;

          // Animate dice
          let animCount = 0;
          const animInterval = setInterval(() => {
            die1.textContent = diceEmoji[Math.floor(Math.random() * 6) + 1];
            die2.textContent = diceEmoji[Math.floor(Math.random() * 6) + 1];
            die1.style.transform = `rotate(${Math.random() * 360}deg)`;
            die2.style.transform = `rotate(${Math.random() * 360}deg)`;
            animCount++;
            if (animCount > 10) {
              clearInterval(animInterval);
              const v1 = Math.floor(Math.random() * 6) + 1;
              const v2 = Math.floor(Math.random() * 6) + 1;
              die1.textContent = diceEmoji[v1];
              die2.textContent = diceEmoji[v2];
              die1.style.transform = '';
              die2.style.transform = '';
              total += v1 + v2;
              totalEl.textContent = total;
              scores[ctx.myId] = total;
              ctx.sendAction({ type: 'dice', total });

              if (rolls >= maxRolls) {
                btn.disabled = true;
                btn.textContent = '✅ Done!';
              }
            }
          }, 80);
        });
      },
      handleAction(playerId, action) {
        if (action.type === 'dice') scores[playerId] = action.total;
      },
      getResults() { return scores; },
      cleanup() {},
    };
  },
};
