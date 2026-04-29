import { useEffect, useRef } from 'react';
import { useGameStore } from '../store/gameStore';
import { sfx } from '../sound/audioEngine';

function Confetti() {
  const COLORS = ['#DC143C', '#FFB300', '#FF6700', '#2E7D32', '#1565C0', '#fff'];
  const pieces = Array.from({ length: 60 }, (_, i) => ({
    id: i,
    color: COLORS[i % COLORS.length],
    left: Math.random() * 100,
    size: 6 + Math.random() * 8,
    delay: Math.random() * 2,
    duration: 2.5 + Math.random() * 2,
    shape: i % 3 === 0 ? 'circle' : i % 3 === 1 ? 'square' : 'rect',
  }));

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {pieces.map(p => (
        <div
          key={p.id}
          className="confetti-piece"
          style={{
            left: `${p.left}%`,
            top: '-20px',
            width: p.shape === 'rect' ? p.size * 2 : p.size,
            height: p.size,
            background: p.color,
            borderRadius: p.shape === 'circle' ? '50%' : '2px',
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
          }}
        />
      ))}
    </div>
  );
}

export default function ResultsScreen() {
  const {
    roles, eliminatedPlayer, gameOver, impostersWon,
    wordEntry, votes, language,
    nextRound, restartGame,
  } = useGameStore();

  const np = language === 'np';
  const imposters = roles.filter(p => p.isImposter);
  const innocents = roles.filter(p => !p.isImposter);
  const showConfetti = gameOver && !impostersWon;

  useEffect(() => {
    if (gameOver) {
      if (impostersWon) sfx.lose();
      else sfx.win();
    }
  }, [gameOver, impostersWon]);

  // Tally votes for display
  const tally = {};
  roles.forEach(p => { tally[p.id] = 0; });
  Object.values(votes).forEach(id => { if (tally[id] !== undefined) tally[id]++; });

  return (
    <div className="pattern-bg min-h-screen flex flex-col px-5 py-8 overflow-y-auto">
      {showConfetti && <Confetti />}

      {/* Result banner */}
      <div className="text-center mb-8 animate-bounce-in">
        {gameOver ? (
          impostersWon ? (
            <>
              <div className="text-8xl mb-3">😈</div>
              <h1 className="text-4xl font-bold gradient-text font-nepali">
                {np ? 'इम्पोस्टर जित्यो!' : 'Imposters Win!'}
              </h1>
              <p className="text-white/50 mt-2 font-nepali">
                {np ? 'निर्दोषहरू हार्यो!' : 'The innocents were fooled!'}
              </p>
            </>
          ) : (
            <>
              <div className="text-8xl mb-3">🏆</div>
              <h1 className="text-4xl font-bold font-nepali" style={{ color: '#FFB300' }}>
                {np ? 'निर्दोष जित्यो!' : 'Innocents Win!'}
              </h1>
              <p className="text-white/50 mt-2 font-nepali">
                {np ? 'इम्पोस्टर पक्राउ भयो!' : 'The imposter was caught!'}
              </p>
            </>
          )
        ) : eliminatedPlayer ? (
          <>
            <div className="text-7xl mb-3">
              {eliminatedPlayer.isImposter ? '🎯' : '😬'}
            </div>
            <h1 className="text-3xl font-bold text-white font-nepali">
              {eliminatedPlayer.name}
              {np ? ' बाहिर!' : ' eliminated!'}
            </h1>
            <p className="mt-2 font-nepali" style={{ color: eliminatedPlayer.isImposter ? '#2E7D32' : '#DC143C' }}>
              {eliminatedPlayer.isImposter
                ? (np ? '✅ सही! इम्पोस्टर थियो!' : '✅ Correct! Was the imposter!')
                : (np ? '❌ गलत! निर्दोष थियो!' : '❌ Wrong! They were innocent!')}
            </p>
          </>
        ) : (
          <>
            <div className="text-7xl mb-3">🤝</div>
            <h1 className="text-3xl font-bold text-white font-nepali">
              {np ? 'टाई! कोही बाहिर छैन' : 'Tie! No one eliminated'}
            </h1>
          </>
        )}
      </div>

      {/* Secret word reveal */}
      <div className="gradient-bg-card rounded-2xl p-5 mb-4 animate-slide-up">
        <p className="text-white/40 text-xs mb-2 font-nepali">
          {np ? '🔓 गोप्य शब्द थियो' : '🔓 The secret word was'}
        </p>
        <p className="text-3xl font-bold text-white font-nepali">{wordEntry?.word}</p>
        <p className="text-white/40 text-sm mt-1">{wordEntry?.hint}</p>
      </div>

      {/* Imposters reveal */}
      <div className="gradient-bg-card rounded-2xl p-4 mb-4 animate-slide-up">
        <p className="text-white/40 text-xs mb-3 font-nepali">
          {np ? '😈 इम्पोस्टरहरू' : '😈 The imposters were'}
        </p>
        <div className="flex flex-wrap gap-2">
          {imposters.map(p => (
            <div key={p.id} className="flex items-center gap-2 px-3 py-2 rounded-xl"
              style={{ background: 'rgba(220,20,60,0.2)', border: '1px solid rgba(220,20,60,0.4)' }}>
              <span className="text-xl">{p.avatar}</span>
              <span className="text-white font-semibold font-nepali">{p.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Vote tally */}
      <div className="gradient-bg-card rounded-2xl p-4 mb-6 animate-slide-up">
        <p className="text-white/40 text-xs mb-3 font-nepali">
          {np ? '🗳️ मत सारांश' : '🗳️ Vote tally'}
        </p>
        <div className="flex flex-col gap-2">
          {[...roles]
            .sort((a, b) => (tally[b.id] || 0) - (tally[a.id] || 0))
            .map(p => {
              const count = tally[p.id] || 0;
              const pct = roles.length > 0 ? (count / (roles.length - 1)) * 100 : 0;
              return (
                <div key={p.id} className="flex items-center gap-3">
                  <span className="text-lg w-8 text-center">{p.avatar}</span>
                  <div className="flex-1">
                    <div className="flex justify-between mb-1">
                      <span className="text-white text-sm font-nepali">{p.name}</span>
                      <span className="text-white/50 text-xs">
                        {count} {np ? 'मत' : 'vote' + (count !== 1 ? 's' : '')}
                        {p.isImposter && <span className="ml-1 text-red-400">(😈)</span>}
                      </span>
                    </div>
                    <div className="h-2 rounded-full" style={{ background: 'rgba(255,255,255,0.08)' }}>
                      <div
                        className="h-2 rounded-full transition-all duration-700"
                        style={{
                          width: `${pct}%`,
                          background: eliminatedPlayer?.id === p.id
                            ? '#DC143C'
                            : 'linear-gradient(90deg,#FF6700,#FFB300)',
                        }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex flex-col gap-3">
        {!gameOver && (
          <button className="btn-saffron py-5" onClick={nextRound}>
            {np ? '🔄  अर्को राउन्ड' : '🔄  Next Round'}
          </button>
        )}
        <button className="btn-primary py-5" onClick={restartGame}>
          {np ? '🏠  मुख्य पृष्ठ' : '🏠  Back to Home'}
        </button>
      </div>
    </div>
  );
}
