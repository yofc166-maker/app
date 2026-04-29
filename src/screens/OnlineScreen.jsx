import { useState, useEffect, useCallback } from 'react';
import { useGameStore, SCREENS } from '../store/gameStore';
import { roomManager } from '../multiplayer/roomManager';
import { sfx } from '../sound/audioEngine';

// ─── Shared: show connected peers ────────────────────────────────────────────
function PeerList({ peers, hostName, np }) {
  return (
    <div className="flex flex-col gap-2">
      {/* Host */}
      <div className="flex items-center gap-3 px-4 py-3 rounded-2xl"
        style={{ background: 'rgba(255,179,0,0.12)', border: '1px solid rgba(255,179,0,0.3)' }}>
        <span className="text-2xl">👑</span>
        <span className="text-white font-semibold font-nepali">{hostName}</span>
        <span className="ml-auto text-xs px-2 py-0.5 rounded-full"
          style={{ background: 'rgba(255,179,0,0.2)', color: '#FFB300' }}>
          {np ? 'होस्ट' : 'Host'}
        </span>
      </div>
      {peers.map(p => (
        <div key={p.peerId} className="flex items-center gap-3 px-4 py-3 rounded-2xl"
          style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
          <span className="text-2xl">{p.avatar}</span>
          <span className="text-white font-semibold font-nepali">{p.name}</span>
          <span className="ml-auto w-2 h-2 rounded-full bg-green-400" />
        </div>
      ))}
    </div>
  );
}

// ─── Pulse ring animation ─────────────────────────────────────────────────────
function PulseRing({ color = '#DC143C' }) {
  return (
    <div className="relative w-4 h-4 flex items-center justify-center">
      <div className="absolute w-4 h-4 rounded-full opacity-60 animate-ping"
        style={{ background: color }} />
      <div className="w-2.5 h-2.5 rounded-full" style={{ background: color }} />
    </div>
  );
}

