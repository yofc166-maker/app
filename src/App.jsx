import { useEffect } from 'react';
import { useGameStore, SCREENS } from './store/gameStore';
import { THEMES } from './themes/themeConfig';
import HomeScreen from './screens/HomeScreen';
import SetupScreen from './screens/SetupScreen';
import RoleRevealScreen from './screens/RoleRevealScreen';
import GameScreen from './screens/GameScreen';
import VoiceGameScreen from './screens/VoiceGameScreen';
import VotingScreen from './screens/VotingScreen';
import ResultsScreen from './screens/ResultsScreen';
import OnlineScreen from './screens/OnlineScreen';
import RulesScreen from './screens/RulesScreen';

export default function App() {
  const screen = useGameStore(s => s.screen);
  const theme  = useGameStore(s => s.theme);

  // Apply theme CSS variables to :root whenever theme changes
  useEffect(() => {
    const vars = THEMES[theme]?.vars ?? THEMES.default.vars;
    const root = document.documentElement;
    Object.entries(vars).forEach(([k, v]) => root.style.setProperty(k, v));
  }, [theme]);

  const screenMap = {
    [SCREENS.HOME]:        <HomeScreen />,
    [SCREENS.SETUP]:       <SetupScreen />,
    [SCREENS.ROLE_REVEAL]: <RoleRevealScreen />,
    [SCREENS.GAME]:        <GameScreen />,
    [SCREENS.VOICE_GAME]:  <VoiceGameScreen />,
    [SCREENS.VOTING]:      <VotingScreen />,
    [SCREENS.RESULTS]:     <ResultsScreen />,
    [SCREENS.ONLINE]:      <OnlineScreen />,
    [SCREENS.RULES]:       <RulesScreen />,
  };

  return screenMap[screen] ?? <HomeScreen />;
}
