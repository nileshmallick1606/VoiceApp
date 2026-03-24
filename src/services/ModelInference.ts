import {NativeModules} from 'react-native';
import {CONFIDENCE_THRESHOLD} from '../constants/config';
import type {PredictionResult} from '../types';

const {TFLiteModule} = NativeModules;

class ModelInference {
  private static instance: ModelInference;
  private modelLoaded = false;

  static getInstance(): ModelInference {
    if (!ModelInference.instance) {
      ModelInference.instance = new ModelInference();
    }
    return ModelInference.instance;
  }

  async loadModel(): Promise<boolean> {
    if (!TFLiteModule) {
      console.warn('TFLiteModule not available — running in mock mode');
      this.modelLoaded = true;
      return true;
    }
    try {
      const result = await TFLiteModule.loadModel();
      this.modelLoaded = result;
      return result;
    } catch (error) {
      console.error('Failed to load TFLite model:', error);
      this.modelLoaded = false;
      return false;
    }
  }

  isModelLoaded(): boolean {
    return this.modelLoaded;
  }

  async predict(mfccFeatures: number[][]): Promise<PredictionResult> {
    if (!this.modelLoaded) {
      throw new Error('Model not loaded. Call loadModel() first.');
    }

    if (!TFLiteModule) {
      // Mock mode for development/testing
      return {
        word: 'unknown',
        confidence: 0,
        isAboveThreshold: false,
      };
    }

    try {
      const result = await TFLiteModule.runInference(mfccFeatures);
      const confidence = result.confidence as number;
      return {
        word: result.word as string,
        confidence,
        isAboveThreshold: confidence >= CONFIDENCE_THRESHOLD,
      };
    } catch (error) {
      throw new Error(
        `Inference failed: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }
}

export default ModelInference;
