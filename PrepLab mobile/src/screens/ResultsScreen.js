import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

export default function ResultsScreen({ route, navigation }) {
  const { analysis } = route.params || {};

  const getStressColor = (level) => {
    if (!level) return '#6b7280';
    const levelStr = level.level || level;
    switch (levelStr) {
      case 'high':
        return '#ef4444';
      case 'moderate':
        return '#f59e0b';
      case 'low':
        return '#10b981';
      default:
        return '#6366f1';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#6366f1', '#8b5cf6']}
        style={styles.gradient}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <Text style={styles.title}>Interview Results</Text>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Session Summary</Text>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Questions Answered:</Text>
              <Text style={styles.summaryValue}>
                {analysis?.questionsAnswered || 0}
              </Text>
            </View>
          </View>

          {analysis?.averagePulse && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Vital Signs</Text>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Average Pulse Rate:</Text>
                <Text style={styles.summaryValue}>
                  {analysis.averagePulse} bpm
                </Text>
              </View>
              {analysis.averageBreathing && (
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Average Breathing Rate:</Text>
                  <Text style={styles.summaryValue}>
                    {analysis.averageBreathing} bpm
                  </Text>
                </View>
              )}
            </View>
          )}

          {analysis?.finalStressLevel && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Stress Level</Text>
              <View style={styles.stressContainer}>
                <View
                  style={[
                    styles.stressIndicator,
                    { backgroundColor: getStressColor(analysis.finalStressLevel) },
                  ]}
                >
                  <Text style={styles.stressText}>
                    {analysis.finalStressLevel.level || analysis.finalStressLevel}
                  </Text>
                </View>
                {analysis.finalStressLevel.recommendation && (
                  <Text style={styles.recommendation}>
                    {analysis.finalStressLevel.recommendation}
                  </Text>
                )}
              </View>
            </View>
          )}

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Tips for Improvement</Text>
            <Text style={styles.tipText}>
              • Practice deep breathing exercises before interviews
            </Text>
            <Text style={styles.tipText}>
              • Reduce filler words by pausing instead of saying "um" or "uh"
            </Text>
            <Text style={styles.tipText}>
              • Maintain eye contact and confident body language
            </Text>
            <Text style={styles.tipText}>
              • Practice your answers to common interview questions
            </Text>
            <Text style={styles.tipText}>
              • Record yourself to identify areas for improvement
            </Text>
          </View>

          <TouchableOpacity
            style={styles.button}
            onPress={() => navigation.navigate('Home')}
          >
            <Text style={styles.buttonText}>Practice Again</Text>
          </TouchableOpacity>
        </ScrollView>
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
  scrollContent: {
    padding: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 30,
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 15,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  summaryLabel: {
    fontSize: 16,
    color: '#6b7280',
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  stressContainer: {
    alignItems: 'center',
  },
  stressIndicator: {
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
    marginBottom: 15,
  },
  stressText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    textTransform: 'capitalize',
  },
  recommendation: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  tipText: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 8,
    lineHeight: 20,
  },
  button: {
    backgroundColor: '#fff',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 20,
  },
  buttonText: {
    color: '#6366f1',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

