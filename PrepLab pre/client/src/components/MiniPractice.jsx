import { useState, useEffect, useRef } from 'react'

const PRESET_QUESTIONS = {
  behavioral: "Tell me about a time when you had to overcome a significant challenge. What was the situation and how did you handle it?",
  hr: "Why are you interested in this position and what makes you a good fit?",
  sales: "Describe a time when you successfully closed a difficult sale. What was your approach?",
  consulting: "Walk me through how you would approach solving a complex business problem with limited information."
}

export default function MiniPractice({ preset = 'behavioral', onComplete }) {
  const [isRecording, setIsRecording] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [metrics, setMetrics] = useState({ fillerCount: 0, wpm: 0, pauses: 0 })
  const [question, setQuestion] = useState(null)
  const mediaRecorderRef = useRef(null)
  const recognitionRef = useRef(null)
  const audioChunksRef = useRef([])
  const startTimeRef = useRef(null)

  useEffect(() => {
    // Load question
    const loadQuestion = async () => {
      try {
        // Try to get question from API or use preset
        const q = PRESET_QUESTIONS[preset] || PRESET_QUESTIONS.behavioral
        setQuestion(q)
        
        // Optionally use TTS to speak the question
        if ('speechSynthesis' in window) {
          const utterance = new SpeechSynthesisUtterance(q)
          utterance.rate = 0.9
          window.speechSynthesis.speak(utterance)
        }
      } catch (error) {
        console.error('Error loading question:', error)
        setQuestion(PRESET_QUESTIONS[preset] || PRESET_QUESTIONS.behavioral)
      }
    }

    loadQuestion()

    // Initialize Web Speech API
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
      const recognition = new SpeechRecognition()
      recognition.continuous = true
      recognition.interimResults = true
      recognition.lang = 'en-US'

      recognition.onresult = (event) => {
        let interimTranscript = ''
        let finalTranscript = ''

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript
          if (event.results[i].isFinal) {
            finalTranscript += transcript + ' '
          } else {
            interimTranscript += transcript
          }
        }

        setTranscript(finalTranscript + interimTranscript)
        analyzeTranscript(finalTranscript + interimTranscript)
      }

      recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error)
      }

      recognitionRef.current = recognition
    }

    return () => {
      stopRecording()
    }
  }, [preset])

  const analyzeTranscript = (text) => {
    const words = text.toLowerCase().split(/\s+/).filter(w => w.length > 0)
    const fillerWords = ['um', 'uh', 'er', 'ah', 'like', 'you know', 'so', 'well']
    let fillerCount = 0

    words.forEach(word => {
      if (fillerWords.includes(word)) {
        fillerCount++
      }
    })

    // Calculate WPM
    const duration = startTimeRef.current ? (Date.now() - startTimeRef.current) / 1000 / 60 : 1
    const wpm = duration > 0 ? Math.round(words.length / duration) : 0

    // Count pauses (simplified - would need audio analysis for real pauses)
    const pauses = Math.floor(fillerCount / 2) // Rough estimate

    setMetrics({ fillerCount, wpm, pauses })
  }

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mediaRecorder = new MediaRecorder(stream)
      audioChunksRef.current = []

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data)
        }
      }

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' })
        handleComplete(audioBlob)
        stream.getTracks().forEach(track => track.stop())
      }

      mediaRecorderRef.current = mediaRecorder
      mediaRecorder.start()
      startTimeRef.current = Date.now()
      setIsRecording(true)

      // Start speech recognition
      if (recognitionRef.current) {
        recognitionRef.current.start()
      }
    } catch (error) {
      console.error('Error starting recording:', error)
      alert('Could not access microphone. Please check permissions.')
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
    }
    if (recognitionRef.current) {
      recognitionRef.current.stop()
    }
    setIsRecording(false)
  }

  const handleComplete = async (audioBlob) => {
    const data = {
      transcript,
      metrics,
      audioBlob,
      duration: startTimeRef.current ? (Date.now() - startTimeRef.current) / 1000 : 0
    }

    // Upload to backend if needed
    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8787'
      const formData = new FormData()
      formData.append('audio', audioBlob)
      formData.append('transcript', transcript)
      formData.append('metrics', JSON.stringify(metrics))

      await fetch(`${apiUrl}/api/upload-mini-practice`, {
        method: 'POST',
        body: formData
      })
    } catch (error) {
      console.error('Error uploading practice:', error)
    }

    onComplete?.(data)
  }

  return (
    <div className="bg-white rounded-lg p-6 card-elevation">
      <h3 className="text-xl font-semibold mb-4">Mini Practice</h3>

      {question && (
        <div className="mb-6">
          <p className="text-gray-700 mb-4 p-4 bg-neutral rounded-lg">
            {question}
          </p>
        </div>
      )}

      <div className="space-y-4">
        {!isRecording ? (
          <button
            onClick={startRecording}
            className="w-full px-6 py-3 bg-accent1 text-white rounded-lg font-semibold hover:bg-opacity-90 transition-colors"
          >
            Start Recording Answer
          </button>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-center gap-2">
              <div className="w-3 h-3 bg-danger rounded-full animate-pulse" />
              <span className="font-semibold text-danger">Recording...</span>
            </div>
            <button
              onClick={stopRecording}
              className="w-full px-6 py-3 bg-danger text-white rounded-lg font-semibold hover:bg-opacity-90 transition-colors"
            >
              Stop Recording
            </button>
          </div>
        )}

        {transcript && (
          <div className="mt-4">
            <h4 className="font-semibold mb-2">Transcript:</h4>
            <div className="p-4 bg-neutral rounded-lg max-h-48 overflow-y-auto">
              <p className="text-sm text-gray-700">{transcript}</p>
            </div>
          </div>
        )}

        {(metrics.fillerCount > 0 || metrics.wpm > 0) && (
          <div className="mt-4 p-4 bg-neutral rounded-lg">
            <h4 className="font-semibold mb-2">Metrics:</h4>
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Filler Words:</span>
                <span className="ml-2 font-semibold">{metrics.fillerCount}</span>
              </div>
              <div>
                <span className="text-gray-600">WPM:</span>
                <span className="ml-2 font-semibold">{metrics.wpm}</span>
              </div>
              <div>
                <span className="text-gray-600">Pauses:</span>
                <span className="ml-2 font-semibold">{metrics.pauses}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

