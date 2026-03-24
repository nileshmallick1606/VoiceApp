package com.voicegame.audio;

import android.media.AudioFormat;
import android.media.AudioRecord;
import android.media.MediaRecorder;

import com.facebook.react.bridge.Arguments;
import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.WritableArray;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.modules.core.DeviceEventManagerModule;

import androidx.annotation.NonNull;

public class AudioCaptureModule extends ReactContextBaseJavaModule {
    private static final int SAMPLE_RATE = 16000;
    private static final int CHANNEL_CONFIG = AudioFormat.CHANNEL_IN_MONO;
    private static final int AUDIO_FORMAT = AudioFormat.ENCODING_PCM_16BIT;
    private static final int CLIP_DURATION_MS = 1000;
    private static final int CLIP_SAMPLES = SAMPLE_RATE * CLIP_DURATION_MS / 1000;
    private static final float MIN_AUDIO_LEVEL = 0.05f;
    private static final int SILENCE_TIMEOUT_MS = 4000;
    private static final int LEVEL_UPDATE_INTERVAL_MS = 100;

    private AudioRecord audioRecord;
    private boolean isListening = false;
    private Thread monitorThread;
    private long lastSpeechTime = 0;

    public AudioCaptureModule(ReactApplicationContext reactContext) {
        super(reactContext);
    }

    @NonNull
    @Override
    public String getName() {
        return "AudioCaptureModule";
    }

    @ReactMethod
    public void startListening() {
        if (isListening) return;

        int bufferSize = AudioRecord.getMinBufferSize(SAMPLE_RATE, CHANNEL_CONFIG, AUDIO_FORMAT);
        bufferSize = Math.max(bufferSize, SAMPLE_RATE * 2);

        audioRecord = new AudioRecord(
            MediaRecorder.AudioSource.MIC,
            SAMPLE_RATE,
            CHANNEL_CONFIG,
            AUDIO_FORMAT,
            bufferSize
        );

        audioRecord.startRecording();
        isListening = true;
        lastSpeechTime = System.currentTimeMillis();

        monitorThread = new Thread(() -> {
            short[] buffer = new short[SAMPLE_RATE / (1000 / LEVEL_UPDATE_INTERVAL_MS)];
            while (isListening) {
                int read = audioRecord.read(buffer, 0, buffer.length);
                if (read > 0) {
                    float rms = computeRMS(buffer, read);
                    float level = Math.min(rms / 32768f * 10f, 1.0f);

                    sendEvent("onAudioLevel", level);

                    if (level > MIN_AUDIO_LEVEL) {
                        lastSpeechTime = System.currentTimeMillis();
                    } else if (System.currentTimeMillis() - lastSpeechTime > SILENCE_TIMEOUT_MS) {
                        sendSilenceTimeout();
                        lastSpeechTime = System.currentTimeMillis();
                    }
                }
            }
        });
        monitorThread.start();
    }

    @ReactMethod
    public void stopListening() {
        isListening = false;
        if (audioRecord != null) {
            try {
                audioRecord.stop();
                audioRecord.release();
            } catch (Exception e) {
                // Ignore cleanup errors
            }
            audioRecord = null;
        }
    }

    @ReactMethod
    public void captureClip(Promise promise) {
        if (audioRecord == null || !isListening) {
            promise.reject("NOT_LISTENING", "Audio capture is not active");
            return;
        }

        new Thread(() -> {
            try {
                short[] clipBuffer = new short[CLIP_SAMPLES];
                int totalRead = 0;
                while (totalRead < CLIP_SAMPLES && isListening) {
                    int read = audioRecord.read(clipBuffer, totalRead, CLIP_SAMPLES - totalRead);
                    if (read > 0) {
                        totalRead += read;
                    }
                }

                WritableArray result = Arguments.createArray();
                for (int i = 0; i < totalRead; i++) {
                    result.pushDouble(clipBuffer[i] / 32768.0);
                }
                promise.resolve(result);
            } catch (Exception e) {
                promise.reject("CAPTURE_ERROR", e.getMessage());
            }
        }).start();
    }

    private float computeRMS(short[] buffer, int length) {
        long sum = 0;
        for (int i = 0; i < length; i++) {
            sum += (long) buffer[i] * buffer[i];
        }
        return (float) Math.sqrt((double) sum / length);
    }

    private void sendEvent(String eventName, float level) {
        WritableMap params = Arguments.createMap();
        params.putDouble("level", level);
        getReactApplicationContext()
            .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class)
            .emit(eventName, params);
    }

    private void sendSilenceTimeout() {
        getReactApplicationContext()
            .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class)
            .emit("onSilenceTimeout", null);
    }

    @ReactMethod
    public void addListener(String eventName) {
        // Required for NativeEventEmitter
    }

    @ReactMethod
    public void removeListeners(int count) {
        // Required for NativeEventEmitter
    }
}
