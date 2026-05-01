import { useState } from 'react';
import { useGameStore, GAME_MODES, SCREENS } from '../store/gameStore';
import { CATEGORIES } from '../data/wordPacks';
import { sfx } from '../sound/audioEngine';
import LanguageBadge from '../components/LanguageBadge';

const MODE_INFO = {
  [GAME_MODES.CLASSIC]: {
    label: 'क्लासिक',
    labelEn: 'Classic',
    desc: 'एउटा इम्पोस्टर',
    descEn: 'One imposter',
    icon: '🎯',
  },
  [GAME_MODES.MULTI]: {
    label: 'बहु इम्पोस्टर',
    labelEn: 'Multi Imposter',
    desc: 'धेरै इम्पोस्टर',
    descEn: 'Multiple imposters',
    icon: '👥',
  },
  [GAME_MODES.QUIZ]: {
    label: 'क्विज मोड',
    labelEn: 'Quiz Mode',
    desc: 'इम्पोस्टरलाई मिल्दो शब्द',
    descEn: 'Imposter gets related word',
    icon: '🧠',
  },
  [GAME_MODES.VOICE]: {
    label: 'भ्वाइस मोड',
    labelEn: 'Voice Mode',
    desc: 'आवाजले सुराग दिनुस्',
    descEn: 'Speak your clues aloud',
    icon: '🎤',
  },
};

