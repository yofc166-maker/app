import { useGameStore, SCREENS } from '../store/gameStore';
import { sfx } from '../sound/audioEngine';
import { THEMES, THEME_IDS } from '../themes/themeConfig';
import LanguageBadge from '../components/LanguageBadge';

const TAGLINES_NP = [
  'को हो इम्पोस्टर? 👀',
  'साथीलाई पत्ता लगाउ! 🕵️',
  'झुट बोल्नेलाई समात! 🎯',
  'खेल शुरू गर, मज्जा लिऊ! 🎉',
];

export default function HomeScreen() {
  const { goTo, language, theme, setTheme } = useGameStore();
  const tagline = TAGLINES_NP[Math.floor(Date.now() / 10000) % TAGLINES_NP.length];

  return (
    <div className="pattern-bg min-h-screen flex flex-col items-center justify-between px-6 py-10">

      {/* Top bar: language + theme picker */}
      <div className="w-full flex items-center justify-between">
        {/* Theme chips */}
        <div className="flex gap-2">
          {THEME_IDS.map(id => {
            const t = THEMES[id];
            const active = theme === id;
            return (
              <button
                key={id}
                onClick={() => { sfx.tap(); setTheme(id); }}
                title={language === 'np' ? t.nameNp : t.nameEn}
                className="w-9 h-9 rounded-full text-lg flex items-center justify-center transition-all"
                style={{
                  background: active ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.07)',
                  border: active ? '2px solid rgba(255,255,255,0.6)' : '2px solid rgba(255,255,255,0.12)',
                  transform: active ? 'scale(1.1)' : 'scale(1)',
                }}
              >
                {t.emoji}
              </button>
            );
          })}
        </div>
        <LanguageBadge />
      </div>

      {/* Logo area */}
      <div className="flex flex-col items-center gap-6 mt-4">
        {/* Detective icon with theme-aware glow */}
        <div className="relative animate-float">
          <div
            className="w-32 h-32 rounded-full animate-pulse-glow flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, var(--color-primary-from), var(--color-primary-to))' }}
          >
            <span className="text-6xl">🕵️</span>
          </div>
          <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full"
            style={{ background: 'var(--color-accent)' }} />
          <div className="absolute -bottom-1 -left-3 w-4 h-4 rounded-full"
            style={{ background: 'var(--color-secondary-from)' }} />
        </div>

        {/* App name */}
        <div className="text-center">
          <h1 className="font-nepali text-5xl font-bold gradient-text leading-tight">
            को हो इम्पोस्टर?
          </h1>
          <p className="text-white/50 mt-1 text-base font-nepali">
            नेपाली पार्टी खेल
          </p>
        </div>

        {/* Tagline chip */}
        <div className="animate-slide-down px-5 py-2 rounded-full text-sm font-nepali"
          style={{
            background: 'rgba(255,179,0,0.15)',
            border: '1px solid rgba(255,179,0,0.3)',
            color: 'var(--color-accent)',
          }}>
          {tagline}
        </div>
      </div>

      {/* Main CTAs */}
      <div className="w-full flex flex-col gap-4 animate-slide-up">

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-3 mb-2">
          {[
            { label: language === 'np' ? 'श्रेणी' : 'Categories', val: '9+' },
            { label: language === 'np' ? 'शब्द' : 'Words', val: '270+' },
            { label: language === 'np' ? 'मोड' : 'Modes', val: '4' },
          ].map(({ label, val }) => (
            <div key={label} className="gradient-bg-card rounded-2xl p-3 text-center">
              <div className="text-2xl font-bold" style={{ color: 'var(--color-accent)' }}>{val}</div>
              <div className="text-white/50 text-xs mt-1">{label}</div>
            </div>
          ))}
        </div>

        <button className="btn-primary text-xl py-5"
          onClick={() => { sfx.navigate(); goTo(SCREENS.SETUP); }}>
          {language === 'np' ? '🎮  खेल शुरू गर्नुस्' : '🎮  Start Game'}
        </button>

        <button className="btn-saffron py-4 text-base"
          onClick={() => { sfx.navigate(); goTo(SCREENS.ONLINE); }}>
          {language === 'np' ? '🌐  अनलाइन खेल' : '🌐  Play Online'}
        </button>

        <button className="btn-ghost" onClick={() => { sfx.navigate(); goTo(SCREENS.RULES); }}>
          {language === 'np' ? '📖  नियमहरू' : '📖  How to Play'}
        </button>
      </div>

      {/* Footer */}
      <p className="text-white/20 text-xs mt-8 font-nepali text-center">
        नेपाली संस्कृतिमा आधारित खेल 🇳🇵
      </p>
    </div>
  );
}
