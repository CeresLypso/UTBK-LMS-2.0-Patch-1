'use client';

import { AiMode, AiQuestionContext } from '@/types/ai';

export const AI_COGNITIVE_EVENT_NAME = 'snbt_open_ai_cognitive';
export const AI_COGNITIVE_CLOSE_EVENT_NAME = 'snbt_close_ai_cognitive';

// Backwards compatibility event names
export const AI_INSTINCT_EVENT_NAME = AI_COGNITIVE_EVENT_NAME;
export const AI_INSTINCT_CLOSE_EVENT_NAME = AI_COGNITIVE_CLOSE_EVENT_NAME;

export interface OpenAiCognitiveDetail {
  mode?: AiMode;
  question?: AiQuestionContext;
  questionContext?: AiQuestionContext;
  prompt?: string;
  autoSend?: boolean;
  autoTriggerPrompt?: string;
  targetUniversity?: string;
  targetMajor?: string;
}

export type OpenAiInstinctDetail = OpenAiCognitiveDetail;

/**
 * Triggers the AI Cognitive Drawer to open anywhere in the application.
 * Can pass question context, specific mode, or auto-submit prompt.
 */
export function openAiCognitive(detail?: OpenAiCognitiveDetail): void {
  if (typeof window === 'undefined') return;
  const event = new CustomEvent<OpenAiCognitiveDetail>(AI_COGNITIVE_EVENT_NAME, {
    detail: detail || {},
  });
  window.dispatchEvent(event);
  // Also dispatch legacy event for any listeners
  window.dispatchEvent(new CustomEvent('snbt_open_ai_instinct', { detail: detail || {} }));
}

export const openAiInstinct = openAiCognitive;

/**
 * Closes the AI Cognitive Drawer.
 */
export function closeAiCognitive(): void {
  if (typeof window === 'undefined') return;
  const event = new CustomEvent(AI_COGNITIVE_CLOSE_EVENT_NAME);
  window.dispatchEvent(event);
  window.dispatchEvent(new CustomEvent('snbt_close_ai_instinct'));
}

export const closeAiInstinct = closeAiCognitive;
