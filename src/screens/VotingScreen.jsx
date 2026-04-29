import { useState } from 'react';
import { useGameStore, SCREENS } from '../store/gameStore';
import { sfx } from '../sound/audioEngine';

export default function VotingScreen() {
  const { roles, votes, castVote, submitVotes, language, goTo } = useGameStore();
  const np = language === 'np';

  // Pass-and-play: track which player is currently voting
  const [voterIndex, setVoterIndex] = useState(0);
  const [selectedTarget, setSelectedTarget] = useState(null);
  const [phase, setPhase] = useState('picking'); // 'picking' | 'done'

  const voter = roles[voterIndex];
  const totalVoters = roles.length;
  const hasVotedAll = voterIndex >= totalVoters;

  const confirmVote = () => {
    if (selectedTarget === null) return;
    sfx.vote();
    castVote(voter.id, selectedTarget);
    if (voterIndex + 1 >= totalVoters) {
      setPhase('done');
    } else {
      setVoterIndex(v => v + 1);
      setSelectedTarget(null);
    }
  };

  if (phase === 'done') {
    return (
      <div className="pattern-bg min-h-screen flex flex-col items-center justify-center px-6 gap-8">
        <div className="text-center animate-bounce-in">
          <div className="text-8xl mb-4">🗳️</div>
          <h2 className="text-white text-3xl font-bold font-nepali">
            {np ? 'मतदान सकियो!' : 'Voting Complete!'}
          </h2>
          <p className="text-white/40 mt-2 font-nepali">
            {np ? 'नतिजा हेर्नुस्?' : 'Ready to see results?'}
          </p>
        </div>
        <button className="btn-primary py-5 w-full" onClick={submitVotes}>
          {np ? '📊  नतिजा हेर्नुस्' : '📊  See Results'}
        </button>
        <button className="btn-ghost w-full" onClick={() => goTo(SCREENS.GAME)}>
          {np ? '← फर्किनुस्' : '← Back to Game'}
        </button>
      </div>
    );
  }

  return (
    <div className="pattern-bg min-h-screen flex flex-col px-5 py-8">

      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-4">
          <button className="btn-ghost px-3 py-2 text-lg" onClick={() => goTo(SCREENS.GAME)}>←</button>
          <div>
            <h2 className="text-white text-xl font-bold font-nepali">
              {np ? '🗳️  मतदान' : '🗳️  Voting'}
            </h2>
            <p className="text-white/40 text-sm font-nepali">
              {np ? `${voterIndex + 1} / ${totalVoters} खेलाडी` : `${voterIndex + 1} of ${totalVoters} players`}
            </p>
          </div>
        </div>

        {/* Progress */}
        <div className="flex gap-1">
          {roles.map((_, i) => (
            <div key={i} className="flex-1 h-1.5 rounded-full transition-all"
              style={{
                background: i < voterIndex
                  ? '#2E7D32'
                  : i === voterIndex
                  ? '#DC143C'
                  : 'rgba(255,255,255,0.1)',
              }} />
          ))}
        </div>
      </div>

      {/* Current voter */}
      <div className="gradient-bg-card rounded-2xl p-5 mb-6 flex items-center gap-4 animate-slide-down">
        <div className="w-14 h-14 rounded-full flex items-center justify-center text-3xl flex-shrink-0"
          style={{ background: `${voter.color}22`, border: `2px solid ${voter.color}` }}>
          {voter.avatar}
        </div>
        <div>
          <p className="text-white/40 text-xs font-nepali">{np ? 'अहिले मतदान गर्दैछन्' : 'Now voting'}</p>
          <p className="text-white font-bold text-xl font-nepali">{voter.name}</p>
          <p className="text-white/30 text-xs mt-0.5 font-nepali">
            {np ? 'को इम्पोस्टर हो भन्ने लाग्छ?' : 'Who do you think is the imposter?'}
          </p>
        </div>
      </div>

      {/* Target list */}
      <p className="text-white/40 text-sm mb-3 font-nepali">
        {np ? 'एकजनालाई छान्नुस्:' : 'Select one player:'}
      </p>

      <div className="flex flex-col gap-3 flex-1">
        {roles
          .filter(p => p.id !== voter.id) // can't vote for yourself
          .map(target => {
            const isSelected = selectedTarget === target.id;
            return (
              <button
                key={target.id}
                onClick={() => setSelectedTarget(target.id)}
                className="player-card p-4 flex items-center gap-4 text-left transition-all"
                style={isSelected ? {
                  border: '2px solid #DC143C',
                  background: 'linear-gradient(135deg, rgba(220,20,60,0.2), rgba(220,20,60,0.05))',
                  boxShadow: '0 0 20px rgba(220,20,60,0.3)',
                } : {}}
              >
                <div className="w-12 h-12 rounded-full flex items-center justify-center text-2xl flex-shrink-0"
                  style={{
                    background: `${target.color}22`,
                    border: `2px solid ${isSelected ? '#DC143C' : target.color + '66'}`,
                  }}>
                  {target.avatar}
                </div>
                <div className="flex-1">
                  <p className="text-white font-semibold font-nepali text-lg">{target.name}</p>
                </div>
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${isSelected ? 'border-red-500 bg-red-600' : 'border-white/20'}`}>
                  {isSelected && <span className="text-white text-xs">✓</span>}
                </div>
              </button>
            );
          })}
      </div>

      {/* Confirm */}
      <div className="mt-6">
        <button
          className="btn-primary py-5"
          onClick={confirmVote}
          disabled={selectedTarget === null}
        >
          {np ? '✅  मत दिनुस्' : '✅  Confirm Vote'}
        </button>
        {selectedTarget === null && (
          <p className="text-center text-white/30 text-xs mt-2 font-nepali">
            {np ? 'कोही छान्नुस्' : 'Select someone first'}
          </p>
        )}
      </div>
    </div>
  );
}
