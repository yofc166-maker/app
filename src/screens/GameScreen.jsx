import { useState, useEffect, useRef } from 'react';
import { useGameStore, GAME_MODES } from '../store/gameStore';
import { CATEGORY_MAP } from '../data/wordPacks';
import { sfx } from '../sound/audioEngine';

const CIRCUMFERENCE = 2 * Math.PI * 45; // radius=45

export default function GameScreen() {
  const {
    roles, wordEntry, mode, language,
    timerEnabled, timerSeconds,
    currentRound, goToVoting,
  } = useGameStore();

  const np = language === 'np';
  const catInfo = wordEntry ? CATEGORY_MAP[wordEntry.categoryId] : null;

  const [timeLeft, setTimeLeft] = useState(timerSeconds);
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState('discuss'); // 'discuss' | 'done'
  const intervalRef = useRef(null);

  const imposterCount = roles.filter(p => p.isImposter).length;
  const totalPlayers = roles.length;

  useEffect(() => {
    return () => clearInterval(intervalRef.current);
  }, []);

  const startTimer = () => {
    if (running) return;
    setRunning(true);
    intervalRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(intervalRef.current);
          setRunning(false);
          setPhase('done');
          sfx.imposter();
          return 0;
        }
        if (prev <= 10) sfx.tick();
        return prev - 1;
      });
    }, 1000);
  };

  const resetTimer = () => {
    clearInterval(intervalRef.current);
    setRunning(false);
    setTimeLeft(timerSeconds);
    setPhase('discuss');
  };

  const strokeOffset = CIRCUMFERENCE * (1 - timeLeft / timerSeconds);
  const timerColor = timeLeft > timerSeconds * 0.5
    ? '#2E7D32'
    : timeLeft > timerSeconds * 0.25
    ? '#FFB300'
    : '#DC143C';

  const modeLabels = {
    [GAME_MODES.CLASSIC]: np ? 'क्लासिक' : 'Classic',
    [GAME_MODES.MULTI]:   np ? 'बहु इम्पोस्टर' : 'Multi',
    [GAME_MODES.QUIZ]:    np ? 'क्विज' : 'Quiz',
  };

  return (
    <div className="pattern-bg min-h-screen flex flex-col px-5 py-8">

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-white/40 text-xs font-nepali">
              {np ? `राउन्ड ${currentRound}` : `Round ${currentRound}`}
            </span>
            <span className="text-white/20">·</span>
            <span className="text-xs px-2 py-0.5 rounded-full font-nepali"
              style={{ background: 'rgba(220,20,60,0.2)', color: '#FF6700' }}>
              {modeLabels[mode]}
            </span>
          </div>
          <h2 className="text-white text-xl font-bold font-nepali">
            {np ? 'छलफल गर्नुस्!' : 'Discuss!'}
          </h2>
        </div>
        <div className="text-right">
          <p className="text-white/40 text-xs font-nepali">{np ? 'खेलाडी' : 'Players'}</p>
          <p className="text-white font-bold">{totalPlayers}</p>
        </div>
      </div>

      {/* Category hint */}
      <div className="gradient-bg-card rounded-2xl p-4 mb-4 flex items-center gap-3">
        <span className="text-3xl">{catInfo?.emoji || '🎯'}</span>
        <div>
          <p className="text-white/40 text-xs font-nepali">{np ? 'श्रेणी' : 'Category'}</p>
          <p className="text-white font-semibold font-nepali">
            {np ? catInfo?.nameNp : catInfo?.nameEn}
          </p>
        </div>
        <div className="ml-auto text-right">
          <p className="text-white/40 text-xs font-nepali">{np ? 'इम्पोस्टर' : 'Imposters'}</p>
          <p className="font-bold" style={{ color: '#DC143C' }}>{imposterCount}</p>
        </div>
      </div>

      {/* Players list */}
      <div className="gradient-bg-card rounded-2xl p-4 mb-4">
        <p className="text-white/40 text-xs mb-3 font-nepali">
          {np ? 'सबै खेलाडी — सबैले संकेत दिनुस्' : 'All players give clues'}
        </p>
        <div className="grid grid-cols-2 gap-2">
          {roles.map(p => (
            <div key={p.id}
              className="flex items-center gap-2 px-3 py-2 rounded-xl"
              style={{ background: 'rgba(255,255,255,0.05)' }}>
              <span className="text-xl">{p.avatar}</span>
              <span className="text-white font-medium text-sm truncate font-nepali">{p.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Timer */}
      {timerEnabled && (
        <div className="flex flex-col items-center gap-4 mb-6">
          <div className="relative w-36 h-36">
            <svg width="144" height="144" viewBox="0 0 100 100">
              {/* Background ring */}
              <circle cx="50" cy="50" r="45"
                fill="none"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="8"
              />
              {/* Progress ring */}
              <circle cx="50" cy="50" r="45"
                fill="none"
                stroke={timerColor}
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={CIRCUMFERENCE}
                strokeDashoffset={strokeOffset}
                className="timer-ring"
                style={{ transition: 'stroke-dashoffset 1s linear, stroke 0.5s ease' }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-bold text-white">{timeLeft}</span>
              <span className="text-white/40 text-xs font-nepali">{np ? 'सेकेन्ड' : 'sec'}</span>
            </div>
          </div>

          <div className="flex gap-3">
            {!running && phase === 'discuss' && (
              <button className="btn-saffron py-3 px-6" style={{ width: 'auto' }} onClick={startTimer}>
                {np ? '▶  शुरू गर्नुस्' : '▶  Start Timer'}
              </button>
            )}
            {running && (
              <button className="btn-ghost py-3 px-6" onClick={resetTimer}>
                {np ? '↺  रिसेट' : '↺  Reset'}
              </button>
            )}
            {phase === 'done' && (
              <div className="text-center animate-bounce-in">
                <p className="font-bold text-xl font-nepali" style={{ color: '#FFB300' }}>
                  {np ? '⏰  समय सकियो!' : '⏰  Time\'s Up!'}
                </p>
                <button className="btn-ghost py-2 px-4 text-sm mt-2" onClick={resetTimer}>
                  {np ? 'फेरि खेल्नुस्' : 'Play Again'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Game tips */}
      <div className="flex-1 flex flex-col gap-2 mb-6">
        <p className="text-white/30 text-xs font-nepali text-center mb-2">
          {np ? '💡 सुझाव' : '💡 Tips'}
        </p>
        {(np ? [
          'प्रत्येकले एक संकेत दिनुस् — धेरै नदिनुस्!',
          'इम्पोस्टरले शब्द अनुमान गर्न सक्छ।',
          'धेरै सटीक संकेत दिए इम्पोस्टर पनि बच्न सक्छ!',
        ] : [
          'Each player gives ONE clue — keep it brief!',
          'The imposter tries to guess the word from clues.',
          'Too obvious clues help the imposter blend in!',
        ]).map((tip, i) => (
          <div key={i}
            className="px-4 py-2 rounded-xl text-sm text-white/50 font-nepali"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
            {tip}
          </div>
        ))}
      </div>

      {/* Vote button */}
      <button className="btn-primary py-5 text-lg" onClick={goToVoting}>
        {np ? '🗳️  मतदान गर्नुस्' : '🗳️  Go to Voting'}
      </button>
    </div>
  );
}
