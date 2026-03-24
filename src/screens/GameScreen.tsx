import React from 'react';
import {StyleSheet, Text, TouchableOpacity, View, StatusBar} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '../navigation/NavigationContext';

function GameScreen(): React.JSX.Element {
  const {navigate} = useNavigation();

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.content}>
        <Text style={styles.title}>Game Screen</Text>
        <Text style={styles.subtitle}>Speak the word shown above!</Text>

        <TouchableOpacity
          style={styles.button}
          onPress={() => navigate('results')}
          activeOpacity={0.7}>
          <Text style={styles.buttonText}>End Round</Text>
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
    fontSize: 36,
    fontWeight: 'bold',
    color: '#1A1A2E',
  },
  subtitle: {
    fontSize: 18,
    color: '#666666',
    marginTop: 8,
    marginBottom: 48,
  },
  button: {
    backgroundColor: '#E74C3C',
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});

export default GameScreen;
