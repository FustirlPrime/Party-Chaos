// Minigame 24: Balance Ball — Keep ball balanced using keys
export const BalanceBall = {
  id: 'balance-ball',
  name: 'Balance Ball',
  emoji: '⚖️',
  description: 'Keep the ball on the platform! Use left/right arrows!',
  duration: 15000,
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

        let tilt = 0;
        let ballX = canvas.width / 2;
        let ballVel = 0;
        let survivalTime = 0;
        let alive = true;
        let keys = {};
        const startTime = Date.now();
        const platformY = canvas.height * 0.7;
        const platformW = canvas.width * 0.5;

        const keyDown = (e) => { keys[e.key] = true; };
        const keyUp = (e) => { keys[e.key] = false; };
        document.addEventListener('keydown', keyDown);
        document.addEventListener('keyup', keyUp);

        // Touch controls
        let touchDir = 0;
        el.addEventListener('touchstart', (e) => {
          const x = e.touches[0].clientX;
          const rect = el.getBoundingClientRect();
          touchDir = x < rect.left + rect.width / 2 ? -1 : 1;
        });
        el.addEventListener('touchend', () => { touchDir = 0; });

        // On-screen buttons
        const btnContainer = document.createElement('div');
        btnContainer.style.cssText = 'position:absolute; bottom:1rem; left:50%; transform:translateX(-50%); display:flex; gap:2rem; z-index:2;';
        btnContainer.innerHTML = `
          <button class="btn btn-ghost" id="bb-left" style="padding:1rem 2rem; font-size:1.5rem;">⬅️</button>
          <button class="btn btn-ghost" id="bb-right" style="padding:1rem 2rem; font-size:1.5rem;">➡️</button>
        `;
        el.appendChild(btnContainer);

        const leftBtn = btnContainer.querySelector('#bb-left');
        const rightBtn = btnContainer.querySelector('#bb-right');
        leftBtn.addEventListener('mousedown', () => { keys['ArrowLeft'] = true; });
        leftBtn.addEventListener('mouseup', () => { keys['ArrowLeft'] = false; });
        rightBtn.addEventListener('mousedown', () => { keys['ArrowRight'] = true; });
        rightBtn.addEventListener('mouseup', () => { keys['ArrowRight'] = false; });

        const scoreEl = document.createElement('div');
        scoreEl.style.cssText = 'position:absolute; top:1rem; left:50%; transform:translateX(-50%); font-family:var(--font-display); font-weight:900; font-size:1.5rem; color:var(--primary-light); z-index:2;';
        el.appendChild(scoreEl);

        function loop() {
          c.clearRect(0, 0, canvas.width, canvas.height);

          if (alive) {
            // Tilt control
            if (keys['ArrowLeft'] || touchDir === -1) tilt -= 0.003;
            if (keys['ArrowRight'] || touchDir === 1) tilt += 0.003;
            tilt += (Math.random() - 0.5) * 0.001; // Random wobble
            tilt *= 0.98; // Damping

            // Ball physics
            ballVel += tilt * 2;
            ballVel *= 0.995;
            ballX += ballVel;

            const left = (canvas.width - platformW) / 2;
            const right = left + platformW;

            if (ballX < left || ballX > right) {
              alive = false;
              survivalTime = (Date.now() - startTime) / 1000;
              scores[ctx.myId] = Math.round(survivalTime * 100);
              ctx.sendAction({ type: 'balance', time: survivalTime });
            }

            survivalTime = (Date.now() - startTime) / 1000;
            scoreEl.textContent = `${survivalTime.toFixed(1)}s`;
          }

          // Draw platform
          const left = (canvas.width - platformW) / 2;
          c.save();
          c.translate(canvas.width / 2, platformY);
          c.rotate(tilt);
          c.fillStyle = '#7c3aed';
          c.fillRect(-platformW / 2, 0, platformW, 8);
          c.restore();

          // Draw ball
          c.beginPath();
          c.arc(ballX, platformY - 15, 12, 0, Math.PI * 2);
          c.fillStyle = alive ? '#22c55e' : '#f43f5e';
          c.fill();
          c.shadowBlur = 10;
          c.shadowColor = alive ? '#22c55e' : '#f43f5e';
          c.fill();
          c.shadowBlur = 0;

          if (!alive) {
            c.fillStyle = 'white';
            c.font = 'bold 24px Outfit, sans-serif';
            c.textAlign = 'center';
            c.fillText(`Fell off at ${survivalTime.toFixed(1)}s!`, canvas.width / 2, canvas.height / 2);
          }

          animFrame = requestAnimationFrame(loop);
        }
        loop();

        this._cleanup = () => {
          cancelAnimationFrame(animFrame);
          document.removeEventListener('keydown', keyDown);
          document.removeEventListener('keyup', keyUp);
        };
      },
      handleAction(playerId, action) {
        if (action.type === 'balance') scores[playerId] = Math.round(action.time * 100);
      },
      getResults() { return scores; },
      cleanup() { if (this._cleanup) this._cleanup(); },
    };
  },
};
