// Minigame 29: Chicken Cross — Cross the road without getting hit
export const ChickenCross = {
  id: 'chicken-cross',
  name: 'Chicken Cross',
  emoji: '🐔',
  description: 'Cross the road without getting hit by cars!',
  duration: 20000,
  create() {
    let scores = {};
    let animFrame = null;

    return {
      init(el, ctx) {
        scores = {};
        Object.keys(ctx.players).forEach(id => scores[id] = 0);

        const canvas = document.createElement('canvas');
        canvas.className = 'mg-canvas';
        el.appendChild(canvas);
        const c = canvas.getContext('2d');
        canvas.width = el.clientWidth;
        canvas.height = el.clientHeight;

        const lanes = 8;
        const laneH = canvas.height / (lanes + 2);
        let chickenY = canvas.height - laneH / 2;
        let chickenX = canvas.width / 2;
        let crosses = 0;
        let alive = true;

        // Cars
        const cars = [];
        const carEmojis = ['🚗', '🚕', '🚙', '🏎️', '🚌', '🚎'];
        for (let lane = 0; lane < lanes; lane++) {
          const speed = (1.5 + Math.random() * 3) * (lane % 2 === 0 ? 1 : -1);
          const count = 2 + Math.floor(Math.random() * 2);
          for (let j = 0; j < count; j++) {
            cars.push({
              x: Math.random() * canvas.width,
              y: (lane + 1) * laneH + laneH / 2,
              speed,
              emoji: carEmojis[Math.floor(Math.random() * carEmojis.length)],
              width: 35,
            });
          }
        }

        // Controls
        const keyHandler = (e) => {
          if (!alive) return;
          if (e.key === 'ArrowUp') chickenY -= laneH;
          else if (e.key === 'ArrowDown') chickenY += laneH;
          else if (e.key === 'ArrowLeft') chickenX -= 30;
          else if (e.key === 'ArrowRight') chickenX += 30;

          chickenY = Math.max(laneH / 2, Math.min(canvas.height - laneH / 2, chickenY));
          chickenX = Math.max(15, Math.min(canvas.width - 15, chickenX));

          // Reached top?
          if (chickenY <= laneH / 2) {
            crosses++;
            chickenY = canvas.height - laneH / 2;
            scores[ctx.myId] = crosses;
            ctx.sendAction({ type: 'chicken', crosses });
          }
        };
        document.addEventListener('keydown', keyHandler);

        // Touch/button controls
        const btnContainer = document.createElement('div');
        btnContainer.style.cssText = 'position:absolute; bottom:0.5rem; left:50%; transform:translateX(-50%); display:flex; gap:0.5rem; z-index:2;';
        btnContainer.innerHTML = `
          <button class="btn btn-ghost" style="padding:0.5rem 1rem;" data-dir="left">⬅️</button>
          <button class="btn btn-ghost" style="padding:0.5rem 1rem;" data-dir="up">⬆️</button>
          <button class="btn btn-ghost" style="padding:0.5rem 1rem;" data-dir="down">⬇️</button>
          <button class="btn btn-ghost" style="padding:0.5rem 1rem;" data-dir="right">➡️</button>
        `;
        el.appendChild(btnContainer);
        btnContainer.querySelectorAll('[data-dir]').forEach(btn => {
          btn.addEventListener('click', () => {
            const k = { left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown' };
            keyHandler({ key: k[btn.dataset.dir] });
          });
        });

        const scoreEl = document.createElement('div');
        scoreEl.style.cssText = 'position:absolute; top:0.5rem; right:1rem; font-family:var(--font-display); font-weight:900; font-size:1.3rem; color:var(--primary-light); z-index:2;';
        scoreEl.textContent = `Crosses: 0`;
        el.appendChild(scoreEl);

        function loop() {
          c.clearRect(0, 0, canvas.width, canvas.height);

          // Draw road
          c.fillStyle = '#1e293b';
          c.fillRect(0, laneH, canvas.width, lanes * laneH);

          // Lane lines
          for (let i = 1; i <= lanes; i++) {
            c.strokeStyle = 'rgba(255,255,255,0.15)';
            c.setLineDash([15, 15]);
            c.beginPath();
            c.moveTo(0, i * laneH);
            c.lineTo(canvas.width, i * laneH);
            c.stroke();
            c.setLineDash([]);
          }

          // Safe zones
          c.fillStyle = '#22c55e30';
          c.fillRect(0, 0, canvas.width, laneH);
          c.fillRect(0, canvas.height - laneH, canvas.width, laneH);

          // Cars
          for (const car of cars) {
            car.x += car.speed;
            if (car.x > canvas.width + 20) car.x = -40;
            if (car.x < -40) car.x = canvas.width + 20;

            c.font = '28px serif';
            c.textAlign = 'center';
            c.textBaseline = 'middle';
            c.fillText(car.emoji, car.x, car.y);

            // Collision
            if (alive && Math.abs(car.x - chickenX) < 20 && Math.abs(car.y - chickenY) < laneH * 0.6) {
              alive = false;
              setTimeout(() => {
                alive = true;
                chickenY = canvas.height - laneH / 2;
              }, 1000);
            }
          }

          // Chicken
          c.font = '28px serif';
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText(alive ? '🐔' : '💥', chickenX, chickenY);

          scoreEl.textContent = `Crosses: ${crosses}`;

          animFrame = requestAnimationFrame(loop);
        }
        loop();

        this._cleanup = () => {
          cancelAnimationFrame(animFrame);
          document.removeEventListener('keydown', keyHandler);
        };
      },
      handleAction(playerId, action) {
        if (action.type === 'chicken') scores[playerId] = action.crosses;
      },
      getResults() { return scores; },
      cleanup() { if (this._cleanup) this._cleanup(); },
    };
  },
};
