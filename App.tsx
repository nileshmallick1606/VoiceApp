import React, {useEffect, useState} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import Navigator from './src/navigation/Navigator';
import GameProvider from './src/context/GameProvider';
import ModelInference from './src/services/ModelInference';

function App(): React.JSX.Element {
  const [modelReady, setModelReady] = useState(false);
  const [modelError, setModelError] = useState<string | null>(null);

  useEffect(() => {
    const loadModel = async () => {
      try {
        const success = await ModelInference.getInstance().loadModel();
        if (success) {
          setModelReady(true);
        } else {
          setModelError('Failed to load speech recognition model.');
        }
      } catch (error) {
        setModelError(
          error instanceof Error ? error.message : 'Unknown error loading model',
        );
      }
    };
    loadModel();
  }, []);

  if (!modelReady && !modelError) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingTitle}>VoiceGame</Text>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  if (modelError) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingTitle}>VoiceGame</Text>
        <Text style={styles.errorText}>{modelError}</Text>
      </View>
    );
  }

  return (
    <GameProvider>
      <Navigator />
    </GameProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  loadingTitle: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#1A1A2E',
    marginBottom: 16,
  },
  loadingText: {
    fontSize: 16,
    color: '#666666',
  },
  errorText: {
    fontSize: 16,
    color: '#E74C3C',
    textAlign: 'center',
    paddingHorizontal: 32,
  },
});

export default App;
