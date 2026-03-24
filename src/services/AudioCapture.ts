import {NativeModules, NativeEventEmitter, Platform} from 'react-native';

const {AudioCaptureModule} = NativeModules;

type AudioLevelCallback = (level: number) => void;
type SilenceTimeoutCallback = () => void;

class AudioCapture {
  private static instance: AudioCapture;
  private emitter: NativeEventEmitter | null = null;
  private audioLevelListeners: AudioLevelCallback[] = [];
  private silenceTimeoutListeners: SilenceTimeoutCallback[] = [];
  private isListening = false;

  private constructor() {
    if (AudioCaptureModule) {
      this.emitter = new NativeEventEmitter(AudioCaptureModule);
    }
  }

  static getInstance(): AudioCapture {
    if (!AudioCapture.instance) {
      AudioCapture.instance = new AudioCapture();
    }
    return AudioCapture.instance;
  }

  startListening(): void {
    if (this.isListening || !AudioCaptureModule) {
      return;
    }
    this.isListening = true;

    this.emitter?.addListener('onAudioLevel', (event: {level: number}) => {
      this.audioLevelListeners.forEach(cb => cb(event.level));
    });

    this.emitter?.addListener('onSilenceTimeout', () => {
      this.silenceTimeoutListeners.forEach(cb => cb());
    });

    AudioCaptureModule.startListening();
  }

  stopListening(): void {
    if (!this.isListening || !AudioCaptureModule) {
      return;
    }
    this.isListening = false;
    AudioCaptureModule.stopListening();
    this.emitter?.removeAllListeners('onAudioLevel');
    this.emitter?.removeAllListeners('onSilenceTimeout');
  }

  async captureClip(): Promise<Float32Array> {
    if (!AudioCaptureModule) {
      throw new Error('AudioCaptureModule is not available');
    }
    const samples: number[] = await AudioCaptureModule.captureClip();
    return new Float32Array(samples);
  }

  onAudioLevel(callback: AudioLevelCallback): () => void {
    this.audioLevelListeners.push(callback);
    return () => {
      this.audioLevelListeners = this.audioLevelListeners.filter(
        cb => cb !== callback,
      );
    };
  }

  onSilenceTimeout(callback: SilenceTimeoutCallback): () => void {
    this.silenceTimeoutListeners.push(callback);
    return () => {
      this.silenceTimeoutListeners = this.silenceTimeoutListeners.filter(
        cb => cb !== callback,
      );
    };
  }

  getIsListening(): boolean {
    return this.isListening;
  }
}

export default AudioCapture;
