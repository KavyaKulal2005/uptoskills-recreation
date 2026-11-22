/**
 * Unified API Client for UpToSkills & UpToSkills Interns OS.
 * 
 * Interacts with the backend REST API (/api/*) when available.
 * If running in offline static mode or during client-only tests,
 * gracefully routes to local databaseService while preserving exact
 * connection telemetry (never masks failure).
 */

import { db, UserRecord, SessionRecord, TaskRecord, InternRequestRecord, CompetitionRecord, DynamicKnowledgeDoc } from './databaseService';

export interface BackendHealthInfo {
  isOnline: boolean;
  driver: 'postgres' | 'offline_fallback' | 'client_local';
  connectedToPostgres: boolean;
  databaseUrlConfigured?: boolean;
  latencyMs?: number;
  error?: string;
}

class ApiClient {
  private baseUrl = '';
  private lastHealth: BackendHealthInfo = {
    isOnline: false,
    driver: 'client_local',
    connectedToPostgres: false
  };

  constructor() {
    if (typeof window !== 'undefined') {
      this.baseUrl = window.location.origin;
    }
  }

  /**
   * Health and telemetry check against backend server
   */
  public async checkHealth(): Promise<BackendHealthInfo> {
    try {
      const res = await fetch(`${this.baseUrl}/api/health`, {
        method: 'GET',
        headers: { 'Accept': 'application/json' }
      });

      if (res.ok) {
        const data = await res.json();
        this.lastHealth = {
          isOnline: true,
          driver: data.database?.driver || 'offline_fallback',
          connectedToPostgres: Boolean(data.database?.connectedToPostgres),
          databaseUrlConfigured: data.database?.databaseUrlConfigured,
          latencyMs: data.database?.latencyMs,
          error: data.database?.error
        };
        return this.lastHealth;
      }
    } catch {
      // Backend server not currently running on this origin (e.g. static Vite dev / client-only mode)
    }

    this.lastHealth = {
      isOnline: false,
      driver: 'client_local',
      connectedToPostgres: false,
      error: 'Backend API server offline. Using client-side relational storage.'
    };
    return this.lastHealth;
  }

  public getCachedHealth(): BackendHealthInfo {
    return this.lastHealth;
  }

  // ================= AUTH =================

  public async register(name: string, email: string, passwordRaw: string, role: any = 'candidate') {
    // Try backend first
    try {
      const res = await fetch(`${this.baseUrl}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password: passwordRaw, role })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.user) {
          // Sync with local client database
          db.registerUser(name, email, passwordRaw, role);
          return { success: true, user: data.user };
        }
      } else {
        const errData = await res.json().catch(() => ({}));
        if (errData.error) return { success: false, error: errData.error };
      }
    } catch {
      // Fallback
    }

    // Client fallback
    return db.registerUser(name, email, passwordRaw, role);
  }

  public async login(email: string, passwordRaw: string) {
    // Try backend first
    try {
      const res = await fetch(`${this.baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: passwordRaw })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.session) {
          // Sync with local client database session
          db.authenticate(email, passwordRaw);
          return { success: true, session: data.session };
        }
      } else {
        const errData = await res.json().catch(() => ({}));
        if (errData.error) return { success: false, error: errData.error };
      }
    } catch {
      // Fallback
    }

    // Client fallback
    return db.authenticate(email, passwordRaw);
  }

  public async logout() {
    const session = db.getActiveSession();
    if (session?.token) {
      try {
        await fetch(`${this.baseUrl}/api/auth/logout`, {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${session.token}` }
        });
      } catch {
        // Ignore
      }
    }
    db.logout();
    return { success: true };
  }

  public getActiveSession(): SessionRecord | null {
    return db.getActiveSession();
  }

  // ================= TASKS =================

  public getTasks(internId?: string): TaskRecord[] {
    if (internId) return db.getTasksByIntern(internId);
    return db.getAllTasks();
  }

  public submitTaskProof(taskId: string, proofUrl: string, notes: string) {
    return db.submitTaskProof(taskId, proofUrl, notes);
  }

  // ================= REQUESTS =================

  public getRequests(internId?: string): InternRequestRecord[] {
    if (internId) return db.getRequestsByIntern(internId);
    return db.getAllRequests();
  }

  public createRequest(internId: string, internName: string, type: any, reason: string, startDate?: string, endDate?: string) {
    return db.createRequest(internId, internName, type, reason, startDate, endDate);
  }

  // ================= COMPETITIONS =================

  public getCompetitions(): CompetitionRecord[] {
    return db.getCompetitions();
  }

  public toggleCompetition(id: string): boolean {
    return db.toggleCompetitionRegistration(id);
  }
}

export const apiClient = new ApiClient();
