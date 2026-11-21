/// <reference types="vite/client" />
import { ConversationMessage, RagResponse } from '../types';

export interface AIProviderStatus {
  hasApiKey: boolean;
  providerName: string;
  mode: 'live-llm' | 'local-verified';
  model: string;
}

export class AIProvider {
  private apiKey: string | null = null;
  private model = 'gemini-1.5-flash';

  constructor() {
    // Check for Vite environment variable or global window config
    const metaEnv = (import.meta as unknown as { env?: Record<string, string> }).env;
    const envKey = (metaEnv && metaEnv.VITE_GEMINI_API_KEY)
      || (typeof window !== 'undefined' && (window as unknown as { ENV?: { GEMINI_API_KEY?: string } }).ENV?.GEMINI_API_KEY)
      || null;

    if (envKey && typeof envKey === 'string' && envKey.trim().length > 10) {
      this.apiKey = envKey.trim();
    }
  }

  public getStatus(): AIProviderStatus {
    return {
      hasApiKey: Boolean(this.apiKey),
      providerName: this.apiKey ? 'Google Gemini API' : 'Local Grounded Engine',
      mode: this.apiKey ? 'live-llm' : 'local-verified',
      model: this.apiKey ? this.model : 'Local-RAG-v2'
    };
  }

  /**
   * Calls a live LLM if an API key is configured.
   * If not configured, returns null so the local contextual engine handles the query.
   */
  public async generateWithLiveLLM(
    prompt: string,
    history: ConversationMessage[] = [],
    systemContext?: string
  ): Promise<string | null> {
    if (!this.apiKey) {
      return null;
    }

    try {
      const contents = [];

      // Add system prompt as initial turn or system instruction if supported
      if (systemContext) {
        contents.push({
          role: 'user',
          parts: [{ text: `System Instructions: ${systemContext}` }]
        });
        contents.push({
          role: 'model',
          parts: [{ text: 'Understood. I will follow these instructions.' }]
        });
      }

      // Add conversation history
      for (const msg of history) {
        contents.push({
          role: msg.role === 'user' ? 'user' : 'model',
          parts: [{ text: msg.content }]
        });
      }

      // Add current user prompt
      contents.push({
        role: 'user',
        parts: [{ text: prompt }]
      });

      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent?key=${this.apiKey}`;
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents,
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 800
          }
        })
      });

      if (!response.ok) {
        console.warn(`Gemini API returned status ${response.status}. Falling back to local engine.`);
        return null;
      }

      const data = await response.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      return text || null;
    } catch (err) {
      console.warn('Failed to call live LLM API, falling back safely:', err);
      return null;
    }
  }
}

export const aiProvider = new AIProvider();
