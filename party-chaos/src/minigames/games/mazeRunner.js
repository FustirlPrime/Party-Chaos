// Minigame 16: Maze Runner — Navigate maze to exit fastest
export const MazeRunner = {
  id: 'maze-runner',
  name: 'Maze Runner',
  emoji: '🏃',
  description: 'Navigate the maze to the exit!',
  duration: 25000,
  create() {
    let scores = {};
    return {
      init(el, ctx) {
        scores = {};
        Object.keys(ctx.players).forEach(id => scores[id] = 0);
        const startTime = Date.now();

        // Simple maze grid
        const maze = [
          [1,1,1,1,1,1,1,1,1,1],
          [0,0,0,1,0,0,0,0,0,1],
          [1,1,0,1,0,1,1,1,0,1],
          [1,0,0,0,0,0,0,1,0,1],
          [1,0,1,1,1,1,0,1,0,1],
          [1,0,0,0,0,1,0,0,0,1],
          [1,1,1,1,0,1,1,1,0,1],
          [1,0,0,0,0,0,0,0,0,1],
          [1,0,1,1,1,1,1,1,0,0],
          [1,1,1,1,1,1,1,1,1,1],
        ];

        let playerPos = { x: 0, y: 1 }; // Start
        const exitPos = { x: 9, y: 8 }; // End
        let completed = false;

        el.innerHTML = `
          <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; height:100%; gap:0.5rem;">
            <div class="mg-instruction">Use arrow keys or swipe to navigate! 🏃</div>
            <canvas id="maze-canvas" style="border-radius:8px;"></canvas>
            <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:0.3rem; margin-top:0.5rem;">
              <div></div>
              <button class="btn btn-ghost" data-dir="up" style="padding:0.5rem 1rem;">⬆️</button>
              <div></div>
              <button class="btn btn-ghost" data-dir="left" style="padding:0.5rem 1rem;">⬅️</button>
              <button class="btn btn-ghost" data-dir="down" style="padding:0.5rem 1rem;">⬇️</button>
              <button class="btn btn-ghost" data-dir="right" style="padding:0.5rem 1rem;">➡️</button>
            </div>
          </div>
        `;

        const canvas = el.querySelector('#maze-canvas');
        const cellSize = Math.min(el.clientWidth / 12, el.clientHeight / 14, 40);
        canvas.width = maze[0].length * cellSize;
        canvas.height = maze.length * cellSize;
        const c = canvas.getContext('2d');

        function draw() {
          c.clearRect(0, 0, canvas.width, canvas.height);
          for (let y = 0; y < maze.length; y++) {
            for (let x = 0; x < maze[y].length; x++) {
              if (maze[y][x] === 1) {
                c.fillStyle = '#334155';
                c.fillRect(x * cellSize, y * cellSize, cellSize, cellSize);
              } else {
                c.fillStyle = '#0f172a';
                c.fillRect(x * cellSize, y * cellSize, cellSize, cellSize);
              }
            }
          }
          // Exit
          c.fillStyle = '#22c55e';
          c.fillRect(exitPos.x * cellSize, exitPos.y * cellSize, cellSize, cellSize);
          c.font = `${cellSize * 0.6}px serif`;
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText('🚪', exitPos.x * cellSize + cellSize/2, exitPos.y * cellSize + cellSize/2);

          // Player
          c.font = `${cellSize * 0.7}px serif`;
          c.fillText('😀', playerPos.x * cellSize + cellSize/2, playerPos.y * cellSize + cellSize/2);
        }

        function move(dx, dy) {
          if (completed) return;
          const nx = playerPos.x + dx;
          const ny = playerPos.y + dy;
          if (ny >= 0 && ny < maze.length && nx >= 0 && nx < maze[0].length && maze[ny][nx] === 0) {
            playerPos.x = nx;
            playerPos.y = ny;
            draw();
            if (nx === exitPos.x && ny === exitPos.y) {
              completed = true;
              const elapsed = Date.now() - startTime;
              scores[ctx.myId] = Math.max(0, 25000 - elapsed);
              ctx.sendAction({ type: 'maze', time: elapsed });
            }
          }
        }

        // Keyboard
        const keyHandler = (e) => {
          if (e.key === 'ArrowUp') move(0, -1);
          else if (e.key === 'ArrowDown') move(0, 1);
          else if (e.key === 'ArrowLeft') move(-1, 0);
          else if (e.key === 'ArrowRight') move(1, 0);
        };
        document.addEventListener('keydown', keyHandler);

        // Button controls
        el.querySelectorAll('[data-dir]').forEach(btn => {
          btn.addEventListener('click', () => {
            const dir = btn.dataset.dir;
            if (dir === 'up') move(0, -1);
            else if (dir === 'down') move(0, 1);
            else if (dir === 'left') move(-1, 0);
            else if (dir === 'right') move(1, 0);
          });
        });

        draw();
        this._cleanup = () => document.removeEventListener('keydown', keyHandler);
      },
      handleAction(playerId, action) {
        if (action.type === 'maze') scores[playerId] = Math.max(0, 25000 - action.time);
      },
      getResults() { return scores; },
      cleanup() { if (this._cleanup) this._cleanup(); },
    };
  },
};
