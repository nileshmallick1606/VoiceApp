import React from 'react';
import {StyleSheet, Text, TouchableOpacity, View, StatusBar} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '../navigation/NavigationContext';

function HomeScreen(): React.JSX.Element {
  const {navigate} = useNavigation();

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.content}>
        <Text style={styles.title}>VoiceGame</Text>
        <Text style={styles.subtitle}>Speak. Score. Win.</Text>

        <View style={styles.scoreContainer}>
          <Text style={styles.scoreLabel}>High Score</Text>
          <Text style={styles.scoreValue}>0</Text>
        </View>

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => navigate('game')}
          activeOpacity={0.7}>
          <Text style={styles.primaryButtonText}>Start Game</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => navigate('settings')}
          activeOpacity={0.7}>
          <Text style={styles.secondaryButtonText}>Settings</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  title: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#1A1A2E',
  },
  subtitle: {
    fontSize: 18,
    color: '#666666',
    marginTop: 8,
    marginBottom: 48,
  },
  scoreContainer: {
    alignItems: 'center',
    marginBottom: 48,
  },
  scoreLabel: {
    fontSize: 16,
    color: '#999999',
  },
  scoreValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1A1A2E',
  },
  primaryButton: {
    backgroundColor: '#4A90D9',
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
    marginBottom: 16,
  },
  primaryButtonText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  secondaryButton: {
    backgroundColor: '#F0F0F0',
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
  },
  secondaryButtonText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333333',
  },
});

export default HomeScreen;
