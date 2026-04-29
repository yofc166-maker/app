import { create } from 'zustand';
import { getRandomWordFromMultiple } from '../data/wordPacks';

// ─── GAME MODES ───────────────────────────────────────────────────────────────
export const GAME_MODES = {
  CLASSIC: 'classic',       // one imposter
  MULTI:   'multi',         // multiple imposters
  QUIZ:    'quiz',          // imposter gets a related but different word
};

// ─── SCREENS ─────────────────────────────────────────────────────────────────
export const SCREENS = {
  HOME:        'home',
  SETUP:       'setup',
  ROLE_REVEAL: 'role_reveal',
  GAME:        'game',
  VOTING:      'voting',
  RESULTS:     'results',
  ONLINE:      'online',
  RULES:       'rules',
};

// ─── UTILS ───────────────────────────────────────────────────────────────────
function pickImposters(playerCount, mode) {
  if (mode === GAME_MODES.MULTI) {
    return Math.max(1, Math.floor(playerCount / 4));
  }
  return 1;
}

function assignRoles(players, mode, wordEntry, customWords) {
  const imposterCount = pickImposters(players.length, mode);
  const indices = [...Array(players.length).keys()];

  // Shuffle
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }

  const imposterIndices = new Set(indices.slice(0, imposterCount));

  return players.map((name, i) => ({
    id: i,
    name,
    isImposter: imposterIndices.has(i),
    // Quiz mode: imposter gets quizWord if available
    assignedWord: imposterIndices.has(i)
      ? (mode === GAME_MODES.QUIZ && wordEntry.quizWord ? wordEntry.quizWord : null)
      : wordEntry.word,
    vote: null,
    eliminated: false,
    avatar: AVATARS[i % AVATARS.length],
    color: PLAYER_COLORS[i % PLAYER_COLORS.length],
  }));
}

export const AVATARS = ['🦁', '🐯', '🐻', '🦊', '🐺', '🦅', '🐘', '🦋', '🐉', '🦄'];
export const PLAYER_COLORS = [
  '#DC143C', '#FF6700', '#FFB300', '#2E7D32',
  '#1565C0', '#7B1FA2', '#00796B', '#C62828',
  '#4527A0', '#00838F',
];

