/// <reference types="vite/client" />
/**
 * Client-side AI gateway adapter.
 *
 * This file intentionally contains no provider API keys. All model calls go
 * through the application's server-side /api/ai gateway. When the gateway is
 * not deployed or no provider is configured, calls return null and the local
 * grounded retrieval engine answers instead.
 */

import { ConversationMessage } from '../types';
import { db } from './databaseService';

export type AIAssistantScope = 'public' | 'interns_os';

export interface AIEvidence {
  title: string;
  sourceUrl?: string;
  excerpt: string;
  section?: string;
  docId?: string;
  chunkId?: string;
}

export interface AIProviderStatus {
  /**
   * Retained for backward compatibility with existing status displays.
   * It always stays false: provider credentials are never present in the
   * browser in this architecture.
   */
  hasApiKey: boolean;
  mode: 'live-llm' | 'local-verified';
  providerName: string;
  model: string;
  configuredProviders: number;
  available: boolean;
  lastCheckedAt?: string;
}

export interface AIGatewayResult {
  text: string;
  assistant: AIAssistantScope;
  provider: {
    id: string;
    name: string;
    mode: 'cloud' | 'local';
  };
  model: string;
  grounded: boolean;
  fallbackUsed: boolean;
  latencyMs: number;
}

export interface AIChatOptions {
  assistant: AIAssistantScope;
  messages: ConversationMessage[];
  evidence?: AIEvidence[];
}

const LOCAL_STATUS: AIProviderStatus = {
  hasApiKey: false,
  mode: 'local-verified',
  providerName: 'Local Grounded Engine',
  model: 'Local-RAG-v3',
  configuredProviders: 0,
  available: false
};

const STATUS_CACHE_MS = 30_000;
const STATUS_TIMEOUT_MS = 5_000;
const CHAT_TIMEOUT_MS = 40_000;

function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof fetch === 'function';
}

async function fetchWithTimeout(
  input: string,
  init: RequestInit,
  timeoutMs: number
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export class AIProvider {
  private status: AIProviderStatus = { ...LOCAL_STATUS };
  private statusFetchedAt = 0;
  private statusRequest: Promise<AIProviderStatus> | null = null;

  constructor() {
    // Provider status is fetched lazily when an assistant is opened. This
    // avoids a pointless /api/ai/status request (and 404 in static mode) on
    // every page load.
  }

  /**
   * Returns the last known provider state. Never claims a live model unless the
   * server gateway explicitly reported at least one configured provider.
   */
  public getStatus(): AIProviderStatus {
    return this.status;
  }

  public async refreshStatus(force = false): Promise<AIProviderStatus> {
    if (!isBrowser()) return this.status;
    if (!force && Date.now() - this.statusFetchedAt < STATUS_CACHE_MS) {
      return this.status;
    }
    if (this.statusRequest) return this.statusRequest;

    this.statusRequest = this.fetchStatus();
    try {
      return await this.statusRequest;
    } finally {
      this.statusRequest = null;
    }
  }

  private async fetchStatus(): Promise<AIProviderStatus> {
    try {
      const response = await fetchWithTimeout('/api/ai/status', {
        method: 'GET',
        credentials: 'include',
        headers: { Accept: 'application/json' }
      }, STATUS_TIMEOUT_MS);

      if (!response.ok) {
        this.status = { ...LOCAL_STATUS, lastCheckedAt: new Date().toISOString() };
        return this.status;
      }

      const data = await response.json();
      const providers = Array.isArray(data?.providers) ? data.providers : [];
      const configured = providers.filter((provider: any) => provider?.configured === true);
      const live = data?.mode === 'live-llm' && configured.length > 0;

      this.status = {
        hasApiKey: false,
        mode: live ? 'live-llm' : 'local-verified',
        providerName: live
          ? configured.length === 1
            ? String(configured[0].name || 'Server AI Provider')
            : `Server AI Gateway (${configured.length} providers)`
          : 'Local Grounded Engine',
        model: live
          ? configured.map((provider: any) => String(provider.model || '')).filter(Boolean).join(', ')
          : 'Local-RAG-v3',
        configuredProviders: configured.length,
        available: live,
        lastCheckedAt: new Date().toISOString()
      };
    } catch {
      // A static deployment without the API server is an expected state.
      this.status = { ...LOCAL_STATUS, lastCheckedAt: new Date().toISOString() };
    } finally {
      this.statusFetchedAt = Date.now();
    }

    return this.status;
  }

  /**
   * Calls the server gateway. Returns null for every failure mode so callers
   * can safely use the local grounded engine without masking errors in UI.
   */
  public async chat(options: AIChatOptions): Promise<AIGatewayResult | null> {
    if (!isBrowser()) return null;

    const messages = options.messages
      .filter(message => message && (message.role === 'user' || message.role === 'assistant'))
      .filter(message => typeof message.content === 'string' && message.content.trim().length > 0)
      .slice(-10)
      .map(message => ({
        role: message.role,
        content: message.content.slice(0, 4000)
      }));

    if (messages.length === 0 || messages[messages.length - 1].role !== 'user') {
      return null;
    }

    const session = db.getActiveSession();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json'
    };
    if (options.assistant === 'interns_os') {
      // The server enforces authentication and role authorization. Without a
      // token there is no reason to send the request.
      if (!session?.token) return null;
      headers.Authorization = `Bearer ${session.token}`;
    }

    try {
      const response = await fetchWithTimeout('/api/ai/chat', {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify({
          assistant: options.assistant,
          messages,
          evidence: (options.evidence || []).slice(0, 6)
        })
      }, CHAT_TIMEOUT_MS);

      if (!response.ok) return null;

      const data = await response.json();
      if (!data?.success || typeof data.answer !== 'string' || !data.answer.trim()) {
        return null;
      }

      const provider = data.provider ?? {};
      const result: AIGatewayResult = {
        text: data.answer.trim(),
        assistant: options.assistant,
        provider: {
          id: String(provider.id || 'unknown'),
          name: String(provider.name || 'Server AI Provider'),
          mode: provider.mode === 'local' ? 'local' : 'cloud'
        },
        model: String(data.model || 'unknown'),
        grounded: data.grounded === true,
        fallbackUsed: data.fallbackUsed === true,
        latencyMs: Number(data.latencyMs) || 0
      };

      // Keep the displayed status aligned with the provider that actually
      // answered, including fallback and local-inference cases.
      this.status = {
        ...this.status,
        hasApiKey: false,
        mode: 'live-llm',
        providerName: result.provider.name,
        model: result.model,
        available: true,
        lastCheckedAt: new Date().toISOString()
      };

      return result;
    } catch {
      return null;
    }
  }

  /**
   * Backward-compatible helper for existing callers. Prefer chat() when
   * provider metadata or evidence is needed.
   */
  public async generateWithLiveLLM(
    prompt: string,
    history: ConversationMessage[] = [],
    _systemContext?: string,
    options: { assistant?: AIAssistantScope; evidence?: AIEvidence[] } = {}
  ): Promise<string | null> {
    const result = await this.chat({
      assistant: options.assistant ?? 'public',
      messages: [...history, { role: 'user', content: prompt }],
      evidence: options.evidence
    });
    return result?.text ?? null;
  }
}

export const aiProvider = new AIProvider();
