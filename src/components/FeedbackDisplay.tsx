import React from 'react';
import {StyleSheet, Text, View} from 'react-native';

type FeedbackType = 'correct' | 'rejected' | 'timeout' | null;

interface FeedbackDisplayProps {
  type: FeedbackType;
}

function FeedbackDisplay({type}: FeedbackDisplayProps): React.JSX.Element | null {
  if (!type) {
    return null;
  }

  const config = {
    correct: {
      icon: '✓',
      text: 'Correct!',
      color: '#27AE60',
      bgColor: '#E8F8F0',
    },
    rejected: {
      icon: '🎙️',
      text: "Didn't catch that, try again",
      color: '#F39C12',
      bgColor: '#FEF9E7',
    },
    timeout: {
      icon: '⏱️',
      text: "Time's up, try again",
      color: '#F39C12',
      bgColor: '#FEF9E7',
    },
  };

  const c = config[type];

  return (
    <View style={[styles.container, {backgroundColor: c.bgColor}]}>
      <Text style={styles.icon}>{c.icon}</Text>
      <Text style={[styles.text, {color: c.color}]}>{c.text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    marginVertical: 16,
  },
  icon: {
    fontSize: 24,
    marginRight: 12,
  },
  text: {
    fontSize: 18,
    fontWeight: '600',
  },
});

export default FeedbackDisplay;
