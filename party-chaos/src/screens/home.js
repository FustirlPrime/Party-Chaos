// Home Screen — Username, Avatar, Create/Join Room
import { state, navigateTo } from '../main.js';
import { AVATARS } from '../utils/avatars.js';
import { createElement, showToast } from '../utils/helpers.js';

export function createHomeScreen(data = {}) {
  const joinCode = data.joinCode || '';

  const screen = createElement('div', { className: 'screen' });
  screen.innerHTML = `
    <div class="text-center" style="margin-bottom: 2rem;">
      <div style="font-size: 4rem; margin-bottom: 0.5rem;">🎉</div>
      <h1 class="title">Party Chaos</h1>
      <p class="subtitle">30 hilarious minigames · 2-8 players · zero downloads</p>
    </div>
    <div class="glass-card" style="max-width: 520px; margin: 0 auto;">
      <div class="input-group">
        <label for="username-input">Choose your name</label>
        <input type="text" id="username-input" class="input" placeholder="Enter a username..." maxlength="16" value="${state.myUsername}" />
      </div>
      <div class="input-group">
        <label>Pick your avatar</label>
        <div class="avatar-grid" id="avatar-grid"></div>
      </div>
      <div class="btn-group" style="margin-top: 1.5rem;">
        <button class="btn btn-primary btn-lg btn-block" id="btn-create">🎮 Create Room</button>
        <button class="btn btn-secondary btn-lg btn-block" id="btn-join">🔗 Join Room</button>
      </div>
      <div id="join-section" class="hidden" style="margin-top: 1rem;">
        <div class="input-group">
          <label for="room-code-input">Room Code</label>
          <input type="text" id="room-code-input" class="input" placeholder="Enter 6-letter code..." maxlength="6" value="${joinCode}" style="text-transform: uppercase; letter-spacing: 0.2em; text-align: center; font-size: 1.3rem;" />
        </div>
        <button class="btn btn-success btn-block" id="btn-connect">⚡ Connect</button>
      </div>
    </div>
  `;

  // Setup after DOM insert
  requestAnimationFrame(() => {
    const grid = screen.querySelector('#avatar-grid');
    const usernameInput = screen.querySelector('#username-input');
    const btnCreate = screen.querySelector('#btn-create');
    const btnJoin = screen.querySelector('#btn-join');
    const joinSection = screen.querySelector('#join-section');
    const roomCodeInput = screen.querySelector('#room-code-input');
    const btnConnect = screen.querySelector('#btn-connect');

    // Populate avatars
    AVATARS.forEach((emoji, i) => {
      const opt = createElement('div', {
        className: `avatar-option${state.myAvatar === emoji ? ' selected' : ''}`,
        textContent: emoji,
        onClick: () => {
          grid.querySelectorAll('.avatar-option').forEach(o => o.classList.remove('selected'));
          opt.classList.add('selected');
          state.myAvatar = emoji;
        }
      });
      grid.appendChild(opt);
    });

    // If no avatar selected, select first
    if (!state.myAvatar) {
      state.myAvatar = AVATARS[0];
      grid.firstElementChild?.classList.add('selected');
    }

    // Create Room
    btnCreate.addEventListener('click', async () => {
      const username = usernameInput.value.trim();
      if (!username) {
        showToast('⚠️ Please enter a username!');
        usernameInput.focus();
        return;
      }
      state.myUsername = username;
      btnCreate.disabled = true;
      btnCreate.textContent = '⏳ Creating...';

      try {
        const code = await state.network.createRoom();
        state.isHost = true;
        state.myId = state.network.playerId;
        state.roomCode = code;

        // Add self to players
        state.players[state.myId] = {
          username: state.myUsername,
          avatar: state.myAvatar,
          wins: 0,
        };

        setupHostListeners();
        navigateTo('lobby');
      } catch (err) {
        console.error('Create room error:', err);
        showToast('❌ Failed to create room. Try again!');
        btnCreate.disabled = false;
        btnCreate.textContent = '🎮 Create Room';
      }
    });

    // Toggle join section
    btnJoin.addEventListener('click', () => {
      joinSection.classList.toggle('hidden');
      if (!joinSection.classList.contains('hidden')) {
        roomCodeInput.focus();
      }
    });

    // If we have a join code from URL, auto-show join section
    if (joinCode) {
      joinSection.classList.remove('hidden');
    }

    // Connect to room
    btnConnect.addEventListener('click', async () => {
      const username = usernameInput.value.trim();
      const code = roomCodeInput.value.trim().toUpperCase();

      if (!username) {
        showToast('⚠️ Please enter a username!');
        usernameInput.focus();
        return;
      }
      if (!code || code.length < 4) {
        showToast('⚠️ Please enter a valid room code!');
        roomCodeInput.focus();
        return;
      }

      state.myUsername = username;
      btnConnect.disabled = true;
      btnConnect.textContent = '⏳ Connecting...';

      try {
        await state.network.joinRoom(code);
        state.isHost = false;
        state.myId = state.network.playerId;
        state.roomCode = code;

        // Send join info to host
        state.network.sendToHost({
          type: 'PLAYER_JOIN',
          username: state.myUsername,
          avatar: state.myAvatar,
        });

        setupClientListeners();
        navigateTo('lobby');
      } catch (err) {
        console.error('Join room error:', err);
        showToast('❌ Could not connect. Check the room code!');
        btnConnect.disabled = false;
        btnConnect.textContent = '⚡ Connect';
      }
    });

    // Enter key on room code
    roomCodeInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') btnConnect.click();
    });

    usernameInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        if (joinSection.classList.contains('hidden')) {
          btnCreate.click();
        }
      }
    });
  });

  return screen;
}

