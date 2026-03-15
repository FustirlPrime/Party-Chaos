// Minigame Registry — All 30 games
import { shuffle } from '../utils/helpers.js';

// Import all games
import { ButtonMash } from './games/buttonMash.js';
import { QuickDraw } from './games/quickDraw.js';
import { WhackAMole } from './games/whackAMole.js';
import { FallingCatch } from './games/fallingCatch.js';
import { SpeedClick } from './games/speedClick.js';
import { SimonSays } from './games/simonSays.js';
import { CardMatch } from './games/cardMatch.js';
import { NumberRecall } from './games/numberRecall.js';
import { SpotTheChange } from './games/spotTheChange.js';
import { SpeedTyper } from './games/speedTyper.js';
import { WordScramble } from './games/wordScramble.js';
import { EmojiDecode } from './games/emojiDecode.js';
import { StopTheClock } from './games/stopTheClock.js';
import { RhythmTap } from './games/rhythmTap.js';
import { PerfectLanding } from './games/perfectLanding.js';
import { MazeRunner } from './games/mazeRunner.js';
import { ColorSort } from './games/colorSort.js';
import { PatternMatch } from './games/patternMatch.js';
import { DiceDuel } from './games/diceDuel.js';
import { WheelSpin } from './games/wheelSpin.js';
import { LuckyNumber } from './games/luckyNumber.js';
import { CoinFlip } from './games/coinFlip.js';
import { AimTrainer } from './games/aimTrainer.js';
import { BalanceBall } from './games/balanceBall.js';
import { SnakeSprint } from './games/snakeSprint.js';
import { PongRally } from './games/pongRally.js';
import { RockPaperScissors } from './games/rockPaperScissors.js';
import { HotPotato } from './games/hotPotato.js';
import { ChickenCross } from './games/chickenCross.js';
import { TriviaBlitz } from './games/triviaBlitz.js';

const ALL_GAMES = [
  ButtonMash, QuickDraw, WhackAMole, FallingCatch, SpeedClick,
  SimonSays, CardMatch, NumberRecall, SpotTheChange,
  SpeedTyper, WordScramble, EmojiDecode,
  StopTheClock, RhythmTap, PerfectLanding,
  MazeRunner, ColorSort, PatternMatch,
  DiceDuel, WheelSpin, LuckyNumber, CoinFlip,
  AimTrainer, BalanceBall, SnakeSprint, PongRally,
  RockPaperScissors, HotPotato, ChickenCross, TriviaBlitz,
];

const GAME_MAP = {};
ALL_GAMES.forEach(g => { GAME_MAP[g.id] = g; });

export function getRandomGames(count = 10) {
  const shuffled = shuffle(ALL_GAMES);
  return shuffled.slice(0, Math.min(count, shuffled.length));
}

export function getGameById(id) {
  return GAME_MAP[id] || null;
}

export function getAllGames() {
  return ALL_GAMES;
}
