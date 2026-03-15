// Main Application - Party Chaos
import { Network } from './network/peer.js';
import { createHomeScreen } from './screens/home.js';
import { createLobbyScreen } from './screens/lobby.js';
import { createGameScreen } from './screens/game.js';
import { createResultsScreen } from './screens/results.js';
import { createParticles } from './utils/helpers.js';

// ===== GLOBAL GAME STATE =====
export const state = {
  network: new Network(),
  currentScreen: null,
  myUsername: '',
  myAvatar: '🤡',
  myId: '',
  isHost: false,
  // { peerId: { username, avatar, wins } }
  players: {},
  // Game state
  currentRound: 0,
  totalRounds: 10,
  currentGameIndex: 0,
  selectedGames: [],
  gameInProgress: false,
};

// ===== SCREEN MANAGEMENT =====
const container = () => document.getElementById('screen-container');

export function navigateTo(screenName, data = {}) {
  const cont = container();
  const current = cont.firstElementChild;

  if (current) {
    current.classList.add('exiting');
    setTimeout(() => {
      cont.innerHTML = '';
      renderScreen(screenName, data);
    }, 300);
  } else {
    renderScreen(screenName, data);
  }
}

function renderScreen(screenName, data) {
  const cont = container();
  let screenEl;

  switch (screenName) {
    case 'home':
      screenEl = createHomeScreen();
      break;
    case 'lobby':
      screenEl = createLobbyScreen(data);
      break;
    case 'game':
      screenEl = createGameScreen(data);
      break;
    case 'results':
      screenEl = createResultsScreen(data);
      break;
    default:
      screenEl = createHomeScreen();
  }

  state.currentScreen = screenName;
  cont.appendChild(screenEl);
}

// ===== INIT =====
function init() {
  createParticles();

  // Check URL for room code
  const params = new URLSearchParams(window.location.search);
  const roomCode = params.get('room');

  if (roomCode) {
    // Auto-fill join room
    navigateTo('home', { joinCode: roomCode });
  } else {
    navigateTo('home');
  }
}

// Start the app
document.addEventListener('DOMContentLoaded', init);
