import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system/legacy';
import * as Speech from 'expo-speech';
import { ScrollView } from 'react-native';
import { FONTS } from '../utils/fonts';
import facialRecognitionService from '../services/facialRecognition';
import speechAnalysisService from '../services/speechAnalysis';
import elevenLabsService from '../services/elevenlabs';
import googleHomeService from '../services/googleHome';
import speechToTextService from '../services/speechToText';
import geminiService from '../services/gemini';
import { arrayBufferToBase64 } from '../utils/base64';

const INTERVIEW_QUESTIONS = [
  "Tell me about yourself.",
  "What are your greatest strengths?",
  "Why do you want this position?",
  "Where do you see yourself in 5 years?",
  "What is your biggest weakness?",
];

export default function InterviewScreen({ navigation }) {
  const [permission, requestPermission] = useCameraPermissions();
  const [audioPermission, setAudioPermission] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [recording, setRecording] = useState(null);
  const [pulseRate, setPulseRate] = useState(null);
  const [breathingRate, setBreathingRate] = useState(null);
  const [stressLevel, setStressLevel] = useState(null);
  const [transcript, setTranscript] = useState('');
  const [isPlayingQuestion, setIsPlayingQuestion] = useState(false);
  const [analysisData, setAnalysisData] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [recordingStartTime, setRecordingStartTime] = useState(null);
  
  const cameraRef = useRef(null);
  const recordingRef = useRef(null);
  const analysisIntervalRef = useRef(null);
  const soundRef = useRef(null);

  useEffect(() => {
    (async () => {
      const { status } = await Audio.requestPermissionsAsync();
      setAudioPermission(status === 'granted');
    })();
  }, []);

  useEffect(() => {
    if (isRecording) {
      startAnalysis();
    } else {
      stopAnalysis();
    }
    
    // Cleanup on unmount
    return () => {
      stopAnalysis();
    };
  }, [isRecording]);

  const startAnalysis = () => {
    // Clear any existing interval
    if (analysisIntervalRef.current) {
      clearInterval(analysisIntervalRef.current);
    }

    // Start periodic facial analysis - only show data when actually detected
    analysisIntervalRef.current = setInterval(async () => {
      if (isRecording && cameraRef.current) {
        try {
          // Try to capture frame for real analysis
          let faces = [];
          let frameData = null;
          
          try {
            // Attempt to get frame data from camera
            // Note: CameraView doesn't expose frame data directly in Expo Go
            // In a production build with react-native-vision-camera, you'd use frame processors
            faces = await facialRecognitionService.detectFaces(null);
          } catch (error) {
            console.warn('Face detection error:', error);
            faces = await facialRecognitionService.detectFaces(null);
          }
          
          // Always try to detect faces and calculate metrics
          if (faces && faces.length > 0) {
            // Try to get video element for web-based vital signs detection
            let videoElement = null;
            if (Platform.OS === 'web' && cameraRef.current) {
              try {
                // For web, try to access the underlying video element
                videoElement = cameraRef.current;
              } catch (e) {
                console.warn('Could not access video element:', e);
              }
            }
            
            const pulse = await facialRecognitionService.calculatePulseRate(faces, frameData, videoElement);
            const breathing = await facialRecognitionService.calculateBreathingRate(faces, videoElement);
            
            // Update pulse if we got a valid reading
            if (pulse !== null && pulse > 0 && pulse < 200) {
              setPulseRate(pulse);
            }
            
            // Update breathing if we got a valid reading
            if (breathing !== null && breathing > 0 && breathing < 40) {
              setBreathingRate(breathing);
            }
            
            // Calculate stress level if we have both metrics
            if (pulse && breathing) {
              const stress = facialRecognitionService.analyzeStressLevel(pulse, breathing);
              if (stress) {
                setStressLevel(stress);
              }
            }
          } else {
            // No face detected - clear metrics after a delay
            // This prevents showing stale data
            setTimeout(() => {
              if (!isRecording) {
                setPulseRate(null);
                setBreathingRate(null);
                setStressLevel(null);
              }
            }, 5000);
          }
        } catch (error) {
          console.error('Analysis error:', error);
        }
      }
    }, 3000); // Analyze every 3 seconds for more stable readings
  };

  const stopAnalysis = () => {
    if (analysisIntervalRef.current) {
      clearInterval(analysisIntervalRef.current);
      analysisIntervalRef.current = null;
    }
  };

  const playQuestion = async () => {
    if (currentQuestion >= INTERVIEW_QUESTIONS.length) {
      Alert.alert('Complete', 'You have answered all questions!');
      finishInterview();
      return;
    }

    setIsPlayingQuestion(true);
    const question = INTERVIEW_QUESTIONS[currentQuestion];

    // Clean up previous sound if any
    if (soundRef.current) {
      await soundRef.current.unloadAsync();
      soundRef.current = null;
    }

    try {
      // Try to use ElevenLabs for voice synthesis
      const audioData = await elevenLabsService.generateSpeech(question);
      
      // Convert ArrayBuffer to base64 and create data URI for direct playback
      const base64Audio = arrayBufferToBase64(audioData);
      const dataUri = `data:audio/mpeg;base64,${base64Audio}`;
      
      // Configure audio mode for playback
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
      });
      
      // Play the audio directly from data URI (works in React Native)
      const { sound } = await Audio.Sound.createAsync(
        { uri: dataUri },
        { 
          shouldPlay: true,
          volume: 1.0,
        }
      );

      soundRef.current = sound;

      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.didJustFinish || status.error) {
          setIsPlayingQuestion(false);
          sound.unloadAsync().catch(console.error);
          soundRef.current = null;
        }
      });
      
    } catch (error) {
      console.error('ElevenLabs error, using fallback:', error);
      setIsPlayingQuestion(false);
      // Fallback to device TTS
      Speech.speak(question, {
        language: 'en-US',
        pitch: 1.0,
        rate: 0.9,
        onDone: () => setIsPlayingQuestion(false),
        onError: () => setIsPlayingQuestion(false),
      });
    }
  };

  const startRecording = async () => {
    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
      });

      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      
      setRecording(recording);
      setIsRecording(true);
      setRecordingStartTime(Date.now());
      recordingRef.current = recording;
    } catch (error) {
      console.error('Failed to start recording', error);
      Alert.alert('Error', 'Failed to start recording. Please check microphone permissions.');
    }
  };

  const stopRecording = async () => {
    if (!recording) return;

    setIsRecording(false);
    setIsAnalyzing(true);
    
    try {
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      const recordingDuration = recordingStartTime ? (Date.now() - recordingStartTime) / 1000 : 0;
      
      // Transcribe audio using AssemblyAI (PRIMARY) - NO MOCK DATA
      let transcriptText = null;
      try {
        transcriptText = await speechToTextService.transcribeAudio(uri);
        
        // Validate transcript
        if (!transcriptText || typeof transcriptText !== 'string') {
          throw new Error('Transcription returned invalid result');
        }
        
        if (transcriptText.trim().length === 0) {
          throw new Error('Transcription returned empty text');
        }
        
        setTranscript(transcriptText);
        console.log('✅ Transcription successful:', transcriptText.substring(0, 50) + '...');
      } catch (error) {
        console.error('Transcription error:', error);
        const errorMessage = error.message || 'Unknown error occurred';
        
        // Provide helpful error messages
        let userMessage = 'Failed to transcribe your response. ';
        if (errorMessage.includes('API key') || errorMessage.includes('not configured')) {
          userMessage += 'Please add EXPO_PUBLIC_ASSEMBLYAI_API_KEY to your .env file.';
        } else if (errorMessage.includes('timeout')) {
          userMessage += 'The transcription took too long. Please try again with a shorter recording.';
        } else if (errorMessage.includes('upload')) {
          userMessage += 'Failed to upload audio file. Please check your internet connection.';
        } else {
          userMessage += 'Please check your AssemblyAI API key and try again.';
        }
        
        Alert.alert('Transcription Error', userMessage, [{ text: 'OK' }]);
        setIsAnalyzing(false);
        return;
      }
      
      // Analyze the speech - only if we have a real transcript
      if (!transcriptText || transcriptText.trim().length === 0) {
        Alert.alert(
          'No Speech Detected',
          'No speech was detected in your recording. Please try again.',
          [{ text: 'OK' }]
        );
        setIsAnalyzing(false);
        return;
      }

      const analysis = speechAnalysisService.analyzeTranscript(transcriptText);
      
      // Analyze actual audio for tone (with error handling)
      let toneAnalysis = {
        tone: 'neutral',
        pace: null,
        energy: null,
        pitch: null,
      };
      
      try {
        const audioAnalysisService = require('../services/audioAnalysis').default;
        const audioAnalysis = await audioAnalysisService.analyzeAudio(uri, recordingDuration);
        if (audioAnalysis) {
          toneAnalysis = {
            tone: audioAnalysis.tone || 'neutral',
            pace: audioAnalysis.pace,
            energy: audioAnalysis.energy,
            pitch: audioAnalysis.pitch,
          };
        }
      } catch (audioError) {
        console.warn('Audio analysis failed, using defaults:', audioError.message);
        // Use transcript-based tone analysis as fallback
        toneAnalysis.tone = analysis.tone || 'neutral';
      }
      
      // Get AI-powered feedback from Gemini - ONLY if we have real data
      const question = INTERVIEW_QUESTIONS[currentQuestion];
      const avgPulse = facialRecognitionService.getAveragePulse();
      const avgBreathing = facialRecognitionService.getAverageBreathing();
      
      // Only include vital signs if we actually detected them
      const metrics = {
        ...analysis,
        ...toneAnalysis,
        duration: recordingDuration,
        transcript: transcriptText,
      };

      // Only add vital signs if we have real data
      if (avgPulse && avgPulse > 0) {
        metrics.pulseRate = avgPulse;
      }
      if (avgBreathing && avgBreathing > 0) {
        metrics.breathingRate = avgBreathing;
      }
      if (stressLevel) {
        metrics.stressLevel = stressLevel;
      }
      
      // Give Gemini time to analyze - use Promise.race with timeout
      let aiFeedback = null;
      try {
        const analysisPromise = geminiService.analyzeInterviewResponse(
          transcriptText,
          question,
          metrics
        );
        
        const timeoutPromise = new Promise((resolve) => {
          setTimeout(() => {
            resolve({
              strengths: ['Analysis taking longer than expected'],
              improvements: [],
              specificAdvice: [],
              score: 75,
              summary: 'Analysis timeout. Using basic feedback based on your transcript.',
              physiologicalInsights: '',
              contentAnalysis: 'Your response was transcribed successfully. Continue practicing to improve.',
              communicationAnalysis: 'Speech analysis completed. Review your transcript above.',
              confidenceAnalysis: 'Confidence analysis available after full processing.',
            });
          }, 30000); // 30 second timeout
        });
        
        aiFeedback = await Promise.race([analysisPromise, timeoutPromise]);
        
        // Validate aiFeedback
        if (!aiFeedback) {
          throw new Error('AI feedback returned null');
        }
      } catch (geminiError) {
        console.error('Gemini analysis error:', geminiError);
        // Use fallback feedback
        aiFeedback = {
          strengths: ['Your response was successfully transcribed'],
          improvements: ['Continue practicing to improve your interview skills'],
          specificAdvice: ['Review your transcript and practice speaking more clearly'],
          score: 70,
          summary: 'Basic analysis completed. AI feedback unavailable.',
          physiologicalInsights: 'Physiological data analysis unavailable.',
          contentAnalysis: 'Your response was transcribed. Review it above.',
          communicationAnalysis: 'Basic speech analysis completed.',
          confidenceAnalysis: 'Confidence analysis unavailable.',
        };
      }

      // Combine feedback with physiological insights
      const combinedFeedback = [];
      
      // Add physiological insights first if available
      if (aiFeedback.physiologicalInsights) {
        combinedFeedback.push({
          type: 'info',
          message: `📊 ${aiFeedback.physiologicalInsights}`,
        });
      }
      
      // Add strengths
      if (aiFeedback.strengths && aiFeedback.strengths.length > 0) {
        aiFeedback.strengths.forEach(strength => {
          combinedFeedback.push({
            type: 'success',
            message: `✓ ${strength}`,
          });
        });
      }
      
      // Add improvements
      if (aiFeedback.improvements && aiFeedback.improvements.length > 0) {
        aiFeedback.improvements.forEach(improvement => {
          combinedFeedback.push({
            type: 'warning',
            message: `⚠ ${improvement}`,
          });
        });
      }
      
      // Add specific advice
      if (aiFeedback.specificAdvice && aiFeedback.specificAdvice.length > 0) {
        aiFeedback.specificAdvice.forEach(advice => {
          combinedFeedback.push({
            type: 'info',
            message: `💡 ${advice}`,
          });
        });
      }
      
      // If no feedback, add default
      if (combinedFeedback.length === 0) {
        combinedFeedback.push({
          type: 'info',
          message: 'Response recorded. Review your answer above.',
        });
      }

      // Ensure we have valid aiFeedback before setting analysis data
      if (!aiFeedback) {
        throw new Error('AI feedback is null');
      }

      // Ensure all required aiFeedback fields exist
      const completeAiFeedback = {
        strengths: aiFeedback.strengths || [],
        improvements: aiFeedback.improvements || [],
        specificAdvice: aiFeedback.specificAdvice || [],
        contentAnalysis: aiFeedback.contentAnalysis || '',
        communicationAnalysis: aiFeedback.communicationAnalysis || '',
        confidenceAnalysis: aiFeedback.confidenceAnalysis || '',
        score: aiFeedback.score || 75,
        scoreBreakdown: aiFeedback.scoreBreakdown || {},
        summary: aiFeedback.summary || 'Analysis completed.',
        physiologicalInsights: aiFeedback.physiologicalInsights || '',
      };

      setAnalysisData({
        ...analysis,
        tone: toneAnalysis.tone,
        feedback: combinedFeedback,
        aiFeedback: completeAiFeedback,
        pulseRate: facialRecognitionService.getAveragePulse(),
        breathingRate: facialRecognitionService.getAverageBreathing(),
        stressLevel: stressLevel,
        transcript: transcriptText,
      });
      
      setIsAnalyzing(false);
      console.log('✅ Analysis complete, data set successfully');
    } catch (error) {
      console.error('Failed to stop recording:', error);
      console.error('Error stack:', error.stack);
      
      // Set partial analysis data even on error
      setAnalysisData({
        transcript: transcriptText || 'Transcription unavailable',
        feedback: [{
          type: 'error',
          message: `Analysis error: ${error.message}. Your transcript was saved.`,
        }],
        aiFeedback: {
          score: 0,
          summary: 'Analysis failed. Please try again.',
        },
      });
      
      setIsAnalyzing(false);
      Alert.alert(
        'Analysis Error', 
        `An error occurred during analysis: ${error.message}\n\nYour transcript was saved. You can try again.`,
        [{ text: 'OK' }]
      );
    }
  };

  const nextQuestion = () => {
    if (currentQuestion < INTERVIEW_QUESTIONS.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setTranscript('');
      setAnalysisData(null);
      setPulseRate(null);
      setBreathingRate(null);
      setStressLevel(null);
    } else {
      finishInterview();
    }
  };

  const finishInterview = () => {
    const finalAnalysis = {
      questionsAnswered: currentQuestion + 1,
      averagePulse: facialRecognitionService.getAveragePulse(),
      averageBreathing: facialRecognitionService.getAverageBreathing(),
      finalStressLevel: stressLevel,
    };

    navigation.navigate('Results', { analysis: finalAnalysis });
  };

  if (!permission) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#6366f1" />
        <Text>Requesting permissions...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>
          Camera permission is required for interview practice.
        </Text>
        <TouchableOpacity
          style={styles.button}
          onPress={requestPermission}
        >
          <Text style={styles.buttonText}>Grant Camera Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.cameraContainer}>
        <CameraView
          ref={cameraRef}
          style={styles.camera}
          facing="front"
        />
        <View style={styles.overlay}>
          <View style={styles.statsContainer}>
            {pulseRate && (
              <View style={styles.stat}>
                <Text style={styles.statLabel}>❤️ Pulse</Text>
                <Text style={styles.statValue}>{pulseRate}</Text>
                <Text style={styles.statUnit}>bpm</Text>
              </View>
            )}
            {breathingRate && (
              <View style={styles.stat}>
                <Text style={styles.statLabel}>🫁 Breathing</Text>
                <Text style={styles.statValue}>{breathingRate}</Text>
                <Text style={styles.statUnit}>/min</Text>
              </View>
            )}
            {stressLevel && (
              <View style={styles.stat}>
                <Text style={styles.statLabel}>⚡ Stress</Text>
                <Text style={[
                  styles.statValue,
                  stressLevel.level === 'high' && styles.stressHigh,
                  stressLevel.level === 'moderate' && styles.stressModerate,
                  stressLevel.level === 'low' && styles.stressLow,
                ]}>
                  {stressLevel.level}
                </Text>
              </View>
            )}
            {isRecording && !pulseRate && !breathingRate && (
              <View style={styles.stat}>
                <Text style={styles.statLabel}>🔍 Analyzing...</Text>
              </View>
            )}
          </View>
        </View>
      </View>

      <ScrollView 
        style={styles.controlsContainer}
        contentContainerStyle={styles.controlsContent}
        showsVerticalScrollIndicator={true}
      >
        <View style={styles.questionContainer}>
          <Text style={styles.questionNumber}>
            Question {currentQuestion + 1} of {INTERVIEW_QUESTIONS.length}
          </Text>
          <Text style={styles.questionText}>
            {INTERVIEW_QUESTIONS[currentQuestion]}
          </Text>
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.button, styles.playButton]}
            onPress={playQuestion}
            disabled={isPlayingQuestion}
          >
            <Text style={styles.buttonText}>
              {isPlayingQuestion ? 'Playing...' : 'Play Question'}
            </Text>
          </TouchableOpacity>

          {!isRecording ? (
            <TouchableOpacity
              style={[styles.button, styles.recordButton]}
              onPress={startRecording}
            >
              <Text style={styles.buttonText}>Start Answering</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[styles.button, styles.stopButton]}
              onPress={stopRecording}
            >
              <Text style={styles.buttonText}>Stop Recording</Text>
            </TouchableOpacity>
          )}

          {isAnalyzing && (
            <View style={styles.analysisContainer}>
              <ActivityIndicator size="large" color="#6366f1" />
              <Text style={styles.analyzingText}>Analyzing your response...</Text>
            </View>
          )}

          {analysisData && !isAnalyzing && (
            <View style={styles.analysisContainer}>
              {analysisData.aiFeedback && (
                <View style={styles.scoreContainer}>
                  <View style={styles.scoreHeader}>
                    <Text style={styles.scoreLabel}>Overall Score</Text>
                    <View style={styles.scoreCircle}>
                      <Text style={styles.scoreValue}>{analysisData.aiFeedback.score}</Text>
                      <Text style={styles.scoreMax}>/100</Text>
                    </View>
                  </View>
                  {analysisData.aiFeedback.scoreBreakdown && (
                    <View style={styles.scoreBreakdown}>
                      <Text style={styles.scoreBreakdownLabel}>Score Breakdown:</Text>
                      <View style={styles.scoreBreakdownRow}>
                        <Text style={styles.scoreBreakdownItem}>Content: {analysisData.aiFeedback.scoreBreakdown.contentQuality || 0}/30</Text>
                        <Text style={styles.scoreBreakdownItem}>Communication: {analysisData.aiFeedback.scoreBreakdown.communication || 0}/25</Text>
                      </View>
                      <View style={styles.scoreBreakdownRow}>
                        <Text style={styles.scoreBreakdownItem}>Confidence: {analysisData.aiFeedback.scoreBreakdown.confidence || 0}/20</Text>
                        <Text style={styles.scoreBreakdownItem}>Professionalism: {analysisData.aiFeedback.scoreBreakdown.professionalism || 0}/15</Text>
                      </View>
                      <Text style={styles.scoreBreakdownItem}>Overall Fit: {analysisData.aiFeedback.scoreBreakdown.overallFit || 0}/10</Text>
                    </View>
                  )}
                  <Text style={styles.summaryText}>{analysisData.aiFeedback.summary}</Text>
                </View>
              )}
              
              {analysisData.transcript && (
                <View style={styles.transcriptContainer}>
                  <Text style={styles.transcriptLabel}>📝 Your Response</Text>
                  <Text style={styles.transcriptText}>{analysisData.transcript}</Text>
                </View>
              )}

              {(analysisData.pulseRate || analysisData.breathingRate || analysisData.stressLevel) && (
                <View style={styles.metricsContainer}>
                  <Text style={styles.metricsLabel}>📊 Physiological Metrics</Text>
                  <View style={styles.metricsRow}>
                    {analysisData.pulseRate && (
                      <View style={styles.metricItem}>
                        <Text style={styles.metricValue}>{analysisData.pulseRate}</Text>
                        <Text style={styles.metricLabel}>Heart Rate</Text>
                        <Text style={styles.metricSubLabel}>bpm</Text>
                      </View>
                    )}
                    {analysisData.breathingRate && (
                      <View style={styles.metricItem}>
                        <Text style={styles.metricValue}>{analysisData.breathingRate}</Text>
                        <Text style={styles.metricLabel}>Breathing</Text>
                        <Text style={styles.metricSubLabel}>breaths/min</Text>
                      </View>
                    )}
                    {analysisData.stressLevel && (
                      <View style={styles.metricItem}>
                        <Text style={[
                          styles.metricValue,
                          analysisData.stressLevel.level === 'high' && styles.stressHigh,
                          analysisData.stressLevel.level === 'moderate' && styles.stressModerate,
                          analysisData.stressLevel.level === 'low' && styles.stressLow,
                        ]}>
                          {analysisData.stressLevel.level}
                        </Text>
                        <Text style={styles.metricLabel}>Stress</Text>
                        <Text style={styles.metricSubLabel}>Level</Text>
                      </View>
                    )}
                  </View>
                  {analysisData.stressLevel?.recommendation && (
                    <Text style={styles.stressRecommendation}>
                      {analysisData.stressLevel.recommendation}
                    </Text>
                  )}
                </View>
              )}

              {analysisData.aiFeedback && (
                <>
                  {analysisData.aiFeedback.strengths && analysisData.aiFeedback.strengths.length > 0 && (
                    <View style={styles.feedbackSection}>
                      <Text style={styles.analysisTitle}>✅ Strengths</Text>
                      {analysisData.aiFeedback.strengths.map((strength, index) => (
                        <View key={index} style={[styles.feedbackItem, styles.feedbackSuccess]}>
                          <Text style={styles.feedbackText}>• {strength}</Text>
                        </View>
                      ))}
                    </View>
                  )}

                  {analysisData.aiFeedback.improvements && analysisData.aiFeedback.improvements.length > 0 && (
                    <View style={styles.feedbackSection}>
                      <Text style={styles.analysisTitle}>🔧 Areas for Improvement</Text>
                      {analysisData.aiFeedback.improvements.map((improvement, index) => (
                        <View key={index} style={[styles.feedbackItem, styles.feedbackWarning]}>
                          <Text style={styles.feedbackText}>• {improvement}</Text>
                        </View>
                      ))}
                    </View>
                  )}

                  {analysisData.aiFeedback.contentAnalysis && (
                    <View style={styles.feedbackSection}>
                      <Text style={styles.analysisTitle}>📝 Content Analysis</Text>
                      <View style={styles.feedbackItem}>
                        <Text style={styles.feedbackText}>{analysisData.aiFeedback.contentAnalysis}</Text>
                      </View>
                    </View>
                  )}

                  {analysisData.aiFeedback.communicationAnalysis && (
                    <View style={styles.feedbackSection}>
                      <Text style={styles.analysisTitle}>💬 Communication Analysis</Text>
                      <View style={styles.feedbackItem}>
                        <Text style={styles.feedbackText}>{analysisData.aiFeedback.communicationAnalysis}</Text>
                      </View>
                    </View>
                  )}

                  {analysisData.aiFeedback.confidenceAnalysis && (
                    <View style={styles.feedbackSection}>
                      <Text style={styles.analysisTitle}>💪 Confidence & Delivery</Text>
                      <View style={styles.feedbackItem}>
                        <Text style={styles.feedbackText}>{analysisData.aiFeedback.confidenceAnalysis}</Text>
                      </View>
                    </View>
                  )}

                  {analysisData.aiFeedback.specificAdvice && analysisData.aiFeedback.specificAdvice.length > 0 && (
                    <View style={styles.feedbackSection}>
                      <Text style={styles.analysisTitle}>💡 Actionable Advice</Text>
                      {analysisData.aiFeedback.specificAdvice.map((advice, index) => (
                        <View key={index} style={styles.feedbackItem}>
                          <Text style={styles.feedbackText}>• {advice}</Text>
                        </View>
                      ))}
                    </View>
                  )}

                  {analysisData.aiFeedback.physiologicalInsights && (
                    <View style={styles.feedbackSection}>
                      <Text style={styles.analysisTitle}>🫀 Physiological Insights</Text>
                      <View style={styles.feedbackItem}>
                        <Text style={styles.feedbackText}>{analysisData.aiFeedback.physiologicalInsights}</Text>
                      </View>
                    </View>
                  )}
                </>
              )}
              
              <TouchableOpacity
                style={[styles.button, styles.nextButton]}
                onPress={nextQuestion}
              >
                <Text style={styles.buttonText}>
                  {currentQuestion < INTERVIEW_QUESTIONS.length - 1
                    ? '➡️ Next Question'
                    : '✅ Finish Interview'}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  cameraContainer: {
    flex: 1,
  },
  camera: {
    flex: 1,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'transparent',
    justifyContent: 'flex-start',
    paddingTop: 20,
    pointerEvents: 'box-none',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 20,
  },
  stat: {
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    padding: 10,
    borderRadius: 8,
    minWidth: 100,
    alignItems: 'center',
  },
  statLabel: {
    color: '#fff',
    fontSize: 12,
    marginBottom: 4,
  },
  statValue: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 4,
  },
  statUnit: {
    color: '#fff',
    fontSize: 10,
    opacity: 0.8,
    marginTop: 2,
  },
  stressHigh: {
    color: '#ef4444',
  },
  stressModerate: {
    color: '#f59e0b',
  },
  stressLow: {
    color: '#10b981',
  },
  controlsContainer: {
    backgroundColor: '#fff',
    flex: 1,
  },
  controlsContent: {
    padding: 20,
    paddingBottom: 40,
  },
  questionContainer: {
    marginBottom: 20,
  },
  questionNumber: {
    fontSize: 14,
    fontFamily: Platform.select({ ios: FONTS.medium, android: 'sans-serif-medium', default: FONTS.medium }),
    fontWeight: Platform.select({ ios: '500', android: '500', default: '500' }),
    color: '#6b7280',
    marginBottom: 8,
    letterSpacing: 0.3,
  },
  questionText: {
    fontSize: 18,
    fontFamily: Platform.select({ ios: FONTS.semiBold, android: 'sans-serif-medium', default: FONTS.semiBold }),
    fontWeight: Platform.select({ ios: '600', android: '600', default: '600' }),
    color: '#1f2937',
    lineHeight: 26,
  },
  buttonContainer: {
    gap: 12,
  },
  button: {
    backgroundColor: '#6366f1',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  playButton: {
    backgroundColor: '#8b5cf6',
  },
  recordButton: {
    backgroundColor: '#ef4444',
  },
  stopButton: {
    backgroundColor: '#ef4444',
  },
  nextButton: {
    backgroundColor: '#10b981',
    marginTop: 10,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontFamily: Platform.select({ ios: FONTS.semiBold, android: 'sans-serif-medium', default: FONTS.semiBold }),
    fontWeight: Platform.select({ ios: '600', android: '600', default: '600' }),
    letterSpacing: 0.5,
  },
  analysisContainer: {
    marginTop: 20,
    padding: 20,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  analysisTitle: {
    fontSize: 16,
    fontFamily: Platform.select({ ios: FONTS.bold, android: 'sans-serif', default: FONTS.bold }),
    fontWeight: Platform.select({ ios: '700', android: '700', default: '700' }),
    marginBottom: 16,
    color: '#1e293b',
    letterSpacing: 0.3,
  },
  feedbackItem: {
    marginBottom: 12,
    padding: 14,
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  feedbackText: {
    fontSize: 15,
    fontFamily: Platform.select({ ios: FONTS.regular, android: 'sans-serif', default: FONTS.regular }),
    color: '#334155',
    lineHeight: 22,
  },
  errorText: {
    color: '#ef4444',
    fontSize: 16,
    textAlign: 'center',
    padding: 20,
  },
  analyzingText: {
    marginTop: 10,
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
  },
  scoreContainer: {
    backgroundColor: '#f8fafc',
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  scoreHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  scoreLabel: {
    fontSize: 14,
    fontFamily: FONTS.semiBold,
    color: '#475569',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  scoreCircle: {
    flexDirection: 'row',
    alignItems: 'baseline',
    backgroundColor: '#6366f1',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  scoreBreakdown: {
    marginTop: 15,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  scoreBreakdownLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 8,
  },
  scoreBreakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  scoreBreakdownItem: {
    fontSize: 13,
    color: '#64748b',
    flex: 1,
  },
  scoreValue: {
    fontSize: 28,
    fontFamily: FONTS.bold,
    color: '#fff',
  },
  scoreMax: {
    fontSize: 16,
    color: '#c7d2fe',
    marginLeft: 4,
  },
  summaryText: {
    fontSize: 15,
    color: '#475569',
    textAlign: 'left',
    lineHeight: 22,
  },
  transcriptContainer: {
    backgroundColor: '#f8fafc',
    padding: 16,
    borderRadius: 10,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  transcriptLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  transcriptText: {
    fontSize: 15,
    color: '#1e293b',
    lineHeight: 24,
  },
  metricsContainer: {
    backgroundColor: '#f8fafc',
    padding: 16,
    borderRadius: 10,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  metricsLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  metricItem: {
    alignItems: 'center',
    flex: 1,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 4,
  },
  metricLabel: {
    fontSize: 11,
    color: '#64748b',
    textTransform: 'uppercase',
    marginTop: 4,
  },
  metricSubLabel: {
    fontSize: 9,
    color: '#94a3b8',
    marginTop: 2,
  },
  stressRecommendation: {
    fontSize: 12,
    color: '#64748b',
    fontStyle: 'italic',
    marginTop: 12,
    textAlign: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  feedbackSection: {
    marginBottom: 20,
  },
  feedbackSuccess: {
    backgroundColor: '#f0fdf4',
    borderLeftWidth: 4,
    borderLeftColor: '#10b981',
    paddingLeft: 12,
  },
  feedbackWarning: {
    backgroundColor: '#fffbeb',
    borderLeftWidth: 4,
    borderLeftColor: '#f59e0b',
    paddingLeft: 12,
  },
});

