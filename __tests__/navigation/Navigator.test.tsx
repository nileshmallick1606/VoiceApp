import React from 'react';
import {render, fireEvent} from '@testing-library/react-native';
import {BackHandler} from 'react-native';
import Navigator from '../../src/navigation/Navigator';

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

describe('Navigator', () => {
  it('renders HomeScreen by default', () => {
    const {getByText} = render(<Navigator />);
    expect(getByText('VoiceGame')).toBeTruthy();
    expect(getByText('Start Game')).toBeTruthy();
    expect(getByText('Settings')).toBeTruthy();
  });

  it('navigates from Home to Game when Start Game is pressed', () => {
    const {getByText} = render(<Navigator />);
    fireEvent.press(getByText('Start Game'));
    expect(getByText('Game Screen')).toBeTruthy();
    expect(getByText('End Round')).toBeTruthy();
  });

  it('navigates from Game to Results when End Round is pressed', () => {
    const {getByText} = render(<Navigator />);
    fireEvent.press(getByText('Start Game'));
    fireEvent.press(getByText('End Round'));
    expect(getByText('Results')).toBeTruthy();
    expect(getByText('Play Again')).toBeTruthy();
  });

  it('navigates from Results to Game when Play Again is pressed', () => {
    const {getByText} = render(<Navigator />);
    fireEvent.press(getByText('Start Game'));
    fireEvent.press(getByText('End Round'));
    fireEvent.press(getByText('Play Again'));
    expect(getByText('Game Screen')).toBeTruthy();
  });

  it('navigates from Results to Home when Home is pressed', () => {
    const {getByText} = render(<Navigator />);
    fireEvent.press(getByText('Start Game'));
    fireEvent.press(getByText('End Round'));
    fireEvent.press(getByText('Home'));
    expect(getByText('VoiceGame')).toBeTruthy();
  });

  it('navigates from Home to Settings', () => {
    const {getByText} = render(<Navigator />);
    fireEvent.press(getByText('Settings'));
    expect(getByText('Back')).toBeTruthy();
  });

  it('navigates from Settings back to Home', () => {
    const {getByText} = render(<Navigator />);
    fireEvent.press(getByText('Settings'));
    fireEvent.press(getByText('Back'));
    expect(getByText('VoiceGame')).toBeTruthy();
    expect(getByText('Start Game')).toBeTruthy();
  });

  it('supports rapid navigation without crashing', () => {
    const {getByText} = render(<Navigator />);
    fireEvent.press(getByText('Start Game'));
    fireEvent.press(getByText('End Round'));
    fireEvent.press(getByText('Play Again'));
    fireEvent.press(getByText('End Round'));
    fireEvent.press(getByText('Home'));
    fireEvent.press(getByText('Settings'));
    fireEvent.press(getByText('Back'));
    expect(getByText('VoiceGame')).toBeTruthy();
  });
});
