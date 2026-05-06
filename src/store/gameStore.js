import { create } from 'zustand';
import { getRandomWordFromMultiple } from '../data/wordPacks';

// ─── GAME MODES ───────────────────────────────────────────────────────────────
export const GAME_MODES = {
  CLASSIC: 'classic',       // one imposter
  MULTI:   'multi',         // multiple imposters
  QUIZ:    'quiz',          // imposter gets a related but different word
  VOICE:   'voice',         // players speak their clues aloud
};

// ─── SCREENS ─────────────────────────────────────────────────────────────────
export const SCREENS = {
  HOME:        'home',
  SETUP:       'setup',
  ROLE_REVEAL: 'role_reveal',
  GAME:        'game',
  VOICE_GAME:  'voice_game',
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

function assignRoles(players, mode, wordEntry) {
  const imposterCount = pickImposters(players.length, mode);
  const indices = [...Array(players.length).keys()];

  // Fisher-Yates shuffle
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }

  const imposterIndices = new Set(indices.slice(0, imposterCount));

  return players.map((name, i) => ({
    id: i,
    name,
    isImposter: imposterIndices.has(i),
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
  revealIndex: 0,
  showingRole: false,

  // Settings
  language: 'np',
  timerEnabled: true,
  timerSeconds: 60,
  mode: GAME_MODES.CLASSIC,
  selectedCategories: ['khaana', 'thau', 'manchhe'],
  customWords: [],

  // Theme
  theme: 'default',

  // Players
  players: [],
  playerCount: 4,

  // Round
  wordEntry: null,
  roles: [],
  currentRound: 1,
  votes: {},
  votingDone: false,

  // Results
  eliminatedPlayer: null,
  gameOver: false,
  impostersWon: false,

  // Voice Mode state
  voiceTurnIndex: 0,
  voiceTranscripts: [],
  voiceTurnDuration: 15,

  // ── Navigation ─────────────────────────────────────────────────────────────
  goTo: (screen) => set({ screen }),

  // ── Settings setters ───────────────────────────────────────────────────────
  setLanguage: (lang) => set({ language: lang }),
  setMode: (mode) => set({ mode }),
  setTimerEnabled: (v) => set({ timerEnabled: v }),
  setTimerSeconds: (v) => set({ timerSeconds: v }),
  toggleCategory: (id) => set((s) => {
    const has = s.selectedCategories.includes(id);
    if (has && s.selectedCategories.length === 1) return {};
    return {
      selectedCategories: has
        ? s.selectedCategories.filter(c => c !== id)
        : [...s.selectedCategories, id],
    };
  }),
  setCustomWords: (words) => set({ customWords: words }),
  setPlayerCount: (n) => set({ playerCount: n }),
  setPlayers: (players) => set({ players }),

  // ── Theme ──────────────────────────────────────────────────────────────────
  setTheme: (id) => set({ theme: id }),

  // ── Voice Mode setters ─────────────────────────────────────────────────────
  setVoiceTurnDuration: (n) => set({ voiceTurnDuration: n }),

  addVoiceTranscript: (playerId, playerName, transcript) => set((s) => ({
    voiceTranscripts: [
      ...s.voiceTranscripts,
      { playerId, playerName, transcript, timestamp: Date.now() },
    ],
  })),

  advanceVoiceTurn: () => {
    const { voiceTurnIndex, roles } = get();
    const activePlayers = roles.filter(r => !r.eliminated);
    if (voiceTurnIndex + 1 >= activePlayers.length) {
      set({ screen: SCREENS.VOTING });
    } else {
      set({ voiceTurnIndex: voiceTurnIndex + 1 });
    }
  },

  // ── Start Game ─────────────────────────────────────────────────────────────
  startGame: () => {
    const { players, mode, selectedCategories, customWords } = get();
    const wordEntry = getRandomWordFromMultiple(selectedCategories, customWords);
    if (!wordEntry) return;

    const roles = assignRoles(players, mode, wordEntry);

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
      voiceTurnIndex: 0,
      voiceTranscripts: [],
      screen: SCREENS.ROLE_REVEAL,
    });
  },

  // ── Role Reveal flow ───────────────────────────────────────────────────────
  flipCard: () => set({ showingRole: true }),

  nextReveal: () => {
    const { revealIndex, roles, mode } = get();
    if (revealIndex + 1 >= roles.length) {
      const nextScreen = mode === GAME_MODES.VOICE ? SCREENS.VOICE_GAME : SCREENS.GAME;
      set({ screen: nextScreen, showingRole: false });
    } else {
      set({ revealIndex: revealIndex + 1, showingRole: false });
    }
  },

  // ── Voting ─────────────────────────────────────────────────────────────────
  goToVoting: () => set({ screen: SCREENS.VOTING }),

  castVote: (voterId, targetId) => {
    set((s) => ({ votes: { ...s.votes, [voterId]: targetId } }));
  },

  submitVotes: () => {
    const { votes, roles } = get();

    const tally = {};
    roles.forEach(p => { tally[p.id] = 0; });
    Object.values(votes).forEach(targetId => {
      if (tally[targetId] !== undefined) tally[targetId]++;
    });

    const maxVotes = Math.max(...Object.values(tally));
    const topTargets = Object.entries(tally)
      .filter(([, v]) => v === maxVotes)
      .map(([id]) => Number(id));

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
      const remainingImposters = imposters.filter(p => p.id !== eliminatedId);
      gameOver = remainingImposters.length === 0;
      impostersWon = false;
    } else {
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

    const activePlayers = players.filter((_, i) => {
      const role = roles[i];
      return role && !role.eliminated;
    });

    const newRoles = assignRoles(activePlayers, mode, wordEntry);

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
      voiceTurnIndex: 0,
      voiceTranscripts: [],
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
    voiceTurnIndex: 0,
    voiceTranscripts: [],
  }),
}));
