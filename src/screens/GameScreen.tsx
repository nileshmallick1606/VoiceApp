import React, {useEffect, useCallback, useRef, useState} from 'react';
import {StyleSheet, Text, TouchableOpacity, View, StatusBar} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '../navigation/NavigationContext';
import {useGame} from '../context/GameContext';
import MicPermissionGate from '../components/MicPermissionGate';
import TutorialOverlay from '../components/TutorialOverlay';
import WordPrompt from '../components/WordPrompt';
import AudioLevelIndicator from '../components/AudioLevelIndicator';
import FeedbackDisplay from '../components/FeedbackDisplay';
import SpeechRecognition from '../services/SpeechRecognition';
import VocabularyManager from '../services/VocabularyManager';
import {WORDS_PER_ROUND, FEEDBACK_DISPLAY_MS} from '../constants/config';
import type {RecognitionResult} from '../types';

type FeedbackType = 'correct' | 'rejected' | 'timeout' | null;

function GameScreen(): React.JSX.Element {
  const {navigate} = useNavigation();
  const {state, dispatch} = useGame();
  const [audioLevel, setAudioLevel] = useState(0);
  const [feedback, setFeedback] = useState<FeedbackType>(null);
  const [tutorialDone, setTutorialDone] = useState(false);
  const speechRef = useRef(SpeechRecognition.getInstance());
  const feedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Start game when entering screen (if idle)
  useEffect(() => {
    if (state.phase === 'idle' && tutorialDone) {
      const words = VocabularyManager.getInstance().getRandomWords(WORDS_PER_ROUND);
      dispatch({type: 'START_GAME', words});
    }
  }, [state.phase, tutorialDone, dispatch]);

  // Navigate to results when round ends
  useEffect(() => {
    if (state.phase === 'round_end') {
      navigate('results');
    }
  }, [state.phase, navigate]);

  // Handle feedback → next word transition
  useEffect(() => {
    if (state.phase === 'feedback') {
      feedbackTimerRef.current = setTimeout(() => {
        setFeedback(null);
        dispatch({type: 'NEXT_WORD'});
      }, FEEDBACK_DISPLAY_MS);

      return () => {
        if (feedbackTimerRef.current) {
          clearTimeout(feedbackTimerRef.current);
        }
      };
    }
  }, [state.phase, dispatch]);

  // Cleanup speech recognition on unmount
  useEffect(() => {
    return () => {
      speechRef.current.stopRecognition();
    };
  }, []);

  const handleResult = useCallback(
    (result: RecognitionResult) => {
      if (state.phase !== 'listening') {
        return;
      }

      if (result.status === 'matched') {
        setFeedback('correct');
        dispatch({type: 'WORD_MATCHED'});
      } else {
        setFeedback('rejected');
        dispatch({type: 'WORD_REJECTED'});
      }

      speechRef.current.stopRecognition();
    },
    [state.phase, dispatch],
  );

  const handleSilenceTimeout = useCallback(() => {
    if (state.phase !== 'listening') {
      return;
    }
    setFeedback('timeout');
    dispatch({type: 'WORD_REJECTED'});
    speechRef.current.stopRecognition();
  }, [state.phase, dispatch]);

  const handleStartListening = useCallback(() => {
    if (state.phase !== 'prompting') {
      return;
    }
    dispatch({type: 'START_LISTENING'});
    setFeedback(null);

    const speech = speechRef.current;
    const resultCleanup = speech.onResult(handleResult);
    const silenceCleanup = speech.onSilenceTimeout(handleSilenceTimeout);
    const levelCleanup = speech.onAudioLevel(setAudioLevel);

    speech.startRecognition();

    // Store cleanup for when recognition stops
    return () => {
      resultCleanup();
      silenceCleanup();
      levelCleanup();
    };
  }, [state.phase, dispatch, handleResult, handleSilenceTimeout]);

  const currentWord = state.words[state.currentWordIndex];

  return (
    <MicPermissionGate>
      <TutorialOverlay onDismiss={() => setTutorialDone(true)} />
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" />

        {/* Progress */}
        <View style={styles.header}>
          <Text style={styles.progressText}>
            Word {state.currentWordIndex + 1} of {state.words.length || WORDS_PER_ROUND}
          </Text>
          <Text style={styles.scoreText}>Score: {state.score}</Text>
        </View>

        {/* Progress bar */}
        <View style={styles.progressBarTrack}>
          <View
            style={[
              styles.progressBarFill,
              {
                width: `${((state.currentWordIndex + 1) / (state.words.length || WORDS_PER_ROUND)) * 100}%`,
              },
            ]}
          />
        </View>

        <View style={styles.content}>
          {/* Word Prompt */}
          {currentWord && <WordPrompt word={currentWord.word} />}

          {/* Audio Level */}
          <AudioLevelIndicator
            level={audioLevel}
            isListening={state.phase === 'listening'}
          />

          {/* Feedback */}
          <FeedbackDisplay type={feedback} />

          {/* Mic Button */}
          {state.phase === 'prompting' && (
            <TouchableOpacity
              style={styles.micButton}
              onPress={handleStartListening}
              activeOpacity={0.7}>
              <Text style={styles.micIcon}>🎙️</Text>
              <Text style={styles.micText}>Tap to Speak</Text>
            </TouchableOpacity>
          )}

          {state.phase === 'listening' && (
            <View style={styles.listeningIndicator}>
              <Text style={styles.listeningText}>Listening...</Text>
            </View>
          )}
        </View>
      </SafeAreaView>
    </MicPermissionGate>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  progressText: {
    fontSize: 16,
    color: '#666666',
  },
  scoreText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A2E',
  },
  progressBarTrack: {
    height: 4,
    backgroundColor: '#F0F0F0',
    marginHorizontal: 20,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#4A90D9',
    borderRadius: 2,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  micButton: {
    alignItems: 'center',
    backgroundColor: '#4A90D9',
    paddingVertical: 24,
    paddingHorizontal: 48,
    borderRadius: 16,
    marginTop: 24,
  },
  micIcon: {
    fontSize: 48,
  },
  micText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    marginTop: 8,
  },
  listeningIndicator: {
    alignItems: 'center',
    marginTop: 24,
  },
  listeningText: {
    fontSize: 18,
    color: '#4A90D9',
    fontWeight: '600',
  },
});

export default GameScreen;
