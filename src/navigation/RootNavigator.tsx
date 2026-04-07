import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSettingsStore } from '../store/settingsStore';

import HomeScreen from '../features/home/HomeScreen';
import DownloadsScreen from '../features/downloads/DownloadsScreen';
import LibraryScreen from '../features/library/LibraryScreen';
import SettingsScreen from '../features/settings/SettingsScreen';

const Tab = createBottomTabNavigator();

export default function RootNavigator() {
  const isDarkMode = useSettingsStore(state => state.isDarkMode);

  return (
    <NavigationContainer theme={isDarkMode ? DarkTheme : DefaultTheme}>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          tabBarIcon: ({ color, size }) => {
            let iconName: any = 'home';
            if (route.name === 'Home') iconName = 'home';
            else if (route.name === 'Downloads') iconName = 'download-multiple';
            else if (route.name === 'Library') iconName = 'video-box';
            else if (route.name === 'Settings') iconName = 'cog';
            
            return <MaterialCommunityIcons name={iconName} size={size} color={color} />;
          },
          tabBarActiveTintColor: '#6200ee',
          tabBarInactiveTintColor: 'gray',
        })}
      >
        <Tab.Screen name="Home" component={HomeScreen} options={{ title: 'Downloader' }} />
        <Tab.Screen name="Downloads" component={DownloadsScreen} options={{ title: 'Active' }} />
        <Tab.Screen name="Library" component={LibraryScreen} options={{ title: 'Library' }} />
        <Tab.Screen name="Settings" component={SettingsScreen} options={{ title: 'Settings' }} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
