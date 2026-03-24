import React, {useState, useCallback} from 'react';
import {StyleSheet, Text, TouchableOpacity, View, Switch, StatusBar} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '../navigation/NavigationContext';
import StorageService from '../services/StorageService';

function SettingsScreen(): React.JSX.Element {
  const {navigate} = useNavigation();
  const storage = StorageService.getInstance();

  const [soundEnabled, setSoundEnabled] = useState(
    () => storage.getSettings().soundEnabled,
  );

  const handleSoundToggle = useCallback(
    (value: boolean) => {
      setSoundEnabled(value);
      storage.updateSettings({soundEnabled: value});
    },
    [storage],
  );

  const handleReplayTutorial = useCallback(() => {
    storage.updateSettings({tutorialSeen: false});
    navigate('game');
  }, [storage, navigate]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigate('home')}
          activeOpacity={0.7}>
          <Text style={styles.backText}>Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={styles.headerPlaceholder} />
      </View>

      <View style={styles.content}>
        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>Sound</Text>
            <Text style={styles.settingDescription}>
              Enable game sound effects
            </Text>
          </View>
          <Switch
            value={soundEnabled}
            onValueChange={handleSoundToggle}
            trackColor={{false: '#DDDDDD', true: '#4A90D9'}}
            thumbColor="#FFFFFF"
          />
        </View>

        <TouchableOpacity
          style={styles.settingRow}
          onPress={handleReplayTutorial}
          activeOpacity={0.7}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>Replay Tutorial</Text>
            <Text style={styles.settingDescription}>
              Show the tutorial again on next game
            </Text>
          </View>
        </TouchableOpacity>

        <View style={styles.aboutSection}>
          <Text style={styles.aboutTitle}>About</Text>
          <Text style={styles.aboutText}>VoiceGame v0.0.1</Text>
          <Text style={styles.aboutText}>
            Speak words and score points! An offline voice recognition game.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
  },
  backText: {
    fontSize: 18,
    color: '#4A90D9',
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1A1A2E',
  },
  headerPlaceholder: {
    width: 40,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  settingInfo: {
    flex: 1,
    marginRight: 16,
  },
  settingLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A2E',
  },
  settingDescription: {
    fontSize: 14,
    color: '#999999',
    marginTop: 4,
  },
  aboutSection: {
    marginTop: 48,
    alignItems: 'center',
  },
  aboutTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#999999',
    marginBottom: 8,
  },
  aboutText: {
    fontSize: 14,
    color: '#BBBBBB',
    textAlign: 'center',
    marginBottom: 4,
  },
});

export default SettingsScreen;
