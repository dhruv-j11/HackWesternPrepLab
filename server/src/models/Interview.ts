import mongoose, { Document, Schema } from 'mongoose';

export interface IInterview extends Document {
  userId: mongoose.Types.ObjectId;
  jobTitle: string;
  jobDescription: string;
  resumeUrl: string;
  questions: {
    question: string;
    expectedTopics: string[];
  }[];
  responses: {
    questionIndex: number;
    transcript: string;
    audioUrl?: string;
    duration: number;
    timestamp: Date;
  }[];
  biometrics?: {
    heartRate: number[];
    breathingRate: number[];
    lighting?: number[];
    soundLevel?: number[];
    blinkingRate?: number[];
    eyeContact?: number[];
    posture?: number[];
    timestamps: Date[];
  };
  score: number;
  feedback: string;
  detailedReport?: string;
  emailSent: boolean;
  createdAt: Date;
  completedAt?: Date;
}

const interviewSchema = new Schema<IInterview>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  jobTitle: {
    type: String,
    required: true
  },
  jobDescription: {
    type: String,
    required: true
  },
  resumeUrl: {
    type: String,
    required: true
  },
  questions: [{
    question: { type: String, required: true },
    expectedTopics: [String]
  }],
  responses: [{
    questionIndex: Number,
    transcript: String,
    audioUrl: String,
    duration: Number,
    timestamp: { type: Date, default: Date.now }
  }],
  biometrics: {
    heartRate: [Number],
    breathingRate: [Number],
    lighting: [Number],
    soundLevel: [Number],
    blinkingRate: [Number],
    eyeContact: [Number],
    posture: [Number],
    timestamps: [Date]
  },
  score: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  feedback: String,
  detailedReport: String,
  emailSent: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  completedAt: Date
});

export default mongoose.model<IInterview>('Interview', interviewSchema);
