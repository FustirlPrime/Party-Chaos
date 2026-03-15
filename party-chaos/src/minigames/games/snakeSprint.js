// Minigame 25: Snake Sprint — Classic snake, most food eaten
export const SnakeSprint = {
  id: 'snake-sprint',
  name: 'Snake Sprint',
  emoji: '🐍',
  description: 'Eat as much food as you can!',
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

        const gridSize = 20;
        const cols = Math.floor(canvas.width / gridSize);
        const rows = Math.floor(canvas.height / gridSize);

        let snake = [{ x: Math.floor(cols / 2), y: Math.floor(rows / 2) }];
        let dir = { x: 1, y: 0 };
        let food = spawnFood();
        let eaten = 0;
        let alive = true;

        function spawnFood() {
          return { x: Math.floor(Math.random() * (cols - 2)) + 1, y: Math.floor(Math.random() * (rows - 2)) + 1 };
        }

        const keyHandler = (e) => {
          if (e.key === 'ArrowUp' && dir.y !== 1) dir = { x: 0, y: -1 };
          else if (e.key === 'ArrowDown' && dir.y !== -1) dir = { x: 0, y: 1 };
          else if (e.key === 'ArrowLeft' && dir.x !== 1) dir = { x: -1, y: 0 };
          else if (e.key === 'ArrowRight' && dir.x !== -1) dir = { x: 1, y: 0 };
        };
        document.addEventListener('keydown', keyHandler);

        // Touch controls
        let touchStartX = 0, touchStartY = 0;
        canvas.addEventListener('touchstart', (e) => {
          touchStartX = e.touches[0].clientX;
          touchStartY = e.touches[0].clientY;
        });
        canvas.addEventListener('touchend', (e) => {
          const dx = e.changedTouches[0].clientX - touchStartX;
          const dy = e.changedTouches[0].clientY - touchStartY;
          if (Math.abs(dx) > Math.abs(dy)) {
            if (dx > 0 && dir.x !== -1) dir = { x: 1, y: 0 };
            else if (dx < 0 && dir.x !== 1) dir = { x: -1, y: 0 };
          } else {
            if (dy > 0 && dir.y !== -1) dir = { x: 0, y: 1 };
            else if (dy < 0 && dir.y !== 1) dir = { x: 0, y: -1 };
          }
        });

        const scoreEl = document.createElement('div');
        scoreEl.style.cssText = 'position:absolute; top:0.5rem; left:50%; transform:translateX(-50%); font-family:var(--font-display); font-weight:900; font-size:1.3rem; color:var(--primary-light); z-index:2;';
        scoreEl.textContent = '🍎 0';
        el.appendChild(scoreEl);

        let lastUpdate = 0;
        const updateInterval = 100; // ms

        function loop(timestamp) {
          if (timestamp - lastUpdate >= updateInterval && alive) {
            lastUpdate = timestamp;

            const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

            // Wrap around
            if (head.x < 0) head.x = cols - 1;
            if (head.x >= cols) head.x = 0;
            if (head.y < 0) head.y = rows - 1;
            if (head.y >= rows) head.y = 0;

            // Self collision
            if (snake.some(s => s.x === head.x && s.y === head.y)) {
              alive = false;
            }

            snake.unshift(head);

            if (head.x === food.x && head.y === food.y) {
              eaten++;
              scoreEl.textContent = `🍎 ${eaten}`;
              food = spawnFood();
              scores[ctx.myId] = eaten;
              ctx.sendAction({ type: 'snake', eaten });
            } else {
              snake.pop();
            }
          }

          // Draw
          c.fillStyle = '#0f172a';
          c.fillRect(0, 0, canvas.width, canvas.height);

          // Grid lines
          c.strokeStyle = 'rgba(255,255,255,0.03)';
          for (let x = 0; x < cols; x++) {
            c.beginPath();
            c.moveTo(x * gridSize, 0);
            c.lineTo(x * gridSize, canvas.height);
            c.stroke();
          }

          // Food
          c.font = `${gridSize - 2}px serif`;
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText('🍎', food.x * gridSize + gridSize / 2, food.y * gridSize + gridSize / 2);

          // Snake
          snake.forEach((seg, i) => {
            c.fillStyle = i === 0 ? '#22c55e' : `hsl(142, 71%, ${45 - i}%)`;
            c.fillRect(seg.x * gridSize + 1, seg.y * gridSize + 1, gridSize - 2, gridSize - 2);
            if (i === 0) {
              c.fillText('😀', seg.x * gridSize + gridSize / 2, seg.y * gridSize + gridSize / 2);
            }
          });

          if (!alive) {
            c.fillStyle = 'rgba(0,0,0,0.5)';
            c.fillRect(0, 0, canvas.width, canvas.height);
            c.fillStyle = 'white';
            c.font = 'bold 24px Outfit, sans-serif';
            c.textAlign = 'center';
            c.fillText(`💀 Crashed! Ate ${eaten} apples`, canvas.width / 2, canvas.height / 2);
          }

          animFrame = requestAnimationFrame(loop);
        }

        animFrame = requestAnimationFrame(loop);
        this._cleanup = () => {
          cancelAnimationFrame(animFrame);
          document.removeEventListener('keydown', keyHandler);
        };
      },
      handleAction(playerId, action) {
        if (action.type === 'snake') scores[playerId] = action.eaten;
      },
      getResults() { return scores; },
      cleanup() { if (this._cleanup) this._cleanup(); },
    };
  },
};
