import { useState, useEffect, useRef, useCallback } from 'react';
import { useGameStore, SCREENS } from '../store/gameStore';
import { sfx } from '../sound/audioEngine';

// ─── Speech API helpers ────────────────────────────────────────────────────────
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

function speakText(text, lang) {
  if (!window.speechSynthesis) return Promise.resolve();
  return new Promise((resolve) => {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang === 'np' ? 'ne-NP' : 'en-US';
    utter.rate = 0.85;
    utter.volume = 1;
    utter.onend = resolve;
    utter.onerror = resolve;
    window.speechSynthesis.speak(utter);
  });
}

// ─── Unsupported browser banner ───────────────────────────────────────────────
function UnsupportedBanner({ np, onBack }) {
  return (
    <div className="pattern-bg min-h-screen flex flex-col items-center justify-center px-6 gap-6">
      <div className="text-6xl">😔</div>
      <div className="text-center">
        <h2 className="text-white font-bold text-xl font-nepali mb-2">
          {np ? 'ब्राउजर सपोर्ट छैन' : 'Browser Not Supported'}
        </h2>
        <p className="text-white/50 text-sm font-nepali leading-relaxed">
          {np
            ? 'भ्वाइस मोडको लागि Chrome वा Edge ब्राउजर प्रयोग गर्नुस् (Android/Desktop)। Safari र Firefox मा काम गर्दैन।'
            : 'Voice Mode requires Chrome or Edge browser (Android/Desktop). Safari and Firefox are not supported.'
          }
        </p>
      </div>
      <button className="btn-primary py-4" onClick={onBack}>
        {np ? '← फर्किनुस्' : '← Go Back'}
      </button>
    </div>
  );
}

// ─── SVG countdown ring ───────────────────────────────────────────────────────
function CountdownRing({ seconds, total, color = 'var(--color-primary-from)' }) {
  const r = 36;
  const circ = 2 * Math.PI * r;
  const progress = seconds / total;
  const offset = circ * (1 - progress);
  return (
    <svg width="88" height="88" className="timer-ring">
      <circle cx="44" cy="44" r={r} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="5" />
      <circle
        cx="44" cy="44" r={r}
        fill="none"
        stroke={color}
        strokeWidth="5"
        strokeDasharray={circ}
        strokeDashoffset={offset}
        strokeLinecap="round"
        style={{ transition: 'stroke-dashoffset 1s linear' }}
      />
      <text x="44" y="50" textAnchor="middle" fill="white" fontSize="18" fontWeight="700">
        {seconds}
      </text>
    </svg>
  );
}

