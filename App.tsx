import React from 'react';
import {SafeAreaView, StyleSheet, Text, StatusBar} from 'react-native';

function App(): React.JSX.Element {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <Text style={styles.title}>VoiceGame</Text>
      <Text style={styles.subtitle}>Speak. Score. Win.</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#1A1A2E',
  },
  subtitle: {
    fontSize: 18,
    color: '#666666',
    marginTop: 8,
  },
});

export default App;