// ─── Host Screen ─────────────────────────────────────────────────────────────
function HostLobby() {
  const { language, players, setPlayers, goTo, startGame, setPlayerCount } = useGameStore();
  const np = language === 'np';

  const [roomCode, setRoomCode] = useState('');
  const [hostName, setHostName] = useState('');
  const [peers, setPeers] = useState([]);
  const [phase, setPhase] = useState('name'); // 'name' | 'lobby'
  const AVATARS = ['🦁','🐯','🐻','🦊','🐺','🦅','🐘','🦋','🐉','🦄'];

  const startRoom = () => {
    if (!hostName.trim()) return;
    sfx.navigate();
    const code = roomManager.createRoom();
    setRoomCode(code);

    roomManager.on('PLAYER_PING', (msg) => {
      // A peer joined — acknowledge with current lobby state
      const peer = { peerId: msg.from, name: '...', avatar: '👤' };
      setPeers(prev => {
        const exists = prev.find(p => p.peerId === msg.from);
        if (exists) return prev;
        sfx.tap();
        return [...prev, peer];
      });
      // Ask for their name
      roomManager.send('REQUEST_NAME', { to: msg.from });
    });

    roomManager.on('PLAYER_NAME', (msg) => {
      setPeers(prev => prev.map(p =>
        p.peerId === msg.from
          ? { ...p, name: msg.name, avatar: AVATARS[prev.findIndex(x => x.peerId === msg.from) % AVATARS.length] }
          : p
      ));
    });

    setPhase('lobby');
  };

  const handleStartGame = () => {
    if (peers.length < 2) return;
    sfx.reveal();
    const allNames = [hostName.trim(), ...peers.map(p => p.name)];
    setPlayers(allNames);
    setPlayerCount(allNames.length);
    // Broadcast start signal
    roomManager.broadcastState({ event: 'GAME_STARTING', players: allNames });
    goTo(SCREENS.SETUP);
  };

  if (phase === 'name') {
    return (
      <div className="flex flex-col gap-6 animate-fade-in">
        <div>
          <p className="text-white/50 text-sm mb-2 font-nepali">
            {np ? 'तपाईंको नाम' : 'Your name (host)'}
          </p>
          <input
            type="text"
            value={hostName}
            onChange={e => setHostName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && startRoom()}
            placeholder={np ? 'नाम लेख्नुस्...' : 'Enter your name...'}
            maxLength={20}
            autoFocus
          />
        </div>
        <button className="btn-primary py-5" onClick={startRoom} disabled={!hostName.trim()}>
          {np ? '🏠  कोठा बनाउनुस्' : '🏠  Create Room'}
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 animate-fade-in">
      {/* Room code display */}
      <div className="rounded-3xl p-6 text-center"
        style={{
          background: 'linear-gradient(135deg,rgba(220,20,60,0.15),rgba(255,103,0,0.1))',
          border: '2px dashed rgba(220,20,60,0.4)',
        }}>
        <p className="text-white/50 text-sm mb-2 font-nepali">
          {np ? 'रूम कोड — साथीलाई पठाउनुस्' : 'Room Code — share with friends'}
        </p>
        <p className="text-5xl font-bold tracking-widest text-white font-mono">{roomCode}</p>
        <div className="flex items-center justify-center gap-2 mt-3">
          <PulseRing color="#2E7D32" />
          <span className="text-green-400 text-sm font-nepali">
            {np ? 'कुर्दैछौं...' : 'Waiting for players...'}
          </span>
        </div>
      </div>

      {/* Players */}
      <div>
        <p className="text-white/40 text-xs mb-3 font-nepali">
          {np ? `जोडिएका खेलाडी (${peers.length + 1}/10)` : `Players joined (${peers.length + 1}/10)`}
        </p>
        <PeerList peers={peers} hostName={hostName} np={np} />
      </div>

      <button
        className="btn-primary py-5"
        onClick={handleStartGame}
        disabled={peers.length < 2}
      >
        {np ? `🎮  खेल शुरू गर्नुस् (${peers.length + 1} जना)` : `🎮  Start Game (${peers.length + 1} players)`}
      </button>
      {peers.length < 2 && (
        <p className="text-center text-white/30 text-xs font-nepali">
          {np ? 'कम्तीमा ३ जना चाहिन्छ' : 'Need at least 3 players total'}
        </p>
      )}
    </div>
  );
}

// ─── Join Screen ─────────────────────────────────────────────────────────────
function JoinLobby() {
  const { language, goTo } = useGameStore();
  const np = language === 'np';

  const [step, setStep] = useState('code'); // 'code' | 'name' | 'waiting'
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [hostState, setHostState] = useState(null);
  const [error, setError] = useState('');

  const submitCode = () => {
    if (code.trim().length !== 6) { setError(np ? 'कोड ६ अक्षरको हुनुपर्छ' : 'Code must be 6 characters'); return; }
    setError('');
    setStep('name');
  };

  const joinRoom = () => {
    if (!name.trim()) return;
    sfx.navigate();
    roomManager.joinRoom(code);

    roomManager.on('REQUEST_NAME', () => {
      roomManager.send('PLAYER_NAME', { name: name.trim() });
    });

    roomManager.on('STATE_SYNC', (msg) => {
      if (msg.state?.event === 'GAME_STARTING') {
        sfx.reveal();
        setHostState(msg.state);
      }
    });

    setStep('waiting');
  };

  if (step === 'code') {
    return (
      <div className="flex flex-col gap-5 animate-fade-in">
        <div>
          <p className="text-white/50 text-sm mb-2 font-nepali">
            {np ? 'रूम कोड प्रविष्ट गर्नुस्' : 'Enter room code'}
          </p>
          <input
            type="text"
            value={code}
            onChange={e => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6))}
            onKeyDown={e => e.key === 'Enter' && submitCode()}
            placeholder="ABC123"
            className="text-center text-2xl tracking-widest font-mono"
            maxLength={6}
            autoFocus
          />
          {error && <p className="text-red-400 text-sm mt-2 font-nepali">{error}</p>}
        </div>
        <button className="btn-primary py-5" onClick={submitCode} disabled={code.length !== 6}>
          {np ? '🔎  जोड्नुस्' : '🔎  Find Room'}
        </button>
      </div>
    );
  }

  if (step === 'name') {
    return (
      <div className="flex flex-col gap-5 animate-fade-in">
        <div>
          <p className="text-white/50 text-sm mb-2 font-nepali">
            {np ? 'तपाईंको नाम' : 'Your name'}
          </p>
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && joinRoom()}
            placeholder={np ? 'नाम लेख्नुस्...' : 'Enter your name...'}
            maxLength={20}
            autoFocus
          />
        </div>
        <button className="btn-primary py-5" onClick={joinRoom} disabled={!name.trim()}>
          {np ? `🚪  कोठामा प्रवेश गर्नुस्` : `🚪  Join Room`}
        </button>
      </div>
    );
  }

  // waiting
  return (
    <div className="flex flex-col items-center gap-8 animate-fade-in py-8">
      <div className="w-24 h-24 rounded-full flex items-center justify-center text-5xl animate-float"
        style={{ background: 'linear-gradient(135deg,#DC143C,#8B0000)', boxShadow: '0 0 40px rgba(220,20,60,0.5)' }}>
        ⏳
      </div>

      <div className="text-center">
        <p className="text-white font-bold text-xl font-nepali">
          {np ? `"${code}" — प्रतीक्षा गर्दैछ...` : `Room "${code}" — waiting...`}
        </p>
        <p className="text-white/40 text-sm mt-2 font-nepali">
          {np ? 'होस्टले खेल शुरू गरेपछि सुरु हुनेछ' : 'Game will start when host begins'}
        </p>
      </div>

      {hostState?.event === 'GAME_STARTING' && (
        <div className="animate-bounce-in text-center">
          <p className="text-3xl mb-3">🎉</p>
          <p className="text-white font-bold text-xl font-nepali gradient-text">
            {np ? 'खेल शुरू भयो!' : 'Game starting!'}
          </p>
          <p className="text-white/40 text-sm mt-2 font-nepali">
            {np ? 'होस्टको फोन हेर्नुस्' : 'Watch the host\'s device'}
          </p>
        </div>
      )}

      <button className="btn-ghost w-full" onClick={() => { roomManager.disconnect(); setStep('code'); }}>
        {np ? '← फर्किनुस्' : '← Back'}
      </button>
    </div>
  );
}

