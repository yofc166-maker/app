import { useGameStore, SCREENS } from '../store/gameStore';
import { sfx } from '../sound/audioEngine';

const STEPS_NP = [
  { icon: '👥', title: '३–१० जना खेलाडी', desc: 'सबैजना एउटै फोन वा अनलाइन खेल्न सक्छन्।' },
  { icon: '🎴', title: 'भूमिका पाउनुस्', desc: 'प्रत्येकले फोन हेरेर आफ्नो भूमिका थाहा पाउँछ — शब्द थाहा छ कि इम्पोस्टर।' },
  { icon: '💬', title: 'संकेत दिनुस्', desc: 'पालैपालो एक–एक संकेत दिनुस्। न धेरै प्रस्ट, न धेरै गोप्य!' },
  { icon: '🕵️', title: 'इम्पोस्टर खोज्नुस्', desc: 'कुन खेलाडी अलमलिएको छ? कुन हिचकिचाउँदैछ? ध्यान दिनुस्!' },
  { icon: '🗳️', title: 'मतदान', desc: 'सबैले एकजनालाई मत दिन्छन्। सबैभन्दा बढी मत पाएको खेलाडी बाहिरिन्छ।' },
  { icon: '🏆', title: 'जित्ने तरिका', desc: 'निर्दोषहरूले इम्पोस्टर पत्ता लगाए जित्छन् — इम्पोस्टरले लुकाउन सके जित्छ!' },
];

const STEPS_EN = [
  { icon: '👥', title: '3–10 players', desc: 'Everyone plays on one phone (pass & play) or online.' },
  { icon: '🎴', title: 'Get your role', desc: 'Each player peeks at the phone to see their role — word or imposter.' },
  { icon: '💬', title: 'Give a clue', desc: 'Take turns giving one clue each. Not too obvious, not too vague!' },
  { icon: '🕵️', title: 'Find the imposter', desc: 'Who seems confused? Who is hesitating? Pay attention!' },
  { icon: '🗳️', title: 'Vote', desc: 'Everyone votes for one suspect. Most-voted player is eliminated.' },
  { icon: '🏆', title: 'How to win', desc: 'Innocents win by catching the imposter. Imposter wins by surviving!' },
];

const MODES_NP = [
  { icon: '🎯', name: 'क्लासिक', desc: 'एउटा इम्पोस्टर, शब्द थाहा छैन।' },
  { icon: '👥', name: 'बहु इम्पोस्टर', desc: 'खेलाडीको संख्याअनुसार धेरै इम्पोस्टर।' },
  { icon: '🧠', name: 'क्विज मोड', desc: 'इम्पोस्टरलाई मिल्दो तर फरक शब्द दिइन्छ — झुक्याउन सजिलो!' },
];

const MODES_EN = [
  { icon: '🎯', name: 'Classic', desc: 'One imposter with no word.' },
  { icon: '👥', name: 'Multi Imposter', desc: 'More imposters based on player count.' },
  { icon: '🧠', name: 'Quiz Mode', desc: 'Imposter gets a related but different word — easier to bluff!' },
];

export default function RulesScreen() {
  const { language, goTo } = useGameStore();
  const np = language === 'np';
  const steps = np ? STEPS_NP : STEPS_EN;
  const modes = np ? MODES_NP : MODES_EN;

  return (
    <div className="pattern-bg min-h-screen flex flex-col px-5 py-8">

      <div className="flex items-center gap-3 mb-6">
        <button className="btn-ghost px-3 py-2 text-lg"
          onClick={() => { sfx.navigate(); goTo(SCREENS.HOME); }}>←</button>
        <div>
          <h2 className="text-white font-bold text-xl font-nepali">
            {np ? '📖  कसरी खेल्ने?' : '📖  How to Play'}
          </h2>
        </div>
      </div>

      <div className="overflow-y-auto scrollbar-hide flex flex-col gap-6 pb-10">

        {/* Steps */}
        <div className="flex flex-col gap-3">
          {steps.map((step, i) => (
            <div key={i}
              className="gradient-bg-card rounded-2xl p-4 flex items-start gap-4 animate-slide-up"
              style={{ animationDelay: `${i * 0.07}s` }}>
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0"
                style={{
                  background: `linear-gradient(135deg,rgba(220,20,60,${0.15 + i * 0.05}),rgba(255,103,0,0.1))`,
                  border: '1px solid rgba(220,20,60,0.3)',
                }}>
                {step.icon}
              </div>
              <div>
                <p className="text-white font-bold font-nepali">{step.title}</p>
                <p className="text-white/50 text-sm mt-1 font-nepali leading-relaxed">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Divider */}
        <div className="flex items-center gap-3">
          <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.1)' }} />
          <p className="text-white/30 text-xs font-nepali">{np ? 'खेल मोडहरू' : 'Game Modes'}</p>
          <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.1)' }} />
        </div>

        {/* Modes */}
        <div className="flex flex-col gap-3">
          {modes.map((m, i) => (
            <div key={i} className="gradient-bg-card rounded-2xl p-4 flex items-center gap-4">
              <span className="text-3xl">{m.icon}</span>
              <div>
                <p className="text-white font-bold font-nepali">{m.name}</p>
                <p className="text-white/50 text-sm font-nepali">{m.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Tip box */}
        <div className="rounded-2xl p-4"
          style={{ background: 'rgba(255,179,0,0.1)', border: '1px solid rgba(255,179,0,0.3)' }}>
          <p className="font-bold font-nepali" style={{ color: '#FFB300' }}>
            💡 {np ? 'प्रो सुझाव' : 'Pro Tip'}
          </p>
          <p className="text-white/60 text-sm mt-2 font-nepali leading-relaxed">
            {np
              ? 'इम्पोस्टर भए पनि सामान्य जस्तै व्यवहार गर्नुस्। अरूका संकेतबाट शब्द अनुमान गर्नुस् र विश्वास जित्नुस्!'
              : 'Even as imposter, act natural. Listen to others\' clues to guess the word, then give a convincing clue yourself!'
            }
          </p>
        </div>

        <button className="btn-primary py-5"
          onClick={() => { sfx.navigate(); goTo(SCREENS.SETUP); }}>
          {np ? '🎮  खेल्न जानुस्!' : '🎮  Start Playing!'}
        </button>
      </div>
    </div>
  );
}
