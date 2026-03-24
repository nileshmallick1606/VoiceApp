import AudioCapture from './AudioCapture';
import MFCCProcessor from './MFCCProcessor';
import ModelInference from './ModelInference';
import {MIN_AUDIO_LEVEL} from '../constants/config';
import type {RecognitionResult} from '../types';

type ResultCallback = (result: RecognitionResult) => void;
type SilenceCallback = () => void;
type AudioLevelCallback = (level: number) => void;

class SpeechRecognition {
  private static instance: SpeechRecognition;
  private audioCapture: AudioCapture;
  private mfccProcessor: MFCCProcessor;
  private modelInference: ModelInference;
  private resultCallbacks: ResultCallback[] = [];
  private silenceCallbacks: SilenceCallback[] = [];
  private audioLevelCallbacks: AudioLevelCallback[] = [];
  private isProcessing = false;
  private cleanupFns: (() => void)[] = [];

  private constructor() {
    this.audioCapture = AudioCapture.getInstance();
    this.mfccProcessor = MFCCProcessor.getInstance();
    this.modelInference = ModelInference.getInstance();
  }

  static getInstance(): SpeechRecognition {
    if (!SpeechRecognition.instance) {
      SpeechRecognition.instance = new SpeechRecognition();
    }
    return SpeechRecognition.instance;
  }

  startRecognition(): void {
    if (!this.modelInference.isModelLoaded()) {
      this.emitResult({
        status: 'error',
        error: 'Model not loaded',
      });
      return;
    }

    const levelCleanup = this.audioCapture.onAudioLevel(level => {
      this.audioLevelCallbacks.forEach(cb => cb(level));

      if (level > MIN_AUDIO_LEVEL && !this.isProcessing) {
        this.processRecognition();
      }
    });

    const silenceCleanup = this.audioCapture.onSilenceTimeout(() => {
      this.silenceCallbacks.forEach(cb => cb());
    });

    this.cleanupFns.push(levelCleanup, silenceCleanup);
    this.audioCapture.startListening();
  }

  stopRecognition(): void {
    this.audioCapture.stopListening();
    this.cleanupFns.forEach(fn => fn());
    this.cleanupFns = [];
    this.isProcessing = false;
  }

  onResult(callback: ResultCallback): () => void {
    this.resultCallbacks.push(callback);
    return () => {
      this.resultCallbacks = this.resultCallbacks.filter(
        cb => cb !== callback,
      );
    };
  }

  onSilenceTimeout(callback: SilenceCallback): () => void {
    this.silenceCallbacks.push(callback);
    return () => {
      this.silenceCallbacks = this.silenceCallbacks.filter(
        cb => cb !== callback,
      );
    };
  }

  onAudioLevel(callback: AudioLevelCallback): () => void {
    this.audioLevelCallbacks.push(callback);
    return () => {
      this.audioLevelCallbacks = this.audioLevelCallbacks.filter(
        cb => cb !== callback,
      );
    };
  }

  private async processRecognition(): Promise<void> {
    if (this.isProcessing) {
      return;
    }
    this.isProcessing = true;

    try {
      const samples = await this.audioCapture.captureClip();
      const mfcc = await this.mfccProcessor.extractFeatures(samples);
      const prediction = await this.modelInference.predict(mfcc);

      if (prediction.isAboveThreshold) {
        this.emitResult({
          status: 'matched',
          word: prediction.word,
          confidence: prediction.confidence,
        });
      } else {
        this.emitResult({
          status: 'rejected',
          confidence: prediction.confidence,
        });
      }
    } catch (error) {
      this.emitResult({
        status: 'error',
        error: error instanceof Error ? error.message : String(error),
      });
    } finally {
      this.isProcessing = false;
    }
  }

  private emitResult(result: RecognitionResult): void {
    this.resultCallbacks.forEach(cb => cb(result));
  }
}

export default SpeechRecognition;