export default function SetupScreen() {
  const {
    language, playerCount, setPlayerCount,
    players, setPlayers,
    mode, setMode,
    selectedCategories, toggleCategory,
    timerEnabled, setTimerEnabled, timerSeconds, setTimerSeconds,
    customWords, setCustomWords,
    voiceTurnDuration, setVoiceTurnDuration,
    goTo, startGame,
  } = useGameStore();

  const np = language === 'np';

  const [names, setNames] = useState(() => {
    const base = [...players];
    while (base.length < playerCount) base.push('');
    return base.slice(0, playerCount);
  });

  const [customInput, setCustomInput] = useState('');
  const [tab, setTab] = useState('players'); // 'players' | 'mode' | 'categories'

  const updateCount = (n) => {
    const clamped = Math.min(10, Math.max(3, n));
    setPlayerCount(clamped);
    setNames(prev => {
      const next = [...prev];
      while (next.length < clamped) next.push('');
      return next.slice(0, clamped);
    });
  };

  const handleName = (i, val) => {
    setNames(prev => { const next = [...prev]; next[i] = val; return next; });
  };

  const addCustomWord = () => {
    const w = customInput.trim();
    if (!w || customWords.includes(w)) return;
    setCustomWords([...customWords, w]);
    setCustomInput('');
  };

  const removeCustomWord = (w) => setCustomWords(customWords.filter(x => x !== w));

  const canStart = names.every(n => n.trim().length > 0) && selectedCategories.length > 0;

  const handleStart = () => {
    sfx.navigate();
    setPlayers(names.map(n => n.trim()));
    startGame();
  };

  const TABS = [
    { id: 'players',    label: np ? 'खेलाडी' : 'Players',  icon: '👤' },
    { id: 'mode',       label: np ? 'मोड' : 'Mode',         icon: '🎮' },
    { id: 'categories', label: np ? 'श्रेणी' : 'Category',  icon: '📚' },
  ];

  return (
    <div className="pattern-bg min-h-screen flex flex-col">

      {/* Header */}
      <div className="flex items-center gap-3 px-5 pt-8 pb-4">
        <button className="btn-ghost px-3 py-2 text-lg" onClick={() => { sfx.navigate(); goTo(SCREENS.HOME); }}>←</button>
        <div>
          <h2 className="text-white font-bold text-xl font-nepali">
            {np ? 'खेल सेटअप' : 'Game Setup'}
          </h2>
          <p className="text-white/40 text-sm">{np ? 'सबै भर्नुस्' : 'Fill in all fields'}</p>
        </div>
        <div className="ml-auto"><LanguageBadge /></div>
      </div>

      {/* Tab bar */}
      <div className="flex gap-2 px-5 mb-4">
        {TABS.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className="flex-1 py-2 px-2 rounded-xl text-xs font-semibold transition-all"
            style={{
              background: tab === t.id
                ? 'linear-gradient(135deg, var(--color-primary-from), var(--color-secondary-from))'
                : 'rgba(255,255,255,0.07)',
              color: tab === t.id ? 'white' : 'rgba(255,255,255,0.5)',
              border: tab === t.id ? 'none' : '1px solid rgba(255,255,255,0.1)',
            }}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-y-auto scrollbar-hide px-5 pb-36">

        {/* ── PLAYERS TAB ── */}
        {tab === 'players' && (
          <div className="flex flex-col gap-4 animate-fade-in">
            <div className="gradient-bg-card rounded-2xl p-4">
              <p className="text-white/70 text-sm mb-3 font-nepali">
                {np ? 'खेलाडी संख्या' : 'Number of Players'}
              </p>
              <div className="flex items-center justify-between">
                <button className="btn-ghost px-4 py-2 text-xl"
                  onClick={() => updateCount(playerCount - 1)} disabled={playerCount <= 3}>−</button>
                <span className="text-4xl font-bold text-white">{playerCount}</span>
                <button className="btn-ghost px-4 py-2 text-xl"
                  onClick={() => updateCount(playerCount + 1)} disabled={playerCount >= 10}>+</button>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              {names.map((name, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-lg flex-shrink-0"
                    style={{ background: 'rgba(220,20,60,0.2)', border: '1px solid rgba(220,20,60,0.4)' }}>
                    {i + 1}
                  </div>
                  <input
                    type="text"
                    value={name}
                    onChange={e => handleName(i, e.target.value)}
                    placeholder={np ? `खेलाडी ${i + 1} को नाम` : `Player ${i + 1} name`}
                    maxLength={20}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── MODE TAB ── */}
        {tab === 'mode' && (
          <div className="flex flex-col gap-3 animate-fade-in">
            {Object.entries(MODE_INFO).map(([modeKey, info]) => (
              <button
                key={modeKey}
                onClick={() => setMode(modeKey)}
                className="gradient-bg-card rounded-2xl p-4 text-left transition-all"
                style={{
                  border: mode === modeKey
                    ? '2px solid var(--color-primary-from)'
                    : '1px solid rgba(255,255,255,0.1)',
                  boxShadow: mode === modeKey ? '0 0 20px var(--glow-primary)' : 'none',
                }}
              >
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{info.icon}</span>
                  <div className="flex-1">
                    <div className="text-white font-bold text-lg font-nepali">
                      {np ? info.label : info.labelEn}
                    </div>
                    <div className="text-white/50 text-sm font-nepali">
                      {np ? info.desc : info.descEn}
                    </div>
                  </div>
                  {mode === modeKey && (
                    <div className="w-6 h-6 rounded-full flex items-center justify-center"
                      style={{ background: 'var(--color-primary-from)' }}>
                      <span className="text-white text-xs">✓</span>
                    </div>
                  )}
                </div>
              </button>
            ))}

            {/* Voice mode duration picker — shown only when VOICE selected */}
            {mode === GAME_MODES.VOICE && (
              <div className="gradient-bg-card rounded-2xl p-4 animate-fade-in">
                <p className="text-white font-semibold font-nepali mb-3">
                  🎤 {np ? 'प्रति खेलाडी समय' : 'Time per player'}
                </p>
                <div className="flex gap-3">
                  {[10, 15, 20, 30].map(s => (
                    <button
                      key={s}
                      onClick={() => setVoiceTurnDuration(s)}
                      className="flex-1 py-2 rounded-xl text-sm font-semibold"
                      style={{
                        background: voiceTurnDuration === s
                          ? 'linear-gradient(135deg, var(--color-primary-from), var(--color-secondary-from))'
                          : 'rgba(255,255,255,0.07)',
                        color: 'white',
                        border: voiceTurnDuration === s ? 'none' : '1px solid rgba(255,255,255,0.15)',
                      }}
                    >
                      {s}s
                    </button>
                  ))}
                </div>
                <p className="text-white/30 text-xs mt-2 font-nepali">
                  {np
                    ? 'माइक्रोफोन अनुमति आवश्यक — Chrome ब्राउजर सिफारिस'
                    : 'Mic permission required — Chrome browser recommended'}
                </p>
              </div>
            )}

            {/* Timer toggle (hidden in voice mode — timing is per-player) */}
            {mode !== GAME_MODES.VOICE && (
              <div className="gradient-bg-card rounded-2xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="text-white font-semibold font-nepali">
                      {np ? '⏱️  टाइमर' : '⏱️  Timer'}
                    </p>
                    <p className="text-white/40 text-xs font-nepali">
                      {np ? 'प्रत्येक चक्करको समय' : 'Time per discussion round'}
                    </p>
                  </div>
                  <div
                    className={`toggle-switch ${timerEnabled ? 'on' : ''}`}
                    onClick={() => setTimerEnabled(!timerEnabled)}
                  />
                </div>
                {timerEnabled && (
                  <div className="flex items-center gap-3">
                    {[30, 60, 90, 120].map(s => (
                      <button
                        key={s}
                        onClick={() => setTimerSeconds(s)}
                        className="flex-1 py-2 rounded-xl text-sm font-semibold transition-all"
                        style={{
                          background: timerSeconds === s
                            ? 'linear-gradient(135deg, var(--color-primary-from), var(--color-secondary-from))'
                            : 'rgba(255,255,255,0.07)',
                          color: 'white',
                          border: timerSeconds === s ? 'none' : '1px solid rgba(255,255,255,0.15)',
                        }}
                      >
                        {s}s
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ── CATEGORIES TAB ── */}
        {tab === 'categories' && (
          <div className="flex flex-col gap-4 animate-fade-in">
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.filter(c => !c.isCustom).map(cat => (
                <button
                  key={cat.id}
                  onClick={() => toggleCategory(cat.id)}
                  className={`category-chip ${selectedCategories.includes(cat.id) ? 'selected' : 'unselected'}`}
                >
                  {cat.emoji} {np ? cat.nameNp : cat.nameEn}
                </button>
              ))}
            </div>

            <p className="text-white/30 text-xs font-nepali">
              {np
                ? `चुनिएको: ${selectedCategories.length} श्रेणी · ${selectedCategories.filter(id => id !== 'custom').reduce((a, id) => {
                    const cat = CATEGORIES.find(c => c.id === id);
                    return a + (cat?.words?.length || 0);
                  }, 0) + customWords.length} शब्द`
                : `Selected: ${selectedCategories.length} categories`
              }
            </p>

            {/* Custom words */}
            <div className="gradient-bg-card rounded-2xl p-4">
              <p className="text-white font-semibold font-nepali mb-3">
                ✏️ {np ? 'आफ्नै शब्द थप्नुस्' : 'Add Custom Words'}
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={customInput}
                  onChange={e => setCustomInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && addCustomWord()}
                  placeholder={np ? 'शब्द लेख्नुस्...' : 'Type a word...'}
                  className="flex-1"
                />
                <button
                  onClick={addCustomWord}
                  className="px-4 py-2 rounded-xl font-bold text-white"
                  style={{ background: 'linear-gradient(135deg, var(--color-primary-from), var(--color-secondary-from))', minWidth: 60 }}
                >+</button>
              </div>
              {customWords.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {customWords.map(w => (
                    <span
                      key={w}
                      className="px-3 py-1 rounded-full text-sm flex items-center gap-2"
                      style={{ background: 'rgba(220,20,60,0.2)', border: '1px solid rgba(220,20,60,0.4)', color: 'white' }}
                    >
                      {w}
                      <button onClick={() => removeCustomWord(w)} className="text-white/50 hover:text-white">×</button>
                    </span>
                  ))}
                </div>
              )}
              {customWords.length > 0 && (
                <button
                  className="mt-2 text-xs text-white/30"
                  onClick={() => { if (!selectedCategories.includes('custom')) toggleCategory('custom'); }}
                >
                  {selectedCategories.includes('custom')
                    ? (np ? '✅ कस्टम शब्द सक्रिय' : '✅ Custom words active')
                    : (np ? '⚠️ श्रेणीमा थप्न क्लिक गर्नुस्' : '⚠️ Enable custom category above')
                  }
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Sticky start button */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] px-5 pb-8 pt-4"
        style={{ background: 'linear-gradient(to top, var(--bg-base) 60%, transparent)' }}>
        <button
          className="btn-primary text-lg py-5"
          onClick={handleStart}
          disabled={!canStart}
        >
          {mode === GAME_MODES.VOICE
            ? (np ? '🎤  भ्वाइस खेल शुरू गर्नुस्' : '🎤  Start Voice Game')
            : (np ? '🎮  खेल शुरू गर्नुस्' : '🎮  Start Game')
          }
        </button>
        {!canStart && (
          <p className="text-center text-white/30 text-xs mt-2 font-nepali">
            {np ? 'सबै खेलाडीको नाम भर्नुस्' : 'Fill in all player names first'}
          </p>
        )}
      </div>
    </div>
  );
}