// ─── STORE ───────────────────────────────────────────────────────────────────
export const useGameStore = create((set, get) => ({
  // Navigation
  screen: SCREENS.HOME,
  revealIndex: 0,          // which player is currently seeing their role
  showingRole: false,      // card is flipped showing role

  // Settings
  language: 'np',         // 'np' | 'en'
  timerEnabled: true,
  timerSeconds: 60,
  mode: GAME_MODES.CLASSIC,
  selectedCategories: ['khaana', 'thau', 'manchhe'],
  customWords: [],

  // Players
  players: [],             // raw name strings from setup
  playerCount: 4,

  // Round
  wordEntry: null,         // { word, hint, quizWord, categoryId }
  roles: [],               // assigned role objects
  currentRound: 1,
  votes: {},               // { voterId: targetId }
  votingDone: false,

  // Results
  eliminatedPlayer: null,
  gameOver: false,
  impostersWon: false,

  // ── Navigation ─────────────────────────────────────────────────────────────
  goTo: (screen) => set({ screen }),

  // ── Settings setters ───────────────────────────────────────────────────────
  setLanguage: (lang) => set({ language: lang }),
  setMode: (mode) => set({ mode }),
  setTimerEnabled: (v) => set({ timerEnabled: v }),
  setTimerSeconds: (v) => set({ timerSeconds: v }),
  toggleCategory: (id) => set((s) => {
    const has = s.selectedCategories.includes(id);
    if (has && s.selectedCategories.length === 1) return {};  // keep at least one
    return {
      selectedCategories: has
        ? s.selectedCategories.filter(c => c !== id)
        : [...s.selectedCategories, id],
    };
  }),
  setCustomWords: (words) => set({ customWords: words }),
  setPlayerCount: (n) => set({ playerCount: n }),
  setPlayers: (players) => set({ players }),

  // ── Start Game ─────────────────────────────────────────────────────────────
  startGame: () => {
    const { players, mode, selectedCategories, customWords } = get();
    const wordEntry = getRandomWordFromMultiple(selectedCategories, customWords);
    if (!wordEntry) return;

    const roles = assignRoles(players, mode, wordEntry, customWords);

    set({
      wordEntry,
      roles,
      revealIndex: 0,
      showingRole: false,
      votes: {},
      votingDone: false,
      eliminatedPlayer: null,
      gameOver: false,
      impostersWon: false,
      currentRound: 1,
      screen: SCREENS.ROLE_REVEAL,
    });
  },

  // ── Role Reveal flow ───────────────────────────────────────────────────────
  flipCard: () => set({ showingRole: true }),

  nextReveal: () => {
    const { revealIndex, roles } = get();
    if (revealIndex + 1 >= roles.length) {
      set({ screen: SCREENS.GAME, showingRole: false });
    } else {
      set({ revealIndex: revealIndex + 1, showingRole: false });
    }
  },

  // ── Voting ─────────────────────────────────────────────────────────────────
  goToVoting: () => set({ screen: SCREENS.VOTING }),

  castVote: (voterId, targetId) => {
    set((s) => {
      const votes = { ...s.votes, [voterId]: targetId };
      return { votes };
    });
  },

  submitVotes: () => {
    const { votes, roles } = get();

    // Tally votes against each player
    const tally = {};
    roles.forEach(p => { tally[p.id] = 0; });
    Object.values(votes).forEach(targetId => {
      if (tally[targetId] !== undefined) tally[targetId]++;
    });

    // Find player with most votes
    const maxVotes = Math.max(...Object.values(tally));
    const topTargets = Object.entries(tally)
      .filter(([, v]) => v === maxVotes)
      .map(([id]) => Number(id));

    // Tie = no elimination
    if (topTargets.length > 1) {
      set({ eliminatedPlayer: null, screen: SCREENS.RESULTS, votingDone: true });
      return;
    }

    const eliminatedId = topTargets[0];
    const eliminated = roles.find(p => p.id === eliminatedId);
    const imposters = roles.filter(p => p.isImposter);

    let gameOver = false;
    let impostersWon = false;

    if (eliminated.isImposter) {
      // Removed an imposter — check if all gone
      const remainingImposters = imposters.filter(p => p.id !== eliminatedId);
      gameOver = remainingImposters.length === 0;
      impostersWon = false;
    } else {
      // Innocent eliminated — imposters win if they now equal/outnumber innocents
      const innocents = roles.filter(p => !p.isImposter && p.id !== eliminatedId);
      gameOver = imposters.length >= innocents.length;
      impostersWon = gameOver;
    }

    set({
      eliminatedPlayer: eliminated,
      gameOver,
      impostersWon,
      votingDone: true,
      screen: SCREENS.RESULTS,
      roles: roles.map(p => ({ ...p, eliminated: p.id === eliminatedId })),
    });
  },

  // ── Next Round / Restart ───────────────────────────────────────────────────
  nextRound: () => {
    const { players, mode, selectedCategories, customWords, currentRound, roles } = get();
    const wordEntry = getRandomWordFromMultiple(selectedCategories, customWords);
    if (!wordEntry) return;

    // Keep non-eliminated players
    const activePlayers = players.filter((_, i) => {
      const role = roles[i];
      return role && !role.eliminated;
    });

    const newRoles = assignRoles(activePlayers, mode, wordEntry, customWords);

    set({
      wordEntry,
      roles: newRoles,
      revealIndex: 0,
      showingRole: false,
      votes: {},
      votingDone: false,
      eliminatedPlayer: null,
      gameOver: false,
      impostersWon: false,
      currentRound: currentRound + 1,
      screen: SCREENS.ROLE_REVEAL,
    });
  },

  restartGame: () => set({
    screen: SCREENS.HOME,
    wordEntry: null,
    roles: [],
    votes: {},
    eliminatedPlayer: null,
    gameOver: false,
    impostersWon: false,
    currentRound: 1,
    players: [],
    revealIndex: 0,
    showingRole: false,
  }),
}));
