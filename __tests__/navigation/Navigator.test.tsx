import React from 'react';
import {render, fireEvent} from '@testing-library/react-native';
import {BackHandler} from 'react-native';
import Navigator from '../../src/navigation/Navigator';
import GameProvider from '../../src/context/GameProvider';

jest.mock('react-native-safe-area-context', () => {
  const {View} = require('react-native');
  return {
    SafeAreaView: View,
    SafeAreaProvider: View,
    useSafeAreaInsets: () => ({top: 0, bottom: 0, left: 0, right: 0}),
  };
});

jest.spyOn(BackHandler, 'addEventListener').mockImplementation(() => ({
  remove: jest.fn(),
}));

const renderWithProviders = () =>
  render(
    <GameProvider>
      <Navigator />
    </GameProvider>,
  );

describe('Navigator', () => {
  it('renders HomeScreen by default', () => {
    const {getByText} = renderWithProviders();
    expect(getByText('VoiceGame')).toBeTruthy();
    expect(getByText('Start Game')).toBeTruthy();
    expect(getByText('Settings')).toBeTruthy();
  });

  it('navigates from Home to Settings', () => {
    const {getByText} = renderWithProviders();
    fireEvent.press(getByText('Settings'));
    expect(getByText('Back')).toBeTruthy();
  });

  it('navigates from Settings back to Home', () => {
    const {getByText} = renderWithProviders();
    fireEvent.press(getByText('Settings'));
    fireEvent.press(getByText('Back'));
    expect(getByText('VoiceGame')).toBeTruthy();
    expect(getByText('Start Game')).toBeTruthy();
  });
});
