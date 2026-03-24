import React from 'react';
import {StyleSheet, View} from 'react-native';

interface AudioLevelIndicatorProps {
  level: number; // 0 to 1
  isListening: boolean;
}

function AudioLevelIndicator({
  level,
  isListening,
}: AudioLevelIndicatorProps): React.JSX.Element {
  const barWidth = Math.max(level * 100, 5);

  return (
    <View style={styles.container}>
      <View style={styles.track}>
        <View
          style={[
            styles.bar,
            {
              width: `${barWidth}%`,
              backgroundColor: isListening ? '#4A90D9' : '#DDDDDD',
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginVertical: 16,
    paddingHorizontal: 32,
  },
  track: {
    width: '100%',
    height: 12,
    backgroundColor: '#F0F0F0',
    borderRadius: 6,
    overflow: 'hidden',
  },
  bar: {
    height: '100%',
    borderRadius: 6,
  },
});

export default AudioLevelIndicator;
