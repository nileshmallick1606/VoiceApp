import {NativeModules} from 'react-native';

const {AudioCaptureModule} = NativeModules;

class MFCCProcessor {
  private static instance: MFCCProcessor;

  static getInstance(): MFCCProcessor {
    if (!MFCCProcessor.instance) {
      MFCCProcessor.instance = new MFCCProcessor();
    }
    return MFCCProcessor.instance;
  }

  async extractFeatures(audioSamples: Float32Array): Promise<number[][]> {
    if (!AudioCaptureModule?.processMFCC) {
      throw new Error('MFCC processing is not available on this platform');
    }
    const samplesArray = Array.from(audioSamples);
    const mfcc: number[][] = await AudioCaptureModule.processMFCC(samplesArray);
    return mfcc;
  }
}

export default MFCCProcessor;
