import { SubtestId, QuestionDifficulty, OptionId } from './index';

export type AiMode = 'clue' | 'trick' | 'deconstruct' | 'chat';

export interface AiQuestionOption {
  id?: string | OptionId;
  label?: string;
  text: string;
}

export interface AiQuestionContext {
  id?: string;
  subtestId?: SubtestId | string;
  subtestName?: string;
  topic?: string;
  questionText: string;
  passageTitle?: string;
  passage?: string;
  options?: Array<AiQuestionOption | string>;
  userChoice?: string;
  correctAnswer?: string;
  explanation?: string;
  difficulty?: QuestionDifficulty | string;
  hints?: string[];
}

export interface AiChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  mode?: AiMode;
  questionRef?: {
    id?: string;
    subtestId?: string;
    snippet?: string;
  };
  suggestedFollowUps?: string[];
  isFallback?: boolean;
}

export interface AiCognitiveRequest {
  message: string;
  mode: AiMode;
  questionContext?: AiQuestionContext;
  targetUniversity?: string;
  targetMajor?: string;
  subtestId?: string;
  history?: Array<{ role: 'user' | 'assistant'; content: string }>;
  apiKey?: string;
}

export interface AiCognitiveResponse {
  reply: string;
  mode: AiMode;
  suggestedFollowUps?: string[];
  fallbackUsed?: boolean;
  modelUsed?: string;
  /** Set when Gemini was unavailable and a local template was served instead. */
  errorStatus?: string;
}

// Backwards-compatible aliases
export type AiInstinctRequest = AiCognitiveRequest;
export type AiInstinctResponse = AiCognitiveResponse;
