import {useState, useEffect, useCallback} from 'react';
import {Platform, PermissionsAndroid, Linking, AppState} from 'react-native';

export type MicPermissionStatus =
  | 'granted'
  | 'denied'
  | 'blocked'
  | 'undetermined';

interface UseMicPermissionResult {
  status: MicPermissionStatus;
  requestPermission: () => Promise<boolean>;
  openSettings: () => void;
}

export function useMicPermission(): UseMicPermissionResult {
  const [status, setStatus] = useState<MicPermissionStatus>('undetermined');

  const checkPermission = useCallback(async () => {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.check(
        PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
      );
      setStatus(granted ? 'granted' : 'undetermined');
    } else {
      // iOS: permission status is checked via the native module
      // For now, start as undetermined; actual check happens on request
      // iOS doesn't have a pre-check API in pure RN
      setStatus('undetermined');
    }
  }, []);

  useEffect(() => {
    checkPermission();
  }, [checkPermission]);

  // Re-check on app resume (user may have changed settings)
  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextAppState => {
      if (nextAppState === 'active') {
        checkPermission();
      }
    });
    return () => subscription.remove();
  }, [checkPermission]);

  const requestPermission = useCallback(async (): Promise<boolean> => {
    if (Platform.OS === 'android') {
      const result = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
        {
          title: 'Microphone Permission',
          message:
            'VoiceGame needs access to your microphone to hear your spoken words during gameplay.',
          buttonPositive: 'Grant Access',
          buttonNegative: 'Not Now',
        },
      );

      if (result === PermissionsAndroid.RESULTS.GRANTED) {
        setStatus('granted');
        return true;
      } else if (result === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
        setStatus('blocked');
        return false;
      } else {
        setStatus('denied');
        return false;
      }
    } else {
      // iOS: the system handles the permission dialog automatically
      // when audio recording starts. We set to granted optimistically
      // and handle denial in the audio capture layer.
      setStatus('granted');
      return true;
    }
  }, []);

  const openSettings = useCallback(() => {
    Linking.openSettings();
  }, []);

  return {status, requestPermission, openSettings};
}
