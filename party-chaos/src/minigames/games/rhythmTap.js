// Minigame 14: Rhythm Tap — Tap circles on beat
export const RhythmTap = {
  id: 'rhythm-tap',
  name: 'Rhythm Tap',
  emoji: '🎵',
  description: 'Tap when circles hit the target line!',
  duration: 20000,
  create() {
    let scores = {};
    let animFrame = null;
    let hits = 0;

    return {
      init(el, ctx) {
        scores = {};
        hits = 0;
        Object.keys(ctx.players).forEach(id => scores[id] = 0);

        const canvas = document.createElement('canvas');
        canvas.className = 'mg-canvas';
        el.appendChild(canvas);
        const c = canvas.getContext('2d');

        canvas.width = el.clientWidth;
        canvas.height = el.clientHeight;

        const targetY = canvas.height * 0.8;
        const notes = [];
        let score = 0;
        let combo = 0;
        const bpm = 120;
        const beatInterval = 60000 / bpm;
        let lastBeat = Date.now();
        let noteId = 0;

        // Score display
        const scoreDiv = document.createElement('div');
        scoreDiv.style.cssText = 'position:absolute; top:1rem; right:1rem; font-family:var(--font-display); font-weight:900; font-size:1.5rem; color:var(--primary-light); z-index:2;';
        scoreDiv.id = 'rt-score';
        scoreDiv.textContent = '0';
        el.appendChild(scoreDiv);

        const comboDiv = document.createElement('div');
        comboDiv.style.cssText = 'position:absolute; top:1rem; left:1rem; font-family:var(--font-display); font-weight:700; font-size:1rem; color:var(--gold); z-index:2;';
        comboDiv.id = 'rt-combo';
        el.appendChild(comboDiv);

        // Spawn notes on beat
        const spawnInterval = setInterval(() => {
          const lane = Math.floor(Math.random() * 4);
          const laneWidth = canvas.width / 4;
          notes.push({
            id: noteId++,
            x: lane * laneWidth + laneWidth / 2,
            y: -20,
            speed: 3,
            hit: false,
            missed: false,
          });
        }, beatInterval);

        // Tap handler
        canvas.addEventListener('click', (e) => {
          const rect = canvas.getBoundingClientRect();
          const clickX = ((e.clientX - rect.left) / rect.width) * canvas.width;
          const clickY = ((e.clientY - rect.top) / rect.height) * canvas.height;

          // Find closest note near target line
          let closest = null;
          let closestDist = Infinity;
          for (const note of notes) {
            if (note.hit || note.missed) continue;
            const dist = Math.abs(note.y - targetY);
            const xDist = Math.abs(note.x - clickX);
            if (dist < 50 && xDist < 60 && dist < closestDist) {
              closest = note;
              closestDist = dist;
            }
          }

          if (closest) {
            closest.hit = true;
            combo++;
            const accuracy = Math.max(0, 50 - closestDist);
            score += Math.round(accuracy * (1 + combo * 0.1));
            scoreDiv.textContent = score;
            comboDiv.textContent = combo > 1 ? `${combo}x combo! 🔥` : '';
            hits++;
          } else {
            combo = 0;
            comboDiv.textContent = '';
          }

          scores[ctx.myId] = score;
          ctx.sendAction({ type: 'rhythm', score });
        });

        const loop = () => {
          c.clearRect(0, 0, canvas.width, canvas.height);

          // Draw lanes
          const laneWidth = canvas.width / 4;
          for (let i = 0; i < 4; i++) {
            c.fillStyle = i % 2 === 0 ? 'rgba(124,58,237,0.05)' : 'rgba(124,58,237,0.1)';
            c.fillRect(i * laneWidth, 0, laneWidth, canvas.height);
          }

          // Draw target line
          c.strokeStyle = 'rgba(124,58,237,0.6)';
          c.lineWidth = 3;
          c.setLineDash([10, 5]);
          c.beginPath();
          c.moveTo(0, targetY);
          c.lineTo(canvas.width, targetY);
          c.stroke();
          c.setLineDash([]);

          // Draw & update notes
          for (const note of notes) {
            if (note.hit) continue;
            note.y += note.speed;

            if (note.y > targetY + 40 && !note.missed) {
              note.missed = true;
              combo = 0;
              comboDiv.textContent = '';
            }

            if (note.y > canvas.height + 30) continue;

            // Draw note
            const glow = Math.abs(note.y - targetY) < 30;
            c.beginPath();
            c.arc(note.x, note.y, glow ? 22 : 18, 0, Math.PI * 2);
            c.fillStyle = note.missed ? 'rgba(244,63,94,0.4)' : (glow ? '#a78bfa' : '#7c3aed');
            c.fill();
            if (glow) {
              c.shadowBlur = 15;
              c.shadowColor = '#7c3aed';
              c.fill();
              c.shadowBlur = 0;
            }
          }

          // Clean up old notes
          while (notes.length > 0 && notes[0].y > canvas.height + 50) notes.shift();

          animFrame = requestAnimationFrame(loop);
        };
        loop();

        this._cleanup = () => {
          cancelAnimationFrame(animFrame);
          clearInterval(spawnInterval);
        };
      },
      handleAction(playerId, action) {
        if (action.type === 'rhythm') scores[playerId] = action.score;
      },
      getResults() { return scores; },
      cleanup() { if (this._cleanup) this._cleanup(); },
    };
  },
};
