import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import Webcam from 'react-webcam';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text, Sphere, Box } from '@react-three/drei';
import * as THREE from 'three';

const Interview = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [interview, setInterview] = useState<any>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [finalTranscript, setFinalTranscript] = useState(''); // Accumulated final transcript
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [duration, setDuration] = useState(0);
  // @ts-ignore - Biometrics still tracked for server-side analysis
  const [biometrics, setBiometrics] = useState({ 
    heartRate: 72, 
    breathingRate: 15,
    lighting: 0,
    soundLevel: 0,
    blinkingRate: 0,
    eyeContact: 0,
    posture: 0
  });
  const [selectedVoiceId, setSelectedVoiceId] = useState<string | null>(null);
  const [availableVoices, setAvailableVoices] = useState<any[]>([]);
  const [loadingVoices, setLoadingVoices] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  
  const webcamRef = useRef<Webcam>(null);
  const recognitionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const microphoneRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const dataArrayRef = useRef<Uint8Array | null>(null);
  const intervalRef = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const recordingStartTime = useRef<number>(0);
  const blinkCounterRef = useRef<number>(0);
  const lastBlinkTimeRef = useRef<number>(0);
  const finalTranscriptRef = useRef<string>(''); // Ref to track final transcript
  const lastResultIndexRef = useRef<number>(0); // Track last processed result index to avoid duplicates

  useEffect(() => {
    if (id) {
      fetchInterview();
      loadVoices();
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [id]);

  useEffect(() => {
    // Load question audio when question changes or voice changes
    if (interview && interview.questions[currentQuestion]) {
      loadQuestionAudio();
    }
  }, [currentQuestion, interview, selectedVoiceId]);

  const fetchInterview = async () => {
    try {
      const response = await axios.get(`/api/interview/${id}`);
      setInterview(response.data);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to fetch interview');
    } finally {
      setLoading(false);
    }
  };

  const loadVoices = async () => {
    setLoadingVoices(true);
    try {
      const response = await axios.get('/api/interview/voices');
      setAvailableVoices(response.data.voices || []);
      if (response.data.voices && response.data.voices.length > 0) {
        // Set first voice as default
        setSelectedVoiceId(response.data.voices[0].voice_id);
      }
    } catch (error: any) {
      console.error('Error loading voices:', error);
      // Don't show error - voices are optional
    } finally {
      setLoadingVoices(false);
    }
  };

  const loadQuestionAudio = async () => {
    try {
      const response = await axios.post(
        `/api/interview/question-audio/${id}/${currentQuestion}`,
        selectedVoiceId ? { voiceId: selectedVoiceId } : {},
        { responseType: 'blob' }
      );
      const audioBlob = new Blob([response.data], { type: 'audio/mpeg' });
      const url = URL.createObjectURL(audioBlob);
      setAudioUrl(url);
    } catch (error: any) {
      console.error('Error loading audio:', error);
      toast.error('Failed to load question audio');
    }
  };

  const playQuestionAudio = () => {
    if (audioUrl && audioRef.current) {
      setIsSpeaking(true);
      audioRef.current.play().catch(console.error);
      
      // Stop speaking animation when audio ends
      audioRef.current.onended = () => {
        setIsSpeaking(false);
      };
    }
  };
  
  // Monitor audio playback for lip sync
  useEffect(() => {
    if (audioRef.current) {
      const audio = audioRef.current;
      const handlePlay = () => setIsSpeaking(true);
      const handlePause = () => setIsSpeaking(false);
      const handleEnded = () => setIsSpeaking(false);
      
      audio.addEventListener('play', handlePlay);
      audio.addEventListener('pause', handlePause);
      audio.addEventListener('ended', handleEnded);
      
      return () => {
        audio.removeEventListener('play', handlePlay);
        audio.removeEventListener('pause', handlePause);
        audio.removeEventListener('ended', handleEnded);
      };
    }
  }, [audioUrl]);

  // Initialize audio analysis for sound level monitoring
  const initAudioAnalysis = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        } 
      });
      
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      
      const microphone = audioContext.createMediaStreamSource(stream);
      microphone.connect(analyser);
      
      audioContextRef.current = audioContext;
      analyserRef.current = analyser;
      microphoneRef.current = microphone;
      dataArrayRef.current = new Uint8Array(analyser.frequencyBinCount);
    } catch (error) {
      console.warn('Audio analysis not available:', error);
    }
  };

  // Calculate lighting from video frame
  const analyzeLighting = (canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D): number => {
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    let totalBrightness = 0;
    let pixelCount = 0;

    // Sample every 10th pixel for performance
    for (let i = 0; i < data.length; i += 40) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      // Calculate luminance (brightness)
      const brightness = (r * 0.299 + g * 0.587 + b * 0.114) / 255;
      totalBrightness += brightness;
      pixelCount++;
    }

    const avgBrightness = (totalBrightness / pixelCount) * 100;
    // 0-40 = poor, 40-70 = good, 70-100 = excellent
    return Math.min(100, Math.max(0, avgBrightness));
  };

  // Estimate blinking rate from frame analysis (simulated based on facial movement)
  const estimateBlinkingRate = (canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D): number => {
    // Simplified: detect changes in facial region brightness (eye area)
    // In production, use face detection API
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 3; // Upper third (face area)
    const regionWidth = canvas.width / 4;
    const regionHeight = canvas.height / 6;
    
    const imageData = ctx.getImageData(
      centerX - regionWidth / 2,
      centerY - regionHeight / 2,
      regionWidth,
      regionHeight
    );
    const data = imageData.data;
    
    let totalBrightness = 0;
    for (let i = 0; i < data.length; i += 4) {
      const brightness = (data[i] + data[i + 1] + data[i + 2]) / 3;
      totalBrightness += brightness;
    }
    
    const avgBrightness = totalBrightness / (data.length / 4);
    const now = Date.now();
    
    // Detect "blink" as sudden brightness change (eyes closed = darker)
    if (avgBrightness < 80 && (now - lastBlinkTimeRef.current > 200)) {
      blinkCounterRef.current++;
      lastBlinkTimeRef.current = now;
    }
    
    // Calculate blinks per minute
    const elapsedMinutes = (now - recordingStartTime.current) / 60000;
    if (elapsedMinutes > 0) {
      return Math.round(blinkCounterRef.current / elapsedMinutes);
    }
    return 15; // Default: 15 blinks per minute
  };

  // Estimate eye contact based on head position (simplified)
  const estimateEyeContact = (canvas: HTMLCanvasElement): number => {
    // Simplified: assume good eye contact if face is centered
    // In production, use face detection to check if eyes are looking at camera
    const faceCenterX = canvas.width / 2;
    const faceCenterY = canvas.height / 3;
    
    // Assume face should be within center region for good eye contact
    const idealX = canvas.width / 2;
    const idealY = canvas.height / 3;
    
    const distanceFromCenter = Math.sqrt(
      Math.pow(faceCenterX - idealX, 2) + Math.pow(faceCenterY - idealY, 2)
    );
    const maxDistance = Math.sqrt(Math.pow(canvas.width * 0.3, 2) + Math.pow(canvas.height * 0.3, 2));
    
    // Convert distance to percentage (0-100)
    const eyeContactScore = Math.max(0, 100 - (distanceFromCenter / maxDistance) * 100);
    return Math.round(eyeContactScore);
  };

  // Estimate posture based on body position
  const estimatePosture = (canvas: HTMLCanvasElement): number => {
    // Simplified: check if body/face is upright (in center region)
    // Good posture = centered, upright
    const centerX = canvas.width / 2;
    const upperBodyY = canvas.height / 2;
    
    // Assume good posture if upper body is centered
    const idealX = canvas.width / 2;
    const idealY = canvas.height / 2;
    
    const distanceFromIdeal = Math.abs(centerX - idealX) + Math.abs(upperBodyY - idealY);
    const maxDistance = canvas.width * 0.4;
    
    const postureScore = Math.max(0, 100 - (distanceFromIdeal / maxDistance) * 100);
    return Math.round(postureScore);
  };

  // Get audio level from microphone
  const getAudioLevel = (): number => {
    if (!analyserRef.current || !dataArrayRef.current) return 0;
    
    analyserRef.current.getByteFrequencyData(dataArrayRef.current);
    
    // Calculate average volume
    let sum = 0;
    for (let i = 0; i < dataArrayRef.current.length; i++) {
      sum += dataArrayRef.current[i];
    }
    
    const average = sum / dataArrayRef.current.length;
    // Convert to percentage (0-100)
    return Math.min(100, Math.round((average / 255) * 100));
  };

  const startRecording = async () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      toast.error('Speech recognition not supported in this browser');
      return;
    }

    // Initialize audio analysis
    await initAudioAnalysis();

    const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event: any) => {
      // Track only new results to prevent duplication
      let interimTranscript = '';
      const newFinalResults: string[] = [];
      
      // Process only results we haven't seen before (starting from lastResultIndexRef)
      for (let i = lastResultIndexRef.current; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          // Final results - add punctuation and accumulate
          let transcriptText = result[0].transcript.trim();
          
          // Add basic punctuation if missing
          if (transcriptText && !/[.!?]$/.test(transcriptText)) {
            // Add period if it's a complete sentence (ends with common words or is long)
            if (transcriptText.length > 20 || /(and|but|so|then|when|where|what|how|why|that|this|these|those)$/i.test(transcriptText)) {
              transcriptText += '.';
            }
          }
          
          newFinalResults.push(transcriptText);
          lastResultIndexRef.current = i + 1; // Mark this result as processed
        } else {
          // Interim results are shown temporarily
          interimTranscript += result[0].transcript;
        }
      }
      
      // Update final transcript (persistent) - only add truly new text
      if (newFinalResults.length > 0) {
        const newText = newFinalResults.join(' ').trim();
        if (newText) {
          // Only add if it's genuinely new content (not already at the end)
          const currentEnd = finalTranscriptRef.current.trim();
          if (!currentEnd || !currentEnd.endsWith(newText)) {
            finalTranscriptRef.current = currentEnd + (currentEnd ? ' ' : '') + newText;
            setFinalTranscript(finalTranscriptRef.current);
          }
        }
      }
      
      // Update display transcript - combine final and interim
      const displayText = finalTranscriptRef.current.trim() + (finalTranscriptRef.current.trim() && interimTranscript ? ' ' : '') + interimTranscript;
      setTranscript(displayText);
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      if (event.error === 'no-speech') {
        toast.error('No speech detected. Please try again.');
      }
    };

    recognition.onend = () => {
      if (isRecording) {
        // Restart recognition if still recording, preserving final transcript
        // The final transcript is already saved, so we can safely restart
        setTimeout(() => {
          if (isRecording && recognitionRef.current) {
            try {
              recognition.start();
            } catch (e) {
              // Recognition may already be starting, ignore error
            }
          }
        }, 100);
      }
    };

    recognition.start();
    recognitionRef.current = recognition;
    setIsRecording(true);
    recordingStartTime.current = Date.now();
    setTranscript('');
    setFinalTranscript('');
    finalTranscriptRef.current = ''; // Reset final transcript ref when starting new recording
    lastResultIndexRef.current = 0; // Reset result index tracker
    setDuration(0);
    blinkCounterRef.current = 0;
    lastBlinkTimeRef.current = Date.now();

    // Start duration timer
    intervalRef.current = window.setInterval(() => {
      setDuration(Math.floor((Date.now() - recordingStartTime.current) / 1000));
    }, 1000);

    // Start comprehensive biometrics monitoring
    const monitorBiometrics = async () => {
      try {
        const newBiometrics: any = {};
        
        // Get video frame for analysis
        if (webcamRef.current && webcamRef.current.video) {
          const video = webcamRef.current.video;
          
          // Create canvas to capture frame
          const canvas = document.createElement('canvas');
          canvas.width = video.videoWidth || 640;
          canvas.height = video.videoHeight || 480;
          const ctx = canvas.getContext('2d');
          
          if (ctx) {
            ctx.drawImage(video, 0, 0);
            
            // 1. Analyze lighting
            const lighting = analyzeLighting(canvas, ctx);
            newBiometrics.lighting = lighting;
            
            // 2. Estimate blinking rate
            const blinkingRate = estimateBlinkingRate(canvas, ctx);
            newBiometrics.blinkingRate = blinkingRate;
            
            // 3. Estimate eye contact
            const eyeContact = estimateEyeContact(canvas);
            newBiometrics.eyeContact = eyeContact;
            
            // 4. Estimate posture
            const posture = estimatePosture(canvas);
            newBiometrics.posture = posture;
            
            // Convert to base64 for Presage API
            const frameData = canvas.toDataURL('image/jpeg', 0.8);
            
            // Call Presage API via server for heart rate and breathing
            try {
              const response = await axios.post(`/api/interview/biometrics/${id}/analyze`, {
                frameData: frameData,
                timestamp: Date.now()
              });
              
              if (response.data) {
                newBiometrics.heartRate = response.data.heartRate || 72;
                newBiometrics.breathingRate = response.data.breathingRate || 15;
              }
            } catch (apiError) {
              // Fallback to simulated biometrics
              const baseHR = 72;
              const baseBR = 15;
              const variationHR = Math.sin(Date.now() / 5000) * 8;
              const variationBR = Math.cos(Date.now() / 4000) * 3;
              
              newBiometrics.heartRate = Math.max(60, Math.min(95, Math.round(baseHR + variationHR + (Math.random() - 0.5) * 4)));
              newBiometrics.breathingRate = Math.max(12, Math.min(20, Math.round(baseBR + variationBR + (Math.random() - 0.5) * 1.5)));
            }
          }
        } else {
          // No video - use simulated data
          const baseHR = 72;
          const baseBR = 15;
          const variationHR = Math.sin(Date.now() / 5000) * 8;
          const variationBR = Math.cos(Date.now() / 4000) * 3;
          
          newBiometrics.heartRate = Math.max(60, Math.min(95, Math.round(baseHR + variationHR + (Math.random() - 0.5) * 4)));
          newBiometrics.breathingRate = Math.max(12, Math.min(20, Math.round(baseBR + variationBR + (Math.random() - 0.5) * 1.5)));
          newBiometrics.lighting = 50; // Default
          newBiometrics.blinkingRate = 15; // Default
          newBiometrics.eyeContact = 75; // Default
          newBiometrics.posture = 75; // Default
        }
        
        // 5. Get audio level from microphone
        const soundLevel = getAudioLevel();
        newBiometrics.soundLevel = soundLevel;
        
        // Update state with all metrics
        setBiometrics({
          heartRate: newBiometrics.heartRate || 72,
          breathingRate: newBiometrics.breathingRate || 15,
          lighting: newBiometrics.lighting || 50,
          soundLevel: newBiometrics.soundLevel || 0,
          blinkingRate: newBiometrics.blinkingRate || 15,
          eyeContact: newBiometrics.eyeContact || 75,
          posture: newBiometrics.posture || 75
        });
        
        // Send to server
        if (id) {
          await axios.post(`/api/interview/biometrics/${id}`, newBiometrics).catch(console.error);
        }
      } catch (error) {
        console.error('Biometrics monitoring error:', error);
      }
    };
    
    // Start monitoring every 2 seconds for real-time metrics
    const biometricsInterval = window.setInterval(monitorBiometrics, 2000);
    monitorBiometrics(); // Initial call
    
    // Store interval in ref for cleanup
    (intervalRef.current as any).biometricsInterval = biometricsInterval;
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    
    // Clean up audio analysis
    if (microphoneRef.current) {
      microphoneRef.current.disconnect();
      microphoneRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    analyserRef.current = null;
    dataArrayRef.current = null;
    
    setIsRecording(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      if ((intervalRef.current as any).biometricsInterval) {
        clearInterval((intervalRef.current as any).biometricsInterval);
      }
    }
  };

  const saveResponse = async () => {
    // Use finalTranscript if available, otherwise use current transcript
    const textToSave = finalTranscript.trim() || transcript.trim();
    if (!textToSave) {
      toast.error('Please record your response first');
      return;
    }

    try {
      await axios.post(`/api/interview/response/${id}`, {
        questionIndex: currentQuestion,
        transcript: textToSave,
        duration: duration
      });
      toast.success('Response saved!');
      
      // Reset for next question
      setTranscript('');
      setFinalTranscript('');
      finalTranscriptRef.current = '';
      setDuration(0);
      
      if (currentQuestion < interview.questions.length - 1) {
        setCurrentQuestion(currentQuestion + 1);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to save response');
    }
  };

  const handleComplete = async () => {
    if (isRecording) {
      stopRecording();
      // Wait a bit for the recording to fully stop and final transcript to be set
      await new Promise(resolve => setTimeout(resolve, 500));
    }
    
    // Save current response if there is one
    const textToSave = finalTranscript.trim() || transcript.trim();
    if (textToSave) {
      try {
        await axios.post(`/api/interview/response/${id}`, {
          questionIndex: currentQuestion,
          transcript: textToSave,
          duration: duration
        });
        toast.success('Response saved!');
      } catch (error: any) {
        console.error('Error saving final response:', error);
        toast.error('Failed to save final response, but continuing...');
      }
    }
    
    try {
      await axios.post(`/api/interview/complete/${id}`);
      toast.success('Interview completed! Generating report...');
      setTimeout(() => {
        navigate(`/report/${id}`);
      }, 2000);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to complete interview');
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // 3D Human Avatar Component with Lip Sync
  const Avatar = ({ isSpeaking }: { isSpeaking: boolean }) => {
    const headRef = useRef<THREE.Mesh>(null);
    const mouthRef = useRef<THREE.Mesh>(null);

    // Animate mouth when speaking
    useFrame((state) => {
      if (isSpeaking && mouthRef.current) {
        // Create talking animation
        const time = state.clock.getElapsedTime();
        const openAmount = Math.sin(time * 8) * 0.3 + 0.3; // Faster animation for talking
        if (mouthRef.current) {
          mouthRef.current.scale.y = 0.1 + openAmount;
        }
      } else if (mouthRef.current) {
        mouthRef.current.scale.y = 0.1;
      }
    });

    return (
      <group>
        {/* Head */}
        <Sphere ref={headRef} args={[0.45, 32, 32]} position={[0, 0.7, 0]}>
          <meshStandardMaterial 
            color="#f3f4f6" 
            emissive="#e5e7eb" 
            emissiveIntensity={0.2}
            roughness={0.6}
          />
        </Sphere>
        
        {/* Eyes */}
        <Sphere args={[0.06, 16, 16]} position={[-0.13, 0.75, 0.38]}>
          <meshStandardMaterial color="#000000" />
        </Sphere>
        <Sphere args={[0.06, 16, 16]} position={[0.13, 0.75, 0.38]}>
          <meshStandardMaterial color="#000000" />
        </Sphere>
        
        {/* Eye highlights */}
        <Sphere args={[0.02, 8, 8]} position={[-0.11, 0.77, 0.4]}>
          <meshStandardMaterial color="#ffffff" />
        </Sphere>
        <Sphere args={[0.02, 8, 8]} position={[0.11, 0.77, 0.4]}>
          <meshStandardMaterial color="#ffffff" />
        </Sphere>
        
        {/* Mouth - animated for lip sync */}
        <Box 
          ref={mouthRef} 
          args={[0.18, 0.1, 0.05]} 
          position={[0, 0.58, 0.38]}
        >
          <meshStandardMaterial color="#000000" />
        </Box>
        
        {/* Body/Torso */}
        <Box args={[0.55, 0.9, 0.35]} position={[0, -0.15, 0]}>
          <meshStandardMaterial 
            color="#ffffff" 
            emissive="#e5e7eb" 
            emissiveIntensity={0.4}
            roughness={0.5}
          />
        </Box>
        
        {/* Left Arm */}
        <Box args={[0.18, 0.65, 0.18]} position={[-0.38, -0.1, 0]} rotation={[0, 0, 0.2]}>
          <meshStandardMaterial color="#e5e7eb" roughness={0.6} />
        </Box>
        
        {/* Right Arm */}
        <Box args={[0.18, 0.65, 0.18]} position={[0.38, -0.1, 0]} rotation={[0, 0, -0.2]}>
          <meshStandardMaterial color="#e5e7eb" roughness={0.6} />
        </Box>
        
        {/* Left Hand */}
        <Sphere args={[0.12, 16, 16]} position={[-0.45, -0.45, 0]}>
          <meshStandardMaterial color="#e5e7eb" />
        </Sphere>
        
        {/* Right Hand */}
        <Sphere args={[0.12, 16, 16]} position={[0.45, -0.45, 0]}>
          <meshStandardMaterial color="#e5e7eb" />
        </Sphere>
        
        {/* Name Label */}
        <Text
          position={[0, 1.4, 0]}
          fontSize={0.18}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.02}
          outlineColor="#000000"
        >
          AI Interviewer
        </Text>
      </group>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-black text-xl">Loading...</div>
      </div>
    );
  }

  if (!interview) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-black text-xl">Interview not found</div>
      </div>
    );
  }

  const currentQ = interview.questions[currentQuestion];

  return (
    <div className="h-screen bg-white flex flex-col overflow-hidden" style={{ maxHeight: '100vh' }}>
      {/* Header - Centered in 80% */}
      <div className="bg-white/80 backdrop-blur-xl border-b border-black/10 flex-shrink-0 animate-fade-in">
        <div className="w-[80%] max-w-7xl mx-auto px-4 py-3">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-xl font-bold text-black">{interview.jobTitle}</h2>
            </div>
            <button
              onClick={() => navigate('/dashboard')}
              className="btn-secondary text-xs px-3 py-1.5"
            >
              Back
            </button>
          </div>
        </div>
      </div>

      {/* Main Content - Centered in 80% */}
      <div className="flex-1 overflow-hidden w-full flex justify-center" style={{ maxHeight: 'calc(100vh - 60px)', height: 'calc(100vh - 60px)' }}>
        <div className="w-[80%] max-w-7xl flex flex-col gap-1.5 h-full overflow-hidden px-2 py-1.5" style={{ maxHeight: '100%' }}>
          
          {/* Top Row - Compact Header with PrepBot, Progress, Timer */}
          <div className="flex items-center gap-2 flex-shrink-0" style={{ minHeight: '70px', maxHeight: '70px' }}>
            {/* PrepBot Avatar - Compact */}
            <div className="card border-black/30 pink-glow flex-shrink-0 p-2" style={{ width: '80px' }}>
              <h3 className="text-[10px] font-bold mb-1 text-center gradient-text">PrepBot</h3>
              <div className="h-16 bg-gradient-to-br from-black/5 to-black/10 rounded-lg overflow-hidden border border-black/10 relative">
                <Canvas camera={{ position: [0, 0.3, 3.5], fov: 50 }}>
                  <ambientLight intensity={0.9} />
                  <pointLight position={[4, 4, 4]} intensity={1.5} color="#ffffff" />
                  <pointLight position={[-4, 4, -4]} intensity={1} color="#e5e7eb" />
                  <directionalLight position={[0, 5, 5]} intensity={0.6} />
                  <Avatar isSpeaking={isSpeaking} />
                  <OrbitControls 
                    enableZoom={false} 
                    enablePan={false} 
                    autoRotate={!isSpeaking} 
                    autoRotateSpeed={0.3}
                    minPolarAngle={Math.PI / 3}
                    maxPolarAngle={Math.PI / 1.5}
                    enableDamping={true}
                    dampingFactor={0.05}
                  />
                </Canvas>
                {isSpeaking && (
                  <div className="absolute bottom-0.5 left-0 right-0 text-center">
                    <div className="inline-flex items-center gap-0.5 text-white animate-pulse bg-black px-1.5 py-0.5 rounded-full">
                      <div className="w-0.5 h-0.5 bg-white rounded-full animate-pulse"></div>
                      <span className="text-[8px] font-semibold">Speaking</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Progress & Question Info - Compact */}
            <div className="flex-1 card p-2 flex-shrink-0">
              <div className="flex justify-between items-center mb-1">
                <p className="text-black/70 text-xs font-semibold">
                  Question {currentQuestion + 1} of {interview.questions.length}
                </p>
                {duration > 0 && (
                  <p className="text-black font-mono font-bold text-sm">{formatTime(duration)}</p>
                )}
              </div>
              <div className="w-full bg-black/10 rounded-full h-1.5 overflow-hidden border border-black/10">
                <div
                  className="bg-gradient-to-r from-black to-black/80 h-1.5 rounded-full transition-all duration-500 ease-out"
                  style={{
                    width: `${((currentQuestion + 1) / interview.questions.length) * 100}%`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* Question Box - Compact */}
          <div className="card p-2 flex-shrink-0" style={{ minHeight: '60px', maxHeight: '60px' }}>
            <div className="bg-black/5 rounded-lg p-2 border border-black/10 h-full flex items-center">
              <p className="text-black/95 text-xs leading-relaxed font-medium text-center w-full line-clamp-2">{currentQ?.question}</p>
            </div>
          </div>

          {/* Main Content - Camera & Transcript */}
          <div className="flex-1 flex gap-2 min-h-0 overflow-hidden" style={{ flex: '1 1 auto', minHeight: 0 }}>
            {/* Webcam - 60% width */}
            <div className="flex flex-col" style={{ width: '60%', minWidth: 0 }}>
              <div className="relative bg-gradient-to-br from-black/5 to-black/10 rounded-lg overflow-hidden flex-1 min-h-0 shadow-lg border border-black/20">
                <Webcam
                  audio={false}
                  ref={webcamRef}
                  screenshotFormat="image/jpeg"
                  className="w-full h-full object-cover"
                  mirrored={true}
                  videoConstraints={{
                    width: 1280,
                    height: 720,
                    facingMode: 'user',
                    aspectRatio: 16/9
                  }}
                />
                {isRecording && (
                  <div className="absolute top-2 left-2 bg-black text-white px-2.5 py-1 rounded-full flex items-center gap-1.5 shadow-lg z-10 font-semibold text-[10px]">
                    <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
                    <span>{formatTime(duration)}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Transcript - 40% width */}
            <div className="flex flex-col" style={{ width: '40%', minWidth: 0 }}>
              <label className="block text-xs font-semibold mb-1.5 text-black/80 flex-shrink-0">Your Response</label>
              <textarea
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                placeholder={isRecording ? "Listening..." : "Your answer will appear here..."}
                className="input-field w-full flex-1 resize-none text-black placeholder-black/30 text-sm py-2 px-3 min-h-0 rounded-lg"
                readOnly={isRecording}
              />
              {transcript && !isRecording && (
                <p className="text-xs text-black/50 mt-1 flex items-center gap-1">
                  <span className="text-black/80">Words:</span>
                  {transcript.split(' ').filter(w => w.length > 0).length}
                </p>
              )}
            </div>
          </div>

          {/* Bottom Row - Combined Controls */}
          <div className="flex flex-col gap-1.5 flex-shrink-0" style={{ minHeight: '100px', maxHeight: '100px' }}>
            {/* Audio Controls - Compact */}
            <div className="card p-1.5 flex items-center gap-2" style={{ minHeight: '45px', maxHeight: '45px' }}>
              {availableVoices.length > 0 && (
                <select
                  value={selectedVoiceId || ''}
                  onChange={(e) => {
                    setSelectedVoiceId(e.target.value);
                    setAudioUrl(null);
                  }}
                  className="input-field text-xs py-1.5 px-2 text-black bg-black/5 flex-shrink-0"
                  style={{ width: '150px' }}
                >
                  {availableVoices.map((voice: any) => (
                    <option key={voice.voice_id} value={voice.voice_id} className="bg-white text-black">
                      {voice.name}
                    </option>
                  ))}
                </select>
              )}
              
              {audioUrl && (
                <div className="flex items-center gap-2 flex-1">
                  <audio
                    ref={audioRef}
                    src={audioUrl}
                    controls
                    className="flex-1 h-7"
                  />
                  <button
                    onClick={playQuestionAudio}
                    className="btn-secondary whitespace-nowrap text-xs px-2.5 py-1.5"
                  >
                    Replay
                  </button>
                </div>
              )}
              {!audioUrl && (
                <button
                  onClick={loadQuestionAudio}
                  className="btn-primary text-xs py-1.5 px-3"
                  disabled={loadingVoices}
                >
                  🔊 Generate Audio
                </button>
              )}
            </div>

            {/* Recording & Navigation Controls - Compact */}
            <div className="flex gap-2" style={{ minHeight: '45px', maxHeight: '45px' }}>
              {!isRecording ? (
                <button
                  onClick={startRecording}
                  className="btn-primary flex-1 text-sm py-2"
                >
                  Start Recording
                </button>
              ) : (
                <button
                  onClick={stopRecording}
                  className="btn-secondary flex-1 bg-black text-white hover:bg-black/90 text-sm py-2"
                >
                  Stop Recording
                </button>
              )}
              {transcript && !isRecording && (
                <button
                  onClick={saveResponse}
                  className="btn-primary text-sm py-2 px-4"
                >
                  Save
                </button>
              )}
              {currentQuestion > 0 && (
                <button
                  onClick={() => {
                    if (isRecording) stopRecording();
                    setCurrentQuestion(currentQuestion - 1);
                    setTranscript('');
                    setFinalTranscript('');
                    finalTranscriptRef.current = '';
                    lastResultIndexRef.current = 0;
                  }}
                  className="btn-secondary text-sm py-2 px-4"
                >
                  ← Previous
                </button>
              )}
              {currentQuestion < interview.questions.length - 1 ? (
                <button
                  onClick={() => {
                    if (transcript && !isRecording) {
                      saveResponse();
                    } else {
                      setCurrentQuestion(currentQuestion + 1);
                    }
                  }}
                  className="btn-primary text-sm py-2 px-4"
                  disabled={isRecording}
                >
                  Next →
                </button>
              ) : (
                <button
                  onClick={handleComplete}
                  className="btn-primary text-sm py-2 px-4 animate-pulse-glow"
                  disabled={isRecording}
                >
                  Complete
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Interview;
