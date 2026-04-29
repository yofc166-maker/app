import { useGameStore } from '../store/gameStore';
import { sfx } from '../sound/audioEngine';

export default function LanguageBadge({ className = '' }) {
  const { language, setLanguage } = useGameStore();
  return (
    <button
      className={`px-3 py-1.5 rounded-full text-sm font-semibold transition-all ${className}`}
      style={{
        background: 'rgba(255,255,255,0.08)',
        border: '1px solid rgba(255,255,255,0.15)',
        color: 'rgba(255,255,255,0.7)',
      }}
      onClick={() => { sfx.tap(); setLanguage(language === 'np' ? 'en' : 'np'); }}
    >
      {language === 'np' ? '🇬🇧 EN' : '🇳🇵 नेपाली'}
    </button>
  );
}
