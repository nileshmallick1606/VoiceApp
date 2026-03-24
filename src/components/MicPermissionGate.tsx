import React from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {useMicPermission} from '../hooks/useMicPermission';

interface MicPermissionGateProps {
  children: React.ReactNode;
}

function MicPermissionGate({
  children,
}: MicPermissionGateProps): React.JSX.Element {
  const {status, requestPermission, openSettings} = useMicPermission();

  if (status === 'granted') {
    return <>{children}</>;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.icon}>🎙️</Text>
      <Text style={styles.title}>Microphone Access Needed</Text>
      <Text style={styles.description}>
        VoiceGame listens to your voice to recognize words during gameplay. We
        need microphone access to make the game work.
      </Text>

      {status === 'blocked' ? (
        <>
          <Text style={styles.blockedText}>
            You previously denied microphone access. Please enable it in your
            device settings to play.
          </Text>
          <TouchableOpacity
            style={styles.button}
            onPress={openSettings}
            activeOpacity={0.7}>
            <Text style={styles.buttonText}>Open Settings</Text>
          </TouchableOpacity>
        </>
      ) : (
        <TouchableOpacity
          style={styles.button}
          onPress={requestPermission}
          activeOpacity={0.7}>
          <Text style={styles.buttonText}>Grant Access</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    backgroundColor: '#FFFFFF',
  },
  icon: {
    fontSize: 64,
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1A1A2E',
    marginBottom: 16,
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
  },
  blockedText: {
    fontSize: 14,
    color: '#E74C3C',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  button: {
    backgroundColor: '#4A90D9',
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 12,
    minWidth: 200,
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});

export default MicPermissionGate;
