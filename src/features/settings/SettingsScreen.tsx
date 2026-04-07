import React from 'react';
import { View, StyleSheet } from 'react-native';
import { List, Switch, useTheme } from 'react-native-paper';
import { useSettingsStore } from '../../store/settingsStore';

export default function SettingsScreen() {
  const isDarkMode = useSettingsStore(state => state.isDarkMode);
  const toggleDarkMode = useSettingsStore(state => state.toggleDarkMode);
  const theme = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <List.Section>
        <List.Subheader>General</List.Subheader>
        <List.Item
          title="Dark Mode"
          left={props => <List.Icon {...props} icon="theme-light-dark" />}
          right={() => <Switch value={isDarkMode} onValueChange={toggleDarkMode} />}
        />
        <List.Item
          title="Storage Limit"
          description="5 GB (Coming Soon)"
          left={props => <List.Icon {...props} icon="database" />}
        />
      </List.Section>

      <List.Section>
        <List.Subheader>Providers</List.Subheader>
        <List.Item
          title="Mock Private Source"
          description="Enabled"
          left={props => <List.Icon {...props} icon="api" />}
        />
      </List.Section>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 }
});
