// Minigame 20: Wheel Spin — Spin wheel, land on highest value
export const WheelSpin = {
  id: 'wheel-spin',
  name: 'Wheel of Fortune',
  emoji: '🎡',
  description: 'Spin the wheel! Land on the highest value!',
  duration: 15000,
  create() {
    let scores = {};
    let animFrame = null;

    return {
      init(el, ctx) {
        scores = {};
        Object.keys(ctx.players).forEach(id => scores[id] = 0);

        const segments = [100, 200, 50, 500, 150, 300, 75, 1000, 25, 250];
        const colors = ['#ef4444', '#3b82f6', '#22c55e', '#eab308', '#ec4899', '#8b5cf6', '#14b8a6', '#f59e0b', '#6366f1', '#06b6d4'];
        let angle = 0;
        let spinning = false;
        let spinSpeed = 0;
        let spun = false;

        const canvas = document.createElement('canvas');
        canvas.style.cssText = 'display:block; margin:0 auto;';
        const size = Math.min(el.clientWidth - 40, el.clientHeight - 120, 350);
        canvas.width = size;
        canvas.height = size;
        const c = canvas.getContext('2d');
        const cx = size / 2, cy = size / 2, r = size / 2 - 10;

        el.innerHTML = `
          <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; height:100%; gap:1rem;">
            <div class="mg-instruction">Spin the wheel!</div>
            <div id="ws-result" style="font-family:var(--font-display); font-weight:900; font-size:2rem; color:var(--gold); display:none;"></div>
            <div id="ws-canvas-container"></div>
            <button class="btn btn-primary btn-lg" id="ws-spin">🎡 SPIN!</button>
          </div>
        `;

        el.querySelector('#ws-canvas-container').appendChild(canvas);
        const btn = el.querySelector('#ws-spin');
        const resultEl = el.querySelector('#ws-result');

        function draw() {
          c.clearRect(0, 0, size, size);
          const segAngle = (Math.PI * 2) / segments.length;

          segments.forEach((val, i) => {
            const start = angle + i * segAngle;
            c.beginPath();
            c.moveTo(cx, cy);
            c.arc(cx, cy, r, start, start + segAngle);
            c.fillStyle = colors[i % colors.length];
            c.fill();
            c.strokeStyle = 'rgba(255,255,255,0.3)';
            c.lineWidth = 2;
            c.stroke();

            // Label
            c.save();
            c.translate(cx, cy);
            c.rotate(start + segAngle / 2);
            c.fillStyle = 'white';
            c.font = `bold ${Math.max(12, r/8)}px Outfit, sans-serif`;
            c.textAlign = 'center';
            c.textBaseline = 'middle';
            c.fillText(val.toString(), r * 0.65, 0);
            c.restore();
          });

          // Center
          c.beginPath();
          c.arc(cx, cy, 20, 0, Math.PI * 2);
          c.fillStyle = '#1e1b4b';
          c.fill();
          c.strokeStyle = 'white';
          c.lineWidth = 3;
          c.stroke();

          // Arrow
          c.beginPath();
          c.moveTo(cx + r + 5, cy - 10);
          c.lineTo(cx + r + 5, cy + 10);
          c.lineTo(cx + r - 15, cy);
          c.fillStyle = '#f43f5e';
          c.fill();
        }

        btn.addEventListener('click', () => {
          if (spun) return;
          spun = true;
          spinning = true;
          spinSpeed = 15 + Math.random() * 10;
          btn.disabled = true;
          btn.textContent = '🎡 Spinning...';

          function spin() {
            angle += spinSpeed * 0.02;
            spinSpeed *= 0.985;
            draw();

            if (spinSpeed < 0.1) {
              spinning = false;
              // Calculate result
              const segAngle = (Math.PI * 2) / segments.length;
              const normalAngle = (((-angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2));
              const segIdx = Math.floor(normalAngle / segAngle) % segments.length;
              const value = segments[segIdx];

              resultEl.textContent = `🎉 ${value} points!`;
              resultEl.style.display = 'block';
              btn.textContent = '✅ Done!';
              scores[ctx.myId] = value;
              ctx.sendAction({ type: 'wheel', value });
              return;
            }
            animFrame = requestAnimationFrame(spin);
          }
          spin();
        });

        draw();
        this._cleanup = () => cancelAnimationFrame(animFrame);
      },
      handleAction(playerId, action) {
        if (action.type === 'wheel') scores[playerId] = action.value;
      },
      getResults() { return scores; },
      cleanup() { if (this._cleanup) this._cleanup(); },
    };
  },
};