// ─── Main Online Screen ───────────────────────────────────────────────────────
export default function OnlineScreen() {
  const { language, goTo } = useGameStore();
  const np = language === 'np';
  const [tab, setTab] = useState(null); // null | 'host' | 'join'

  useEffect(() => {
    return () => roomManager.disconnect();
  }, []);

  if (!tab) {
    return (
      <div className="pattern-bg min-h-screen flex flex-col px-6 py-10">
        <div className="flex items-center gap-3 mb-8">
          <button className="btn-ghost px-3 py-2 text-lg"
            onClick={() => { sfx.navigate(); goTo(SCREENS.HOME); }}>←</button>
          <div>
            <h2 className="text-white font-bold text-xl font-nepali">
              {np ? '🌐  अनलाइन खेल' : '🌐  Online Play'}
            </h2>
            <p className="text-white/40 text-sm font-nepali">
              {np ? 'रूम बनाउनुस् वा जोड्नुस्' : 'Create or join a room'}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-4 mt-4">
          {/* How it works */}
          <div className="gradient-bg-card rounded-2xl p-4 mb-4">
            <p className="text-white/60 text-sm font-nepali mb-3">
              {np ? '📡 कसरी काम गर्छ?' : '📡 How it works'}
            </p>
            {(np ? [
              '1 जनाले रूम बनाउँछ र कोड पाउँछ',
              'बाँकी साथीहरू कोड हालेर जोड्छन्',
              'होस्टले खेल शुरू गर्छ — फोन पास गर!',
            ] : [
              '1 player creates a room & gets a code',
              'Others join by entering the code',
              'Host starts the game — then pass & play!',
            ]).map((step, i) => (
              <div key={i} className="flex items-start gap-3 mb-2">
                <div className="w-6 h-6 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-bold"
                  style={{ background: 'rgba(220,20,60,0.3)', color: '#FF6700' }}>{i + 1}</div>
                <p className="text-white/60 text-sm font-nepali">{step}</p>
              </div>
            ))}
          </div>

          <button className="btn-primary py-6 text-lg" onClick={() => setTab('host')}>
            {np ? '🏠  रूम बनाउनुस् (होस्ट)' : '🏠  Create Room (Host)'}
          </button>
          <button className="btn-saffron py-6 text-lg" onClick={() => setTab('join')}>
            {np ? '🚪  रूममा जोड्नुस्' : '🚪  Join a Room'}
          </button>
          <button className="btn-ghost py-4" onClick={() => { sfx.navigate(); goTo(SCREENS.SETUP); }}>
            {np ? '📱  लोकल खेल (पास गर्नुस्)' : '📱  Local Pass-and-Play'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="pattern-bg min-h-screen flex flex-col px-6 py-10">
      <div className="flex items-center gap-3 mb-8">
        <button className="btn-ghost px-3 py-2 text-lg"
          onClick={() => { roomManager.disconnect(); setTab(null); }}>←</button>
        <h2 className="text-white font-bold text-xl font-nepali">
          {tab === 'host'
            ? (np ? '🏠  रूम होस्ट' : '🏠  Host Room')
            : (np ? '🚪  रूममा जोड्नुस्' : '🚪  Join Room')
          }
        </h2>
      </div>

      {tab === 'host' ? <HostLobby /> : <JoinLobby />}
    </div>
  );
}
