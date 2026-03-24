import React, {useState, useCallback} from 'react';
import {BackHandler} from 'react-native';
import NavigationContext from './NavigationContext';
import HomeScreen from '../screens/HomeScreen';
import GameScreen from '../screens/GameScreen';
import ResultsScreen from '../screens/ResultsScreen';
import SettingsScreen from '../screens/SettingsScreen';
import type {Screen} from '../types';

function Navigator(): React.JSX.Element {
  const [currentScreen, setCurrentScreen] = useState<Screen>('home');

  const navigate = useCallback((screen: Screen) => {
    setCurrentScreen(screen);
  }, []);

  React.useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        switch (currentScreen) {
          case 'game':
          case 'settings':
            setCurrentScreen('home');
            return true;
          case 'results':
            setCurrentScreen('home');
            return true;
          default:
            return false;
        }
      },
    );
    return () => backHandler.remove();
  }, [currentScreen]);

  const renderScreen = () => {
    switch (currentScreen) {
      case 'home':
        return <HomeScreen />;
      case 'game':
        return <GameScreen />;
      case 'results':
        return <ResultsScreen />;
      case 'settings':
        return <SettingsScreen />;
    }
  };

  return (
    <NavigationContext.Provider value={{currentScreen, navigate}}>
      {renderScreen()}
    </NavigationContext.Provider>
  );
}

export default Navigator;
