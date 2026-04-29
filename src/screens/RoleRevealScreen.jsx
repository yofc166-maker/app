import { useState } from 'react';
import { useGameStore, GAME_MODES } from '../store/gameStore';
import { CATEGORY_MAP } from '../data/wordPacks';
import { sfx } from '../sound/audioEngine';

export default function RoleRevealScreen() {
  const {
    roles, revealIndex, showingRole,
    flipCard, nextReveal,
    wordEntry, mode, language,
  } = useGameStore();

  const np = language === 'np';
  const player = roles[revealIndex];
  const total = roles.length;
  const catInfo = wordEntry ? CATEGORY_MAP[wordEntry.categoryId] : null;

  const [coverTapped, setCoverTapped] = useState(false);

  const handleCoverTap = () => {
    if (!coverTapped) {
      setCoverTapped(true);
      flipCard();
      if (player.isImposter) sfx.imposter();
      else sfx.reveal();
    }
  };

  const handleNext = () => {
    sfx.tap();
    setCoverTapped(false);
    nextReveal();
  };

  if (!player) return null;

  return (
    <div className="pattern-bg min-h-screen flex flex-col items-center px-6 py-10">

      {/* Progress dots */}
      <div className="flex gap-2 mb-8">
        {roles.map((_, i) => (
          <div
            key={i}
            className="h-2 rounded-full transition-all duration-300"
            style={{
              width: i === revealIndex ? 24 : 8,
              background: i < revealIndex
                ? '#2E7D32'
                : i === revealIndex
                ? 'linear-gradient(135deg,#DC143C,#FF6700)'
                : 'rgba(255,255,255,0.15)',
            }}
          />
        ))}
      </div>

      <p className="text-white/50 text-sm mb-2 font-nepali">
        {np ? `खेलाडी ${revealIndex + 1} / ${total}` : `Player ${revealIndex + 1} of ${total}`}
      </p>

      {/* Player name */}
      <div className="mb-6 text-center animate-slide-down">
        <div className="text-5xl mb-3">{player.avatar}</div>
        <h2 className="text-white text-3xl font-bold font-nepali">{player.name}</h2>
        <p className="text-white/40 text-sm mt-1 font-nepali">
          {np ? 'तपाईंको पालो — एक्लै हेर्नुस्!' : 'Your turn — look alone!'}
        </p>
      </div>

      {/* Flip card */}
      <div className="w-full max-w-sm flex-1 flex flex-col items-center justify-center">
        {!showingRole ? (
          /* Cover */
          <button
            onClick={handleCoverTap}
            className="w-full aspect-[3/4] max-h-80 rounded-3xl flex flex-col items-center justify-center gap-4 transition-all active:scale-95"
            style={{
              background: 'linear-gradient(135deg, #DC143C 0%, #8B0000 50%, #3d0000 100%)',
              boxShadow: '0 20px 60px rgba(220,20,60,0.5)',
              border: '2px solid rgba(255,179,0,0.3)',
            }}
          >
            <span className="text-7xl">🔒</span>
            <p className="text-white font-bold text-lg font-nepali">
              {np ? 'थिचेर हेर्नुस्' : 'Tap to reveal'}
            </p>
            <p className="text-white/50 text-sm font-nepali">
              {np ? 'अरूलाई नदेखाउनुस्!' : 'Don\'t show others!'}
            </p>
          </button>
        ) : (
          /* Revealed card */
          <div
            className="w-full aspect-[3/4] max-h-80 rounded-3xl flex flex-col items-center justify-center gap-4 animate-bounce-in"
            style={player.isImposter ? {
              background: 'linear-gradient(135deg, #1a0008, #2d0015)',
              boxShadow: '0 20px 60px rgba(220,20,60,0.6)',
              border: '2px solid rgba(220,20,60,0.6)',
            } : {
              background: 'linear-gradient(135deg, #0a1a0a, #0d2d0d)',
              boxShadow: '0 20px 60px rgba(46,125,50,0.5)',
              border: '2px solid rgba(46,125,50,0.5)',
            }}
          >
            <div className="text-7xl">{player.isImposter ? '😈' : '🕵️'}</div>

            <div className="text-center px-4">
              {player.isImposter ? (
                <>
                  <p className="text-white/60 text-sm mb-1 font-nepali">
                    {np ? 'तपाईं हुनुहुन्छ...' : 'You are the...'}
                  </p>
                  <p className="text-4xl font-bold gradient-text font-nepali">
                    {np ? 'इम्पोस्टर!' : 'IMPOSTER!'}
                  </p>
                  {mode === GAME_MODES.QUIZ && player.assignedWord ? (
                    <div className="mt-4 px-4 py-2 rounded-2xl"
                      style={{ background: 'rgba(220,20,60,0.2)', border: '1px solid rgba(220,20,60,0.4)' }}>
                      <p className="text-white/60 text-xs font-nepali">
                        {np ? 'तपाईंको शब्द (मिल्दो)' : 'Your word (related)'}
                      </p>
                      <p className="text-white font-bold text-2xl font-nepali mt-1">
                        {player.assignedWord}
                      </p>
                    </div>
                  ) : (
                    <p className="text-white/50 text-sm mt-3 font-nepali">
                      {np ? 'शब्द थाहा छैन — झुक्याउनुस्!' : 'No word — be deceptive!'}
                    </p>
                  )}
                </>
              ) : (
                <>
                  <p className="text-white/60 text-sm mb-1 font-nepali">
                    {np ? 'यो खेलको शब्द हो' : 'The secret word is'}
                  </p>
                  <p className="text-4xl font-bold text-white font-nepali leading-tight">
                    {player.assignedWord}
                  </p>
                  {catInfo && (
                    <div className="mt-3 flex items-center justify-center gap-2">
                      <span className="text-lg">{catInfo.emoji}</span>
                      <span className="text-white/40 text-sm">
                        {np ? catInfo.nameNp : catInfo.nameEn}
                      </span>
                    </div>
                  )}
                  <p className="text-white/30 text-xs mt-4 font-nepali px-2">
                    {np
                      ? 'इम्पोस्टरलाई नचिनाई संकेत दिनुस्'
                      : 'Give clues without exposing the imposter'
                    }
                  </p>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Next button (only after reveal) */}
      {showingRole && (
        <div className="w-full mt-8 animate-slide-up">
          <button className="btn-primary py-5" onClick={handleNext}>
            {revealIndex + 1 < total
              ? (np ? `➡️  अर्को खेलाडी (${revealIndex + 2})` : `➡️  Next Player (${revealIndex + 2})`)
              : (np ? '🎮  खेल शुरू!' : '🎮  Start Game!')
            }
          </button>
          <p className="text-center text-white/30 text-xs mt-2 font-nepali">
            {np ? 'फोन पास गर्नुस् →' : 'Pass the phone →'}
          </p>
        </div>
      )}
    </div>
  );
}
