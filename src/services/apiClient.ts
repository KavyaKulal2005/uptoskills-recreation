/**
 * Unified API Client for UpToSkills & UpToSkills Interns OS.
 * 
 * Interacts with the backend REST API (/api/*) when available.
 * If running in offline static mode or during client-only tests,
 * gracefully routes to local databaseService while preserving exact
 * connection telemetry (never masks failure).
 */

import { db, SessionRecord, TaskRecord, InternRequestRecord, CompetitionRecord } from './databaseService';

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
        credentials: 'include',
        cache: 'no-store',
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
        credentials: 'include',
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
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: passwordRaw })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.session) {
          // Persist the backend-issued session so route guards and refreshes use it.
          db.setActiveSession(data.session as SessionRecord);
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
    db.logout();
    if (session?.token) {
      try {
        await fetch(`${this.baseUrl}/api/auth/logout`, {
          method: 'POST',
          credentials: 'include',
          headers: { 'Authorization': `Bearer ${session.token}` }
        });
      } catch {
        // Ignore
      }
    }
    return { success: true };
  }

  public getActiveSession(): SessionRecord | null {
    return db.getActiveSession();
  }

  // ================= TASKS =================

  public getTasks(internId?: string): TaskRecord[] {
    const session = db.getActiveSession();
    if (!session) return [];
    if (session.role === 'admin') return internId ? db.getTasksByIntern(internId) : db.getAllTasks();
    if (!session.internId || (internId && internId !== session.internId)) return [];
    return db.getTasksByIntern(session.internId);
  }

  public async getTasksForCurrentUser(): Promise<TaskRecord[]> {
    const session = db.getActiveSession();
    if (!session) return [];

    try {
      const res = await fetch(`${this.baseUrl}/api/tasks`, {
        credentials: 'include',
        headers: { Authorization: `Bearer ${session.token}`, Accept: 'application/json' }
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.tasks)) {
          return data.tasks
            .map((task: Record<string, unknown>): TaskRecord => ({
              id: String(task.id ?? ''),
              internId: String(task.internId ?? task.intern_id ?? ''),
              title: String(task.title ?? ''),
              description: String(task.description ?? ''),
              domain: String(task.domain ?? task.category ?? ''),
              status: task.status === 'approved' || task.status === 'submitted' || task.status === 'in_progress' ? task.status : 'pending',
              deadline: String(task.deadline ?? ''),
              proofUrl: (task.proofUrl ?? task.proof_url) as string | undefined,
              proofNotes: (task.proofNotes ?? task.proof_notes) as string | undefined,
              submittedAt: (task.submittedAt ?? task.submitted_at) as string | undefined,
              rating: typeof task.rating === 'number' ? task.rating : undefined,
              feedback: task.feedback as string | undefined
            }))
            .filter((task: TaskRecord) => session.role === 'admin' || task.internId === session.internId);
        }
      }
    } catch {
      // The API is optional for static/offline builds; use account-scoped local storage.
    }

    return this.getTasks();
  }

  public submitTaskProof(taskId: string, proofUrl: string, notes: string) {
    const session = db.getActiveSession();
    if (!session) return { success: false, error: 'Authentication required.' };
    return db.submitTaskProof(taskId, proofUrl, notes, session.role === 'admin' ? undefined : session.internId);
  }

  public async submitTaskProofForCurrentUser(taskId: string, proofUrl: string, notes: string) {
    const session = db.getActiveSession();
    if (!session) return { success: false, error: 'Authentication required.' };

    try {
      const res = await fetch(`${this.baseUrl}/api/tasks/${encodeURIComponent(taskId)}/proof`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          Authorization: `Bearer ${session.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ proofUrl, notes })
      });
      if (res.ok) {
        const data = await res.json();
        const rawTask = data.task as Record<string, unknown>;
        const task: TaskRecord = {
          id: String(rawTask.id ?? taskId),
          internId: String(rawTask.internId ?? rawTask.intern_id ?? session.internId ?? ''),
          title: String(rawTask.title ?? ''),
          description: String(rawTask.description ?? ''),
          domain: String(rawTask.domain ?? ''),
          status: 'submitted',
          deadline: String(rawTask.deadline ?? ''),
          proofUrl: String(rawTask.proofUrl ?? rawTask.proof_url ?? proofUrl),
          proofNotes: String(rawTask.proofNotes ?? rawTask.proof_notes ?? notes),
          submittedAt: String(rawTask.submittedAt ?? rawTask.submitted_at ?? new Date().toISOString()),
          rating: typeof rawTask.rating === 'number' ? rawTask.rating : undefined,
          feedback: rawTask.feedback as string | undefined
        };
        db.assignTask(task);
        return { success: true, task };
      }
    } catch {
      // Local task storage remains available for static/offline builds.
    }

    return this.submitTaskProof(taskId, proofUrl, notes);
  }

  // ================= REQUESTS =================

  public getRequests(internId?: string): InternRequestRecord[] {
    const session = db.getActiveSession();
    if (!session) return [];
    if (session.role === 'admin') return internId ? db.getRequestsByIntern(internId) : db.getAllRequests();
    if (!session.internId || (internId && internId !== session.internId)) return [];
    return db.getRequestsByIntern(session.internId);
  }

  public createRequest(internId: string, _internName: string, type: any, reason: string, startDate?: string, endDate?: string) {
    const session = db.getActiveSession();
    if (!session?.internId || session.internId !== internId || session.role !== 'intern') return null;
    return db.createRequest(session.internId, session.name, type, reason, startDate, endDate);
  }

  // ================= COMPETITIONS =================

  public getCompetitions(): CompetitionRecord[] {
    return db.getCompetitions();
  }

  public toggleCompetition(id: string): boolean {
    const session = db.getActiveSession();
    return session ? db.toggleCompetitionRegistration(id, session.userId) : false;
  }
}

export const apiClient = new ApiClient();
