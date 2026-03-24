import React, {useEffect, useMemo, useState} from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  StatusBar,
  FlatList,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '../navigation/NavigationContext';
import {useGame} from '../context/GameContext';
import StorageService from '../services/StorageService';

function ResultsScreen(): React.JSX.Element {
  const {navigate} = useNavigation();
  const {state, dispatch} = useGame();
  const [isNewHighScore, setIsNewHighScore] = useState(false);
  const [highScore, setHighScore] = useState(0);

  const accuracy = useMemo(() => {
    if (state.words.length === 0) {
      return 0;
    }
    return Math.round((state.score / state.words.length) * 100);
  }, [state.score, state.words.length]);

  useEffect(() => {
    const storage = StorageService.getInstance();
    const previousHighScore = storage.getHighScore();

    if (state.score > previousHighScore) {
      setIsNewHighScore(true);
    }

    storage.setHighScore(state.score);
    storage.addScoreRecord({
      score: state.score,
      totalWords: state.words.length,
      date: new Date().toISOString(),
      accuracy: accuracy / 100,
    });

    setHighScore(storage.getHighScore());
  }, [state.score, state.words.length, accuracy]);

  const handlePlayAgain = () => {
    dispatch({type: 'RESET'});
    navigate('game');
  };

  const handleHome = () => {
    dispatch({type: 'RESET'});
    navigate('home');
  };

  const renderWordResult = ({
    item,
    index,
  }: {
    item: string | null;
    index: number;
  }) => {
    const word = state.words[index];
    const isCorrect = item === 'correct';
    return (
      <View style={styles.wordResultRow}>
        <Text style={styles.wordResultIcon}>{isCorrect ? '✓' : '✗'}</Text>
        <Text style={styles.wordResultText}>{word?.word ?? '—'}</Text>
        <Text
          style={[
            styles.wordResultStatus,
            isCorrect ? styles.correctText : styles.missedText,
          ]}>
          {isCorrect ? 'Correct' : 'Missed'}
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.content}>
        <Text style={styles.title}>Round Complete!</Text>

        <View style={styles.scoreContainer}>
          <Text style={styles.scoreValue}>
            {state.score} / {state.words.length}
          </Text>
          <Text style={styles.accuracyText}>{accuracy}% Accuracy</Text>
        </View>

        {isNewHighScore && (
          <Text style={styles.newHighScore}>New High Score!</Text>
        )}

        <Text style={styles.highScoreText}>High Score: {highScore}</Text>

        <FlatList
          data={state.results}
          renderItem={renderWordResult}
          keyExtractor={(_, index) => String(index)}
          style={styles.resultsList}
        />

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={handlePlayAgain}
            activeOpacity={0.7}>
            <Text style={styles.primaryButtonText}>Play Again</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={handleHome}
            activeOpacity={0.7}>
            <Text style={styles.secondaryButtonText}>Home</Text>
          </TouchableOpacity>
        </View>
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
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1A1A2E',
    textAlign: 'center',
  },
  scoreContainer: {
    alignItems: 'center',
    marginVertical: 16,
  },
  scoreValue: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#1A1A2E',
  },
  accuracyText: {
    fontSize: 18,
    color: '#666666',
    marginTop: 4,
  },
  newHighScore: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#F39C12',
    textAlign: 'center',
    marginBottom: 8,
  },
  highScoreText: {
    fontSize: 16,
    color: '#999999',
    textAlign: 'center',
    marginBottom: 16,
  },
  resultsList: {
    flex: 1,
    marginBottom: 16,
  },
  wordResultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  wordResultIcon: {
    fontSize: 18,
    width: 28,
    textAlign: 'center',
  },
  wordResultText: {
    flex: 1,
    fontSize: 16,
    color: '#1A1A2E',
    marginLeft: 8,
  },
  wordResultStatus: {
    fontSize: 14,
    fontWeight: '600',
  },
  correctText: {
    color: '#27AE60',
  },
  missedText: {
    color: '#E74C3C',
  },
  buttonContainer: {
    paddingBottom: 16,
  },
  primaryButton: {
    backgroundColor: '#4A90D9',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  primaryButtonText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  secondaryButton: {
    backgroundColor: '#F0F0F0',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  secondaryButtonText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333333',
  },
});

export default ResultsScreen;
