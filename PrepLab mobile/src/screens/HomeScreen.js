import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

export default function HomeScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#6366f1', '#8b5cf6', '#ec4899']}
        style={styles.gradient}
      >
        <View style={styles.content}>
          <Text style={styles.title}>PrepLab</Text>
          <Text style={styles.subtitle}>
            Master your interview skills with AI-powered practice
          </Text>
          
          <View style={styles.features}>
            <Text style={styles.featureText}>✓ Real-time facial analysis</Text>
            <Text style={styles.featureText}>✓ Speech pattern detection</Text>
            <Text style={styles.featureText}>✓ Pulse & breathing rate</Text>
            <Text style={styles.featureText}>✓ Tone & filler word analysis</Text>
          </View>

          <TouchableOpacity
            style={styles.startButton}
            onPress={() => navigation.navigate('Interview')}
          >
            <Text style={styles.startButtonText}>Start Practice Interview</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 18,
    color: '#fff',
    textAlign: 'center',
    marginBottom: 40,
    opacity: 0.9,
  },
  features: {
    marginBottom: 50,
    alignItems: 'flex-start',
  },
  featureText: {
    fontSize: 16,
    color: '#fff',
    marginBottom: 10,
    opacity: 0.95,
  },
  startButton: {
    backgroundColor: '#fff',
    paddingHorizontal: 40,
    paddingVertical: 15,
    borderRadius: 30,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  startButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#6366f1',
  },
});

