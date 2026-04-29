import { useGameStore, SCREENS } from './store/gameStore';
import HomeScreen from './screens/HomeScreen';
import SetupScreen from './screens/SetupScreen';
import RoleRevealScreen from './screens/RoleRevealScreen';
import GameScreen from './screens/GameScreen';
import VotingScreen from './screens/VotingScreen';
import ResultsScreen from './screens/ResultsScreen';

export default function App() {
  const screen = useGameStore(s => s.screen);

  const screenMap = {
    [SCREENS.HOME]:        <HomeScreen />,
    [SCREENS.SETUP]:       <SetupScreen />,
    [SCREENS.ROLE_REVEAL]: <RoleRevealScreen />,
    [SCREENS.GAME]:        <GameScreen />,
    [SCREENS.VOTING]:      <VotingScreen />,
    [SCREENS.RESULTS]:     <ResultsScreen />,
  };

  return screenMap[screen] ?? <HomeScreen />;
}
