import { useState } from 'react';
import WelcomeScreen from './components/WelcomeScreen';
import MainScreen from './components/MainScreen';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<'welcome' | 'main'>('welcome');

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {currentScreen === 'welcome' ? (
        <WelcomeScreen onEnter={() => setCurrentScreen('main')} />
      ) : (
        <MainScreen onBack={() => setCurrentScreen('welcome')} />
      )}
    </div>
  );
}
