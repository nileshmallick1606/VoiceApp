import React from 'react';
import {StyleSheet, Text, View} from 'react-native';

interface WordPromptProps {
  word: string;
}

function WordPrompt({word}: WordPromptProps): React.JSX.Element {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>Say this word:</Text>
      <Text style={styles.word}>{word}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginVertical: 24,
  },
  label: {
    fontSize: 16,
    color: '#999999',
    marginBottom: 8,
  },
  word: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#1A1A2E',
    textTransform: 'uppercase',
  },
});

export default WordPrompt;
