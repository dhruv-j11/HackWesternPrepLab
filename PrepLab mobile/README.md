# PrepLab - AI-Powered Interview Practice App

PrepLab is a React Native mobile application that helps users practice for interviews using advanced AI-powered analysis including facial recognition, speech analysis, and voice synthesis.

## Features

- **Real-time Facial Analysis**: Monitors pulse rate and breathing rate through camera
- **Speech Analysis**: Detects filler words (uh, um, ah), analyzes tone, and provides feedback
- **ElevenLabs Integration**: High-quality AI voice synthesis for interview questions
- **Google Home Integration**: Cast interview questions to Google Home devices
- **Interview Simulation**: Practice with common interview questions
- **Real-time Feedback**: Get instant feedback on your performance

## Setup

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator (for Mac) or Android Emulator
- For physical devices: Expo Go app

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
Create a `.env` file in the root directory:
```
EXPO_PUBLIC_ELEVENLABS_API_KEY=your_elevenlabs_api_key_here
EXPO_PUBLIC_GOOGLE_HOME_IP=your_google_home_ip_address
```

3. Start the development server:
```bash
npm start
```

4. Run on your preferred platform:
   - Press `i` for iOS simulator
   - Press `a` for Android emulator
   - Scan QR code with Expo Go app for physical device

## Configuration

### ElevenLabs API

1. Sign up at [ElevenLabs](https://elevenlabs.io)
2. Get your API key from the dashboard
3. Add it to your `.env` file as `EXPO_PUBLIC_ELEVENLABS_API_KEY`

### Google Home Integration

1. Find your Google Home device's IP address (check your router settings)
2. Add it to your `.env` file as `EXPO_PUBLIC_GOOGLE_HOME_IP`
3. Ensure your device and Google Home are on the same network

### Facial Recognition

The app uses Expo Face Detector for basic facial recognition. **Note:** `expo-face-detector` may have compatibility issues with newer Expo SDK versions. If you encounter issues:

1. For development: The current implementation uses simplified algorithms for demonstration
2. For production: Consider integrating:
   - `react-native-vision-camera` with face detection plugins
   - MediaPipe Face Mesh
   - TensorFlow Lite
   - Custom rPPG (remote photoplethysmography) algorithms for accurate pulse detection

## Project Structure

```
preplab/
├── App.js                 # Main app component with navigation
├── src/
│   ├── screens/
│   │   ├── HomeScreen.js      # Landing screen
│   │   ├── InterviewScreen.js # Main interview practice screen
│   │   └── ResultsScreen.js   # Results and feedback screen
│   └── services/
│       ├── elevenlabs.js           # ElevenLabs API integration
│       ├── googleHome.js            # Google Home integration
│       ├── speechAnalysis.js       # Speech pattern analysis
│       └── facialRecognition.js    # Facial recognition and vital signs
├── package.json
└── app.json
```

## Usage

1. **Start a Practice Session**: Tap "Start Practice Interview" on the home screen
2. **Listen to Questions**: Tap "Play Question" to hear the interview question (uses ElevenLabs)
3. **Record Your Answer**: Tap "Start Answering" to begin recording
4. **Get Feedback**: After stopping, view real-time analysis of your speech and vital signs
5. **Review Results**: After completing all questions, see your overall performance

## Technologies Used

- **React Native** with Expo
- **Expo Camera** for camera access
- **Expo Face Detector** for facial recognition
- **Expo AV** for audio recording and playback
- **Expo Speech** for text-to-speech fallback
- **ElevenLabs API** for voice synthesis
- **Axios** for API calls
- **React Navigation** for navigation

## Notes

- The current facial recognition implementation uses simplified algorithms for pulse and breathing rate detection
- For production use, consider implementing more sophisticated rPPG algorithms
- Speech-to-text functionality requires integration with services like Google Cloud Speech-to-Text or AWS Transcribe
- The app requires camera and microphone permissions

## License

MIT

