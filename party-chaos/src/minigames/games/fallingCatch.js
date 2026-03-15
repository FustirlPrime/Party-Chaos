// Minigame 4: Falling Catch — Catch falling objects with a paddle
export const FallingCatch = {
  id: 'falling-catch',
  name: 'Falling Catch',
  emoji: '🧺',
  description: 'Move your basket to catch falling items!',
  duration: 15000,
  create() {
    let scores = {};
    let container = null;
    let animFrame = null;
    let caught = 0;

    return {
      init(el, ctx) {
        container = el;
        scores = {};
        caught = 0;
        Object.keys(ctx.players).forEach(id => scores[id] = 0);

        const canvas = document.createElement('canvas');
        canvas.className = 'mg-canvas';
        el.appendChild(canvas);
        const c = canvas.getContext('2d');

        const resize = () => {
          canvas.width = el.clientWidth;
          canvas.height = el.clientHeight;
        };
        resize();

        const items = ['🍎', '🍕', '⭐', '💎', '🍪', '🎁'];
        let paddleX = canvas.width / 2;
        const paddleW = 80;
        const paddleH = 15;
        let falling = [];

        // Mouse/touch control
        const handleMove = (x) => {
          const rect = canvas.getBoundingClientRect();
          paddleX = ((x - rect.left) / rect.width) * canvas.width;
        };

        canvas.addEventListener('mousemove', (e) => handleMove(e.clientX));
        canvas.addEventListener('touchmove', (e) => {
          e.preventDefault();
          handleMove(e.touches[0].clientX);
        }, { passive: false });

        // Spawn items
        const spawnInterval = setInterval(() => {
          falling.push({
            x: Math.random() * (canvas.width - 30) + 15,
            y: -20,
            speed: 2 + Math.random() * 3,
            emoji: items[Math.floor(Math.random() * items.length)],
          });
        }, 500);

        const scoreEl = document.createElement('div');
        scoreEl.style.cssText = 'position:absolute; top:1rem; right:1rem; font-family:var(--font-display); font-weight:900; font-size:1.5rem; color:var(--primary-light);';
        scoreEl.textContent = '0';
        el.appendChild(scoreEl);

        const loop = () => {
          c.clearRect(0, 0, canvas.width, canvas.height);

          // Draw paddle
          c.fillStyle = '#7c3aed';
          c.beginPath();
          c.roundRect(paddleX - paddleW/2, canvas.height - 40, paddleW, paddleH, 8);
          c.fill();
          c.font = '30px serif';
          c.textAlign = 'center';
          c.fillText('🧺', paddleX, canvas.height - 15);

          // Update & draw falling items
          falling = falling.filter(item => {
            item.y += item.speed;

            // Check catch
            if (item.y >= canvas.height - 50 && item.y <= canvas.height - 20) {
              if (Math.abs(item.x - paddleX) < paddleW / 2 + 10) {
                caught++;
                scoreEl.textContent = caught;
                ctx.sendAction({ type: 'catch', caught });
                return false;
              }
            }

            if (item.y > canvas.height + 20) return false;

            c.font = '24px serif';
            c.textAlign = 'center';
            c.fillText(item.emoji, item.x, item.y);
            return true;
          });

          animFrame = requestAnimationFrame(loop);
        };
        loop();

        this._cleanup = () => {
          cancelAnimationFrame(animFrame);
          clearInterval(spawnInterval);
        };
      },
      handleAction(playerId, action) {
        if (action.type === 'catch') {
          scores[playerId] = action.caught;
        }
      },
      getResults() { return scores; },
      cleanup() { if (this._cleanup) this._cleanup(); },
    };
  },
};
