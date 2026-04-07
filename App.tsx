import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider as PaperProvider, MD3LightTheme, MD3DarkTheme } from 'react-native-paper';
import RootNavigator from './src/navigation/RootNavigator';
import { useSettingsStore } from './src/store/settingsStore';

export default function App() {
  const isDarkMode = useSettingsStore((state) => state.isDarkMode);
  
  const paperTheme = isDarkMode 
    ? { ...MD3DarkTheme, colors: { ...MD3DarkTheme.colors, primary: '#bb86fc' } } 
    : { ...MD3LightTheme, colors: { ...MD3LightTheme.colors, primary: '#6200ee' } };

  return (
    <SafeAreaProvider>
      <PaperProvider theme={paperTheme}>
        <RootNavigator />
      </PaperProvider>
    </SafeAreaProvider>
  );
}