function setupHostListeners() {
  const net = state.network;

  net.onPlayerJoin = (peerId) => {
    // Wait for their PLAYER_JOIN message with username
  };

  net.onPlayerLeave = (peerId) => {
    delete state.players[peerId];
    // Broadcast updated player list
    net.broadcast({
      type: 'PLAYER_LIST',
      players: state.players,
    });
    // Trigger UI update
    window.dispatchEvent(new CustomEvent('playersUpdated'));
  };

  net.onMessage = (peerId, data) => {
    switch (data.type) {
      case 'PLAYER_JOIN': {
        if (Object.keys(state.players).length >= 8) {
          net.sendTo(peerId, { type: 'ROOM_FULL' });
          return;
        }
        state.players[peerId] = {
          username: data.username,
          avatar: data.avatar,
          wins: 0,
        };
        // Send full player list to everyone
        net.broadcast({
          type: 'PLAYER_LIST',
          players: state.players,
        });
        // Also update self
        window.dispatchEvent(new CustomEvent('playersUpdated'));
        break;
      }
      case 'GAME_ACTION': {
        // Forward game actions to the game screen handler
        window.dispatchEvent(new CustomEvent('gameAction', {
          detail: { peerId, action: data.action }
        }));
        break;
      }
    }
  };
}

function setupClientListeners() {
  const net = state.network;

  net.onMessage = (peerId, data) => {
    switch (data.type) {
      case 'PLAYER_LIST': {
        state.players = data.players;
        window.dispatchEvent(new CustomEvent('playersUpdated'));
        break;
      }
      case 'ROOM_FULL': {
        showToast('❌ Room is full!');
        break;
      }
      case 'GAME_START': {
        state.selectedGames = data.games;
        state.currentGameIndex = 0;
        navigateTo('game');
        break;
      }
      case 'MINIGAME_START': {
        window.dispatchEvent(new CustomEvent('minigameStart', { detail: data }));
        break;
      }
      case 'MINIGAME_END': {
        window.dispatchEvent(new CustomEvent('minigameEnd', { detail: data }));
        break;
      }
      case 'GAME_ACTION_BROADCAST': {
        window.dispatchEvent(new CustomEvent('gameActionBroadcast', { detail: data }));
        break;
      }
      case 'ROUND_OVER': {
        navigateTo('results', data.results);
        break;
      }
      case 'SYNC_STATE': {
        // Sync general state from host
        if (data.players) state.players = data.players;
        if (data.currentGameIndex !== undefined) state.currentGameIndex = data.currentGameIndex;
        window.dispatchEvent(new CustomEvent('stateSync', { detail: data }));
        break;
      }
    }
  };

  net.onPlayerLeave = () => {
    showToast('⚠️ Lost connection to host!');
  };
}
