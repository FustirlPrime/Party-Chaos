// Minigame 15: Perfect Landing — Stop falling character on platform
export const PerfectLanding = {
  id: 'perfect-landing',
  name: 'Perfect Landing',
  emoji: '🛬',
  description: 'Land on the platform! Click to stop!',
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

        const platformY = canvas.height * 0.7;
        const platformW = 120;
        const platformX = (canvas.width - platformW) / 2;
        let charY = 0;
        let speed = 1.5;
        let stopped = false;
        let round = 0;
        let totalScore = 0;

        function startRound() {
          charY = 0;
          speed = 1.5 + round * 0.3;
          stopped = false;
        }

        canvas.addEventListener('click', () => {
          if (stopped) return;
          stopped = true;

          const dist = Math.abs(charY + 30 - platformY);
          let points = 0;
          if (dist < 5) points = 100;
          else if (dist < 15) points = 75;
          else if (dist < 30) points = 50;
          else if (dist < 50) points = 25;

          totalScore += points;
          scores[ctx.myId] = totalScore;
          ctx.sendAction({ type: 'land', score: totalScore });

          setTimeout(() => {
            round++;
            if (round < 5) {
              startRound();
            }
          }, 1000);
        });

        startRound();

        const loop = () => {
          c.clearRect(0, 0, canvas.width, canvas.height);

          // Draw platform
          c.fillStyle = '#22c55e';
          c.fillRect(platformX, platformY, platformW, 8);
          c.fillStyle = 'rgba(34,197,94,0.2)';
          c.fillRect(platformX - 10, platformY - 5, platformW + 20, 18);

          // Draw landing zones
          c.strokeStyle = 'rgba(251,191,36,0.3)';
          c.setLineDash([5, 5]);
          c.strokeRect(platformX - 20, platformY - 30, platformW + 40, 60);
          c.setLineDash([]);

          // Draw character
          if (!stopped) {
            charY += speed;
            if (charY > canvas.height) charY = 0;
          }

          c.font = '30px serif';
          c.textAlign = 'center';
          c.fillText('🪂', canvas.width / 2, charY + 30);

          // Score info
          c.fillStyle = 'white';
          c.font = 'bold 16px Space Grotesk, sans-serif';
          c.textAlign = 'left';
          c.fillText(`Round ${round + 1}/5 | Score: ${totalScore}`, 20, 30);

          if (stopped) {
            const dist = Math.abs(charY + 30 - platformY);
            c.textAlign = 'center';
            c.font = 'bold 24px Outfit, sans-serif';
            if (dist < 5) {
              c.fillStyle = '#22c55e';
              c.fillText('PERFECT! 🎯', canvas.width / 2, canvas.height / 2);
            } else if (dist < 30) {
              c.fillStyle = '#fbbf24';
              c.fillText('Nice! 👍', canvas.width / 2, canvas.height / 2);
            } else {
              c.fillStyle = '#f43f5e';
              c.fillText('Missed! 😬', canvas.width / 2, canvas.height / 2);
            }
          }

          animFrame = requestAnimationFrame(loop);
        };
        loop();

        this._cleanup = () => cancelAnimationFrame(animFrame);
      },
      handleAction(playerId, action) {
        if (action.type === 'land') scores[playerId] = action.score;
      },
      getResults() { return scores; },
      cleanup() { if (this._cleanup) this._cleanup(); },
    };
  },
};