// ─── Main VoiceGameScreen ─────────────────────────────────────────────────────
export default function VoiceGameScreen() {
  const {
    language, roles, voiceTurnIndex, voiceTurnDuration,
    addVoiceTranscript, advanceVoiceTurn, voiceTranscripts,
    goTo,
  } = useGameStore();
  const np = language === 'np';

  // phase: 'cover' → 'intro' → 'listening' → 'result'
  const [phase, setPhase]           = useState('cover');
  const [transcript, setTranscript] = useState('');
  const [finalText, setFinalText]   = useState('');
  const [timeLeft, setTimeLeft]     = useState(voiceTurnDuration);
  const [micError, setMicError]     = useState('');
  const [speaking, setSpeaking]     = useState(false);

  const recRef      = useRef(null);
  const timerRef    = useRef(null);
  const wakeLockRef = useRef(null);

  const activePlayers = roles.filter(r => !r.eliminated);
  const currentRole   = activePlayers[voiceTurnIndex];
  const isLastPlayer  = voiceTurnIndex >= activePlayers.length - 1;

  // ── Wake Lock ────────────────────────────────────────────────────────────────
  const requestWakeLock = async () => {
    try {
      if ('wakeLock' in navigator) {
        wakeLockRef.current = await navigator.wakeLock.request('screen');
      }
    } catch (_) { /* not available, no-op */ }
  };

  const releaseWakeLock = () => {
    if (wakeLockRef.current) {
      wakeLockRef.current.release().catch(() => {});
      wakeLockRef.current = null;
    }
  };

  // ── Cleanup on unmount ───────────────────────────────────────────────────────
  useEffect(() => {
    return () => {
      clearInterval(timerRef.current);
      recRef.current?.abort();
      window.speechSynthesis?.cancel();
      releaseWakeLock();
    };
  }, []);

  // ── Reset for each new turn ──────────────────────────────────────────────────
  useEffect(() => {
    setPhase('cover');
    setTranscript('');
    setFinalText('');
    setTimeLeft(voiceTurnDuration);
    setMicError('');
    clearInterval(timerRef.current);
    recRef.current?.abort();
    window.speechSynthesis?.cancel();
  }, [voiceTurnIndex, voiceTurnDuration]);

  // ── Start TTS + mic after player sees their role ─────────────────────────────
  const startListening = useCallback(async () => {
    setMicError('');
    setTranscript('');
    setFinalText('');

    // TTS: read the word aloud
    if (currentRole) {
      setSpeaking(true);
      sfx.micStart?.();
      const wordToSpeak = currentRole.isImposter
        ? (np ? 'तपाईं इम्पोस्टर हुनुहुन्छ। शब्द थाहा छैन।' : "You are the Imposter. You don't know the word.")
        : (np ? `तपाईंको शब्द हो: ${currentRole.assignedWord}` : `Your word is: ${currentRole.assignedWord}`);
      await speakText(wordToSpeak, language);
      setSpeaking(false);
    }

    await requestWakeLock();

    // Start recognition
    if (!SR) return;
    try {
      const rec = new SR();
      rec.lang = language === 'np' ? 'ne-NP' : 'en-US';
      rec.continuous = true;
      rec.interimResults = true;

      rec.onresult = (e) => {
        let interim = '';
        let final   = '';
        for (const result of e.results) {
          if (result.isFinal) final += result[0].transcript + ' ';
          else interim += result[0].transcript;
        }
        setTranscript(final + interim);
        if (final) setFinalText(prev => prev + final);
      };

      rec.onerror = (e) => {
        if (e.error === 'not-allowed') {
          setMicError(np
            ? 'माइक्रोफोन अनुमति दिनुस्'
            : 'Please allow microphone access');
        } else if (e.error !== 'aborted') {
          setMicError(np ? 'माइक समस्या' : 'Mic error: ' + e.error);
        }
        stopListening(true);
      };

      rec.onend = () => {
        // Auto-restart if still in listening phase and timer running
        if (timerRef.current && recRef.current === rec) {
          try { rec.start(); } catch (_) {}
        }
      };

      recRef.current = rec;
      rec.start();
    } catch (err) {
      setMicError(np ? 'माइक्रोफोन खोल्न सकिएन' : 'Could not access microphone');
    }

    // Countdown
    setTimeLeft(voiceTurnDuration);
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          stopListening(false);
          return 0;
        }
        if (prev <= 5) sfx.tick?.();
        return prev - 1;
      });
    }, 1000);

    setPhase('listening');
  }, [currentRole, language, voiceTurnDuration, np]);

  const stopListening = (fromError = false) => {
    clearInterval(timerRef.current);
    timerRef.current = null;
    recRef.current?.stop();
    recRef.current = null;
    releaseWakeLock();
    sfx.micStop?.();
    if (!fromError) setPhase('result');
  };

  // ── Confirm turn, save transcript, advance ───────────────────────────────────
  const confirmTurn = () => {
    sfx.voiceTurnDone?.();
    const saved = finalText.trim() || transcript.trim() || (np ? '(कुनै सुराग दिइएन)' : '(no clue given)');
    addVoiceTranscript(currentRole.id, currentRole.name, saved);
    advanceVoiceTurn();
  };

  // ── Unsupported guard ────────────────────────────────────────────────────────
  if (!SR) {
    return <UnsupportedBanner np={np} onBack={() => goTo(SCREENS.SETUP)} />;
  }

  if (!currentRole) return null;

  // ── COVER: pass device to next player ────────────────────────────────────────
  if (phase === 'cover') {
    return (
      <div
        className="pattern-bg min-h-screen flex flex-col items-center justify-center px-6 gap-8"
        style={{ cursor: 'pointer' }}
        onClick={() => { sfx.tap(); setPhase('intro'); }}
      >
        <div className="text-center animate-fade-in">
          <div className="text-6xl mb-4 animate-float">{currentRole.avatar}</div>
          <p className="text-white/50 text-sm font-nepali mb-2">
            {np ? 'फोन पास गर्नुस्' : 'Pass the phone to'}
          </p>
          <h2 className="text-white font-bold text-3xl font-nepali">
            {currentRole.name}
          </h2>
          <p className="text-white/30 text-xs mt-1 font-nepali">
            {np
              ? `(${voiceTurnIndex + 1} / ${activePlayers.length})`
              : `(${voiceTurnIndex + 1} of ${activePlayers.length})`}
          </p>
        </div>

        <div className="gradient-bg-card rounded-2xl px-8 py-4 text-center">
          <p className="text-white/60 text-sm font-nepali">
            {np ? 'थिच्नुस् → आफ्नो भूमिका हेर्नुस्' : 'Tap → see your role'}
          </p>
        </div>

        {/* Previous transcripts */}
        {voiceTranscripts.length > 0 && (
          <div className="w-full gradient-bg-card rounded-2xl p-4">
            <p className="text-white/40 text-xs mb-2 font-nepali">
              {np ? 'अघिल्लाका सुराग:' : 'Previous clues:'}
            </p>
            {voiceTranscripts.map((t, i) => (
              <div key={i} className="mb-1">
                <span className="text-white/50 text-xs font-nepali">{t.playerName}: </span>
                <span className="text-white/80 text-xs font-nepali">"{t.transcript}"</span>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // ── INTRO: show role, offer to listen ────────────────────────────────────────
  if (phase === 'intro') {
    const wordDisplay = currentRole.isImposter
      ? (np ? '❓ इम्पोस्टर — शब्द थाहा छैन!' : '❓ Imposter — you don\'t know the word!')
      : currentRole.assignedWord;
    const bgColor = currentRole.isImposter
      ? 'linear-gradient(135deg,#8B0000,#3d0000)'
      : 'linear-gradient(135deg,#1B5E20,#0a3d14)';

    return (
      <div className="pattern-bg min-h-screen flex flex-col items-center justify-center px-6 gap-6">
        <div className="w-full rounded-3xl p-8 text-center animate-bounce-in" style={{ background: bgColor }}>
          <div className="text-5xl mb-4">{currentRole.isImposter ? '🕵️' : '👤'}</div>
          <p className="text-white/60 text-sm font-nepali mb-2">
            {currentRole.isImposter
              ? (np ? 'तपाईं इम्पोस्टर हुनुहुन्छ!' : 'You are the Imposter!')
              : (np ? 'तपाईंको शब्द:' : 'Your word:')}
          </p>
          <div className="text-3xl font-bold text-white font-nepali">{wordDisplay}</div>
        </div>

        <p className="text-white/50 text-sm font-nepali text-center">
          {np
            ? `तपाईंसँग ${voiceTurnDuration} सेकेन्ड छ। बोल्न तयार भएपछि थिच्नुस्।`
            : `You have ${voiceTurnDuration} seconds. Tap when ready to speak.`}
        </p>

        <button
          className="btn-primary py-5 text-lg"
          onClick={startListening}
          disabled={speaking}
        >
          {speaking
            ? (np ? '🔊 सुन्दैछ...' : '🔊 Listening...')
            : (np ? '🎤 बोल्न शुरू गर्नुस्' : '🎤 Start Speaking')
          }
        </button>
      </div>
    );
  }

  // ── LISTENING: mic active, countdown ─────────────────────────────────────────
  if (phase === 'listening') {
    return (
      <div className="pattern-bg min-h-screen flex flex-col items-center justify-center px-6 gap-6">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-mic-pulse">
            <CountdownRing seconds={timeLeft} total={voiceTurnDuration} />
          </div>
          <div className="text-4xl animate-mic-pulse">🎙️</div>
          <p className="text-white font-bold text-lg font-nepali">
            {np ? 'बोल्दैछु...' : 'Listening...'}
          </p>
        </div>

        {/* Live transcript */}
        <div className="w-full gradient-bg-card rounded-2xl p-4 min-h-[80px]">
          <p className="text-white/40 text-xs mb-1 font-nepali">
            {np ? 'तपाईंको सुराग:' : 'Your clue:'}
          </p>
          <p className="text-white text-base font-nepali leading-relaxed">
            {transcript || (np ? '(बोल्दैछु...)' : '(listening...)')}
          </p>
        </div>

        {micError && (
          <p className="text-red-400 text-sm font-nepali text-center">{micError}</p>
        )}

        <button
          className="btn-ghost w-full py-4"
          onClick={() => stopListening(false)}
        >
          {np ? '✅  सकियो' : '✅  Done Speaking'}
        </button>
      </div>
    );
  }

  // ── RESULT: confirm transcript before passing ────────────────────────────────
  return (
    <div className="pattern-bg min-h-screen flex flex-col items-center justify-center px-6 gap-6">
      <div className="text-center animate-fade-in">
        <div className="text-5xl mb-3">✅</div>
        <h2 className="text-white font-bold text-xl font-nepali">
          {np ? 'सुराग रेकर्ड भयो!' : 'Clue recorded!'}
        </h2>
      </div>

      <div className="w-full gradient-bg-card rounded-2xl p-4">
        <p className="text-white/40 text-xs mb-2 font-nepali">
          {np ? 'रेकर्ड भएको सुराग:' : 'Recorded clue:'}
        </p>
        <p className="text-white text-base font-nepali leading-relaxed">
          {finalText.trim() || transcript.trim() || (np ? '(कुनै सुराग दिइएन)' : '(no clue given)')}
        </p>
      </div>

      <button className="btn-primary py-5 text-lg" onClick={confirmTurn}>
        {isLastPlayer
          ? (np ? '🗳️  भोट गर्न जाऊ' : '🗳️  Go to Voting')
          : (np ? `➡️  ${activePlayers[voiceTurnIndex + 1]?.name} को पालो` : `➡️  ${activePlayers[voiceTurnIndex + 1]?.name}'s turn`)
        }
      </button>
    </div>
  );
}
