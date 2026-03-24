import React, {useState, useCallback} from 'react';
import {StyleSheet, Text, TouchableOpacity, View, Modal} from 'react-native';
import TutorialStep from './TutorialStep';
import StorageService from '../services/StorageService';

const STEPS = [
  {
    icon: '👆',
    title: 'Tap to Start',
    description:
      'When you see a word on screen, tap the microphone button to start listening. The game will capture your voice.',
  },
  {
    icon: '🗣️',
    title: 'Speak Clearly',
    description:
      'Say the displayed word clearly into your device microphone. Speak at a normal volume in a quiet environment for best results.',
  },
  {
    icon: '⭐',
    title: 'Score Points',
    description:
      'Each correctly recognized word earns 1 point. If the game doesn\'t catch your word, no worries — just try again! Complete 10 words per round.',
  },
];

interface TutorialOverlayProps {
  onDismiss: () => void;
}

function TutorialOverlay({onDismiss}: TutorialOverlayProps): React.JSX.Element | null {
  const [currentStep, setCurrentStep] = useState(0);
  const [visible, setVisible] = useState(
    () => !StorageService.getInstance().hasTutorialBeenSeen(),
  );

  const handleDismiss = useCallback(() => {
    StorageService.getInstance().setTutorialSeen();
    setVisible(false);
    onDismiss();
  }, [onDismiss]);

  const handleNext = useCallback(() => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      handleDismiss();
    }
  }, [currentStep, handleDismiss]);

  if (!visible) {
    return null;
  }

  const step = STEPS[currentStep];
  const isLastStep = currentStep === STEPS.length - 1;

  return (
    <Modal transparent animationType="fade" visible={visible}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <TutorialStep
            icon={step.icon}
            title={step.title}
            description={step.description}
          />

          <View style={styles.dots}>
            {STEPS.map((_, i) => (
              <View
                key={i}
                style={[styles.dot, i === currentStep && styles.activeDot]}
              />
            ))}
          </View>

          <View style={styles.buttons}>
            <TouchableOpacity
              style={styles.skipButton}
              onPress={handleDismiss}
              activeOpacity={0.7}>
              <Text style={styles.skipText}>Skip</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.nextButton}
              onPress={handleNext}
              activeOpacity={0.7}>
              <Text style={styles.nextText}>
                {isLastStep ? 'Got it!' : 'Next'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 32,
    width: '100%',
    maxWidth: 400,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginVertical: 24,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#DDDDDD',
    marginHorizontal: 4,
  },
  activeDot: {
    backgroundColor: '#4A90D9',
    width: 24,
  },
  buttons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  skipButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  skipText: {
    fontSize: 16,
    color: '#999999',
  },
  nextButton: {
    backgroundColor: '#4A90D9',
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 8,
  },
  nextText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});

export default TutorialOverlay;
