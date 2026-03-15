// Minigame 26: Pong Rally — Keep rally going vs AI
export const PongRally = {
  id: 'pong-rally',
  name: 'Pong Rally',
  emoji: '🏓',
  description: 'Keep the rally going! Longest rally wins!',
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

        const paddleH = 70, paddleW = 12;
        let playerY = canvas.height / 2 - paddleH / 2;
        let aiY = canvas.height / 2 - paddleH / 2;
        let ball = { x: canvas.width / 2, y: canvas.height / 2, vx: 4, vy: 2 };
        let rally = 0;
        let bestRally = 0;
        let alive = true;

        // Mouse/touch control
        canvas.addEventListener('mousemove', (e) => {
          const rect = canvas.getBoundingClientRect();
          playerY = ((e.clientY - rect.top) / rect.height) * canvas.height - paddleH / 2;
        });
        canvas.addEventListener('touchmove', (e) => {
          e.preventDefault();
          const rect = canvas.getBoundingClientRect();
          playerY = ((e.touches[0].clientY - rect.top) / rect.height) * canvas.height - paddleH / 2;
        }, { passive: false });

        const scoreEl = document.createElement('div');
        scoreEl.style.cssText = 'position:absolute; top:1rem; left:50%; transform:translateX(-50%); font-family:var(--font-display); font-weight:900; font-size:2rem; color:var(--primary-light); z-index:2;';
        scoreEl.textContent = 'Rally: 0';
        el.appendChild(scoreEl);

        function resetBall() {
          ball.x = canvas.width / 2;
          ball.y = canvas.height / 2;
          ball.vx = 4 * (Math.random() > 0.5 ? 1 : -1);
          ball.vy = (Math.random() - 0.5) * 4;
          bestRally = Math.max(bestRally, rally);
          rally = 0;
        }

        function loop() {
          c.fillStyle = '#0f172a';
          c.fillRect(0, 0, canvas.width, canvas.height);

          // Center line
          c.setLineDash([5, 10]);
          c.strokeStyle = 'rgba(255,255,255,0.1)';
          c.beginPath();
          c.moveTo(canvas.width / 2, 0);
          c.lineTo(canvas.width / 2, canvas.height);
          c.stroke();
          c.setLineDash([]);

          if (alive) {
            // AI movement
            const aiTarget = ball.y - paddleH / 2;
            aiY += (aiTarget - aiY) * 0.06;

            // Ball movement
            ball.x += ball.vx;
            ball.y += ball.vy;

            // Top/bottom bounce
            if (ball.y <= 0 || ball.y >= canvas.height) ball.vy *= -1;

            // Player paddle (right)
            if (ball.x >= canvas.width - 30 && ball.vx > 0) {
              if (ball.y >= playerY && ball.y <= playerY + paddleH) {
                ball.vx *= -1.05;
                ball.vy += (ball.y - (playerY + paddleH / 2)) * 0.1;
                rally++;
                scoreEl.textContent = `Rally: ${rally}`;
              } else {
                scores[ctx.myId] = bestRally = Math.max(bestRally, rally);
                ctx.sendAction({ type: 'pong', rally: bestRally });
                resetBall();
              }
            }

            // AI paddle (left)
            if (ball.x <= 30 && ball.vx < 0) {
              if (ball.y >= aiY && ball.y <= aiY + paddleH) {
                ball.vx *= -1.05;
                rally++;
                scoreEl.textContent = `Rally: ${rally}`;
              } else {
                resetBall();
              }
            }
          }

          // Draw paddles
          c.fillStyle = '#7c3aed';
          c.fillRect(canvas.width - 25, playerY, paddleW, paddleH);
          c.fillStyle = '#64748b';
          c.fillRect(15, aiY, paddleW, paddleH);

          // Draw ball
          c.beginPath();
          c.arc(ball.x, ball.y, 8, 0, Math.PI * 2);
          c.fillStyle = '#22c55e';
          c.fill();

          // Best rally
          c.fillStyle = 'rgba(255,255,255,0.3)';
          c.font = '14px Space Grotesk, sans-serif';
          c.textAlign = 'right';
          c.fillText(`Best: ${bestRally}`, canvas.width - 10, 30);

          animFrame = requestAnimationFrame(loop);
        }
        loop();

        this._cleanup = () => cancelAnimationFrame(animFrame);
      },
      handleAction(playerId, action) {
        if (action.type === 'pong') scores[playerId] = action.rally;
      },
      getResults() { return scores; },
      cleanup() { if (this._cleanup) this._cleanup(); },
    };
  },
};
