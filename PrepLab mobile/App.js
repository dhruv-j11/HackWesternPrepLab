import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { View, ActivityIndicator, Text, Platform } from 'react-native';
import { loadFonts, FONTS } from './src/utils/fonts';
import HomeScreen from './src/screens/HomeScreen';
import InterviewScreen from './src/screens/InterviewScreen';
import ResultsScreen from './src/screens/ResultsScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  const [fontsLoaded, setFontsLoaded] = useState(false);

  useEffect(() => {
    async function prepare() {
      try {
        const loaded = await loadFonts();
        setFontsLoaded(true);
        if (!loaded) {
          console.warn('Fonts failed to load, using system fonts');
        }
      } catch (error) {
        console.warn('Font loading error:', error);
        setFontsLoaded(true); // Continue even if fonts fail - use system fonts
      }
    }
    prepare();
  }, []);

  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#ffffff' }}>
        <ActivityIndicator size="large" color="#6366f1" />
        <Text style={{ marginTop: 10, color: '#64748b' }}>Loading fonts...</Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      <StatusBar style="auto" />
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerStyle: {
            backgroundColor: '#6366f1',
          },
          headerTintColor: '#fff',
          headerTitleStyle: {
            fontFamily: Platform.select({ ios: FONTS.bold, android: 'sans-serif', default: FONTS.bold }),
            fontWeight: Platform.select({ ios: '700', android: '700', default: '700' }),
            fontSize: 18,
          },
        }}
      >
        <Stack.Screen 
          name="Home" 
          component={HomeScreen}
          options={{ title: 'PrepLab' }}
        />
        <Stack.Screen 
          name="Interview" 
          component={InterviewScreen}
          options={{ title: 'Interview Practice' }}
        />
        <Stack.Screen 
          name="Results" 
          component={ResultsScreen}
          options={{ title: 'Interview Results' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

