import {
  CONFIDENCE_THRESHOLD,
  SILENCE_TIMEOUT_MS,
  MIN_AUDIO_LEVEL,
  AUDIO_SAMPLE_RATE,
  AUDIO_CLIP_DURATION_MS,
  AUDIO_CLIP_SAMPLES,
  WORDS_PER_ROUND,
  FEEDBACK_DISPLAY_MS,
} from '../src/constants/config';

describe('Config Constants', () => {
  test('CONFIDENCE_THRESHOLD is between 0 and 1', () => {
    expect(CONFIDENCE_THRESHOLD).toBeGreaterThan(0);
    expect(CONFIDENCE_THRESHOLD).toBeLessThanOrEqual(1);
  });

  test('SILENCE_TIMEOUT_MS is positive', () => {
    expect(SILENCE_TIMEOUT_MS).toBeGreaterThan(0);
  });

  test('MIN_AUDIO_LEVEL is positive and less than 1', () => {
    expect(MIN_AUDIO_LEVEL).toBeGreaterThan(0);
    expect(MIN_AUDIO_LEVEL).toBeLessThan(1);
  });

  test('AUDIO_SAMPLE_RATE is 16000 (required for speech commands model)', () => {
    expect(AUDIO_SAMPLE_RATE).toBe(16000);
  });

  test('AUDIO_CLIP_DURATION_MS is 1000 (1 second)', () => {
    expect(AUDIO_CLIP_DURATION_MS).toBe(1000);
  });

  test('AUDIO_CLIP_SAMPLES equals SAMPLE_RATE * DURATION_S', () => {
    expect(AUDIO_CLIP_SAMPLES).toBe(
      AUDIO_SAMPLE_RATE * (AUDIO_CLIP_DURATION_MS / 1000),
    );
  });

  test('WORDS_PER_ROUND is 10', () => {
    expect(WORDS_PER_ROUND).toBe(10);
  });

  test('FEEDBACK_DISPLAY_MS is positive', () => {
    expect(FEEDBACK_DISPLAY_MS).toBeGreaterThan(0);
  });
});
