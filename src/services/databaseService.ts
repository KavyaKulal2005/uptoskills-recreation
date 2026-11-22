/**
 * DatabaseService — Robust client-side database layer with persistence,
 * relational entities, schema migrations, and full CRUD operations.
 * 
 * Supports:
 * - Users, Roles (candidate, intern, team_lead, admin)
 * - Sessions & Auth tokens
 * - Intern tasks & proof submissions
 * - Intern requests & leaves
 * - Registered competitions
 * - Dynamic knowledge documents for RAG
 */

export type UserRole = 'candidate' | 'intern' | 'team_lead' | 'admin' | 'corporate' | 'campus' | 'guest';

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  avatar?: string;
  coins: number;
  xp: number;
  profileProgress: number; // e.g. 28%
  internId?: string;
  createdAt: string;
}

export interface SessionRecord {
  token: string;
  userId: string;
  role: UserRole;
  name: string;
  email: string;
  avatar?: string;
  internId?: string;
  coins?: number;
  xp?: number;
  profileProgress?: number;
  createdAt: string;
  expiresAt: string;
}

export interface TaskRecord {
  id: string;
  internId: string;
  title: string;
  description: string;
  domain: string;
  status: 'pending' | 'in_progress' | 'submitted' | 'approved';
  deadline: string;
  proofUrl?: string;
  proofNotes?: string;
  submittedAt?: string;
  rating?: number;
  feedback?: string;
}

export interface InternRequestRecord {
  id: string;
  internId: string;
  internName: string;
  type: 'leave' | 'dispensation' | 'escalation' | 'technical';
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  startDate?: string;
  endDate?: string;
  submittedAt: string;
}

export interface CompetitionRecord {
  id: string;
  title: string;
  type: 'Hackathon' | 'CTF' | 'Coding' | 'Design';
  mode: 'Online' | 'Offline' | 'Hybrid';
  date: string;
  registered: boolean;
  registeredUserIds?: string[];
  bannerUrl?: string;
}

export interface DynamicKnowledgeDoc {
  id: string;
  title: string;
  category: string;
  audience: 'public' | 'interns_os' | 'shared' | 'admin';
  content: string;
  tags: string[];
  sourceUrl: string;
  isCustom?: boolean;
  createdAt: string;
}

// In-Memory state backed by localStorage
class DatabaseService {
  private users: Map<string, UserRecord> = new Map();
  private sessions: Map<string, SessionRecord> = new Map();
  private tasks: Map<string, TaskRecord> = new Map();
  private requests: Map<string, InternRequestRecord> = new Map();
  private competitions: Map<string, CompetitionRecord> = new Map();
  private knowledgeDocs: Map<string, DynamicKnowledgeDoc> = new Map();
  private initialized = false;
  private isLoggedOut = false;

  constructor() {
    this.init();
  }

  private init() {
    if (this.initialized) return;

    // Load from storage or seed
    this.loadFromStorage();
    this.initialized = true;
  }

  private loadFromStorage() {
    if (typeof window === 'undefined') {
      this.seedInitialUsers();
      this.seedInitialTasks();
      this.seedInitialRequests();
      this.seedInitialCompetitions();
      return;
    }

    try {
      const storedUsers = localStorage.getItem('uptoskills_db_users');
      if (storedUsers) {
        const parsed: UserRecord[] = JSON.parse(storedUsers);
        parsed.forEach(u => this.users.set(u.id, u));
      } else {
        this.seedInitialUsers();
      }

      const storedTasks = localStorage.getItem('uptoskills_db_tasks');
      if (storedTasks) {
        const parsed: TaskRecord[] = JSON.parse(storedTasks);
        parsed.forEach(t => this.tasks.set(t.id, t));
      } else {
        this.seedInitialTasks();
      }

      const storedRequests = localStorage.getItem('uptoskills_db_requests');
      if (storedRequests) {
        const parsed: InternRequestRecord[] = JSON.parse(storedRequests);
        parsed.forEach(r => this.requests.set(r.id, r));
      } else {
        this.seedInitialRequests();
      }

      const storedComps = localStorage.getItem('uptoskills_db_competitions');
      if (storedComps) {
        const parsed: CompetitionRecord[] = JSON.parse(storedComps);
        parsed.forEach(c => this.competitions.set(c.id, c));
      } else {
        this.seedInitialCompetitions();
      }

      const storedDocs = localStorage.getItem('uptoskills_db_knowledge');
      if (storedDocs) {
        const parsed: DynamicKnowledgeDoc[] = JSON.parse(storedDocs);
        parsed.forEach(d => this.knowledgeDocs.set(d.id, d));
      }

      // Restore active session
      const storedSession = localStorage.getItem('uptoskills_db_active_session');
      if (storedSession) {
        const session: SessionRecord = JSON.parse(storedSession);
        if (this.isValidSession(session)) {
          this.sessions.set(session.token, session);
        } else {
          localStorage.removeItem('uptoskills_db_active_session');
        }
      }

      // Remove credentials and profile data left by earlier screenshot/demo builds.
      this.removeLegacyDemoData();
    } catch (e) {
      console.warn('Could not read from localStorage, using memory storage:', e);
      this.seedInitialUsers();
      this.seedInitialTasks();
      this.seedInitialRequests();
      this.seedInitialCompetitions();
    }
  }

  private removeLegacyDemoData() {
    const legacyIds = new Set(['usr-kapil-01', 'usr-demo-intern-01', 'usr-admin-01', 'usr-candidate-01']);
    const legacyEmails = new Set([
      'bhimchandrabiswas26@gmail.com',
      'intern@uptoskills.com',
      'admin@uptoskills.com',
      'student@example.com'
    ]);
    const removedInternIds = new Set<string>(['INT-2026-904', 'INT-2026-001']);

    const removedUserIds = new Set<string>();
    for (const [id, user] of this.users) {
      if (legacyIds.has(id) || legacyEmails.has(user.email.toLowerCase())) {
        removedUserIds.add(id);
        if (user.internId) removedInternIds.add(user.internId);
        this.users.delete(id);
      }
    }

    if (removedInternIds.size) {
      for (const [id, task] of this.tasks) {
        if (removedInternIds.has(task.internId)) this.tasks.delete(id);
      }
      for (const [id, request] of this.requests) {
        if (removedInternIds.has(request.internId)) this.requests.delete(id);
      }
    }

    try {
      localStorage.removeItem('uptoskills_proto_session');
      const savedSession = localStorage.getItem('uptoskills_db_active_session');
      if (savedSession) {
        const session = JSON.parse(savedSession) as SessionRecord;
        if (removedUserIds.has(session.userId) || legacyIds.has(session.userId) || legacyEmails.has(String(session.email ?? '').toLowerCase()) || !this.isValidSession(session)) {
          localStorage.removeItem('uptoskills_db_active_session');
        }
      }
    } catch {
      // Storage may be unavailable in private or server contexts.
    }
    for (const [token, session] of this.sessions) {
      if (removedUserIds.has(session.userId) || legacyIds.has(session.userId) || legacyEmails.has(String(session.email ?? '').toLowerCase())) this.sessions.delete(token);
    }
    this.saveToStorage();
  }

  private saveToStorage() {
    try {
      if (typeof window === 'undefined') return;
      localStorage.setItem('uptoskills_db_users', JSON.stringify(Array.from(this.users.values())));
      localStorage.setItem('uptoskills_db_tasks', JSON.stringify(Array.from(this.tasks.values())));
      localStorage.setItem('uptoskills_db_requests', JSON.stringify(Array.from(this.requests.values())));
      localStorage.setItem('uptoskills_db_competitions', JSON.stringify(Array.from(this.competitions.values())));
      localStorage.setItem('uptoskills_db_knowledge', JSON.stringify(Array.from(this.knowledgeDocs.values())));
    } catch {
      // Ignore
    }
  }

  private seedInitialUsers() {
    this.saveToStorage();
  }

  private seedInitialTasks() {
    this.saveToStorage();
  }

  private seedInitialRequests() {
    this.saveToStorage();
  }

  private seedInitialCompetitions() {
    const initialComps: CompetitionRecord[] = [
      {
        id: 'comp-01',
        title: 'CODEFEST 2026 National Hackathon',
        type: 'Hackathon',
        mode: 'Online',
        date: 'Dec 15, 2026',
        registered: false
      },
      {
        id: 'comp-02',
        title: 'Evil Trust CTF Security Challenge',
        type: 'CTF',
        mode: 'Online',
        date: 'Oct 24, 2026',
        registered: false
      },
      {
        id: 'comp-03',
        title: 'Startupthon 2.0 Venture Pitch',
        type: 'Coding',
        mode: 'Hybrid',
        date: 'Jan 10, 2027',
        registered: false
      }
    ];
    initialComps.forEach(c => this.competitions.set(c.id, c));
    this.saveToStorage();
  }

  public hashPassword(raw: string): string {
    // Simple deterministic salt hash for demo/offline prototype
    let hash = 0;
    const str = `upto_salt_${raw}`;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash |= 0;
    }
    return `hash_${Math.abs(hash).toString(16)}`;
  }

  // ================= USER & AUTH CRUD =================

  public registerUser(name: string, email: string, passwordRaw: string, role: UserRole = 'candidate'): { success: boolean; user?: UserRecord; error?: string } {
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim();

    if (!cleanEmail || !cleanName || !passwordRaw) {
      return { success: false, error: 'All fields (name, email, password) are required.' };
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      return { success: false, error: 'Please enter a valid email address (e.g. user@domain.com).' };
    }

    if (passwordRaw.length < 6) {
      return { success: false, error: 'Password must be at least 6 characters long.' };
    }

    if (role !== 'candidate' && role !== 'intern') {
      return { success: false, error: 'This account type cannot be created through public registration.' };
    }

    // Check duplicate
    for (const u of this.users.values()) {
      if (u.email.toLowerCase() === cleanEmail) {
        return { success: false, error: 'An account with this email address already exists.' };
      }
    }

    const id = `usr-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    const newUser: UserRecord = {
      id,
      name: cleanName,
      email: cleanEmail,
      passwordHash: this.hashPassword(passwordRaw),
      role,
      coins: 0,
      xp: 0,
      profileProgress: 15,
      internId: role === 'intern' ? `INT-${id.slice(4).toUpperCase()}` : undefined,
      createdAt: new Date().toISOString()
    };

    this.users.set(newUser.id, newUser);
    this.saveToStorage();
    return { success: true, user: newUser };
  }

  public authenticate(email: string, passwordRaw: string): { success: boolean; session?: SessionRecord; error?: string } {
    this.isLoggedOut = false;
    const cleanEmail = email.trim().toLowerCase();

    let foundUser: UserRecord | undefined;
    for (const u of this.users.values()) {
      if (u.email.toLowerCase() === cleanEmail) {
        foundUser = u;
        break;
      }
    }

    if (!foundUser) {
      return { success: false, error: 'No account found with this email. Please check your spelling or register.' };
    }

    if (foundUser.passwordHash !== this.hashPassword(passwordRaw)) {
      return { success: false, error: 'Incorrect password. Please try again.' };
    }

    // Create session token
    const token = `tok_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(); // 7 days

    const session: SessionRecord = {
      token,
      userId: foundUser.id,
      role: foundUser.role,
      name: foundUser.name,
      email: foundUser.email,
      avatar: foundUser.avatar,
      internId: foundUser.internId,
      coins: foundUser.coins,
      xp: foundUser.xp,
      profileProgress: foundUser.profileProgress,
      createdAt: new Date().toISOString(),
      expiresAt
    };

    this.sessions.clear();
    this.sessions.set(token, session);
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem('uptoskills_logged_out');
        localStorage.setItem('uptoskills_db_active_session', JSON.stringify(session));
      }
    } catch {
      // Ignore
    }

    return { success: true, session };
  }

  public getActiveSession(): SessionRecord | null {
    if (this.isLoggedOut) {
      return null;
    }

    try {
      if (typeof localStorage !== 'undefined') {
        const isLoggedOut = localStorage.getItem('uptoskills_logged_out');
        if (isLoggedOut === 'true') {
          return null;
        }

        const stored = localStorage.getItem('uptoskills_db_active_session');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (this.isValidSession(parsed)) {
            return parsed;
          }
          localStorage.removeItem('uptoskills_db_active_session');
        }
      }
    } catch {
      // Fallback
    }

    const inMemorySession = Array.from(this.sessions.values()).find(session => this.isValidSession(session));
    return inMemorySession ?? null;
  }

  private isValidSession(session: SessionRecord): boolean {
    return Boolean(
      session && typeof session.token === 'string' && typeof session.userId === 'string' &&
      Number.isFinite(Date.parse(session.expiresAt)) && Date.parse(session.expiresAt) > Date.now()
    );
  }

  public setActiveSession(session: SessionRecord): void {
    this.isLoggedOut = false;
    this.sessions.clear();
    this.sessions.set(session.token, session);
    try {
      localStorage.removeItem('uptoskills_logged_out');
      localStorage.setItem('uptoskills_db_active_session', JSON.stringify(session));
    } catch {
      // Keep an in-memory session when browser storage is unavailable.
    }
  }

  public logout(token?: string): void {
    this.isLoggedOut = true;
    if (token) this.sessions.delete(token);
    else this.sessions.clear();
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem('uptoskills_db_active_session');
        localStorage.setItem('uptoskills_logged_out', 'true');
      }
    } catch {
      // Ignore
    }
  }

  public getUserById(id: string): UserRecord | undefined {
    return this.users.get(id);
  }

  public updateUserProfile(id: string, updates: Pick<UserRecord, 'name' | 'email'>): boolean {
    const user = this.users.get(id);
    if (!user) return false;
    const name = updates.name.trim();
    const email = updates.email.trim().toLowerCase();
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return false;
    if (Array.from(this.users.values()).some(other => other.id !== id && other.email.toLowerCase() === email)) return false;
    user.name = name;
    user.email = email;
    this.users.set(id, user);
    for (const [token, session] of this.sessions) {
      if (session.userId === id) this.sessions.set(token, { ...session, name, email });
    }
    const active = this.getActiveSession();
    if (active?.userId === id) this.setActiveSession({ ...active, name, email });
    this.saveToStorage();
    return true;
  }

  public getAllUsers(): UserRecord[] {
    return Array.from(this.users.values());
  }

  // ================= TASKS & PROOFS =================

  public getTasksByIntern(internId: string): TaskRecord[] {
    return Array.from(this.tasks.values()).filter(t => t.internId === internId);
  }

  public getAllTasks(): TaskRecord[] {
    return Array.from(this.tasks.values());
  }

  public assignTask(task: TaskRecord): void {
    this.tasks.set(task.id, { ...task });
    this.saveToStorage();
  }

  public submitTaskProof(taskId: string, proofUrl: string, notes: string, internId?: string): { success: boolean; task?: TaskRecord; error?: string } {
    const task = this.tasks.get(taskId);
    if (!task) return { success: false, error: 'Task not found.' };
    if (internId && task.internId !== internId) return { success: false, error: 'Task not found.' };

    task.status = 'submitted';
    task.proofUrl = proofUrl.trim();
    task.proofNotes = notes.trim();
    task.submittedAt = new Date().toISOString();

    this.tasks.set(taskId, task);
    this.saveToStorage();
    return { success: true, task };
  }

  // ================= REQUESTS & LEAVES =================

  public createRequest(internId: string, internName: string, type: InternRequestRecord['type'], reason: string, startDate?: string, endDate?: string): InternRequestRecord {
    const req: InternRequestRecord = {
      id: `REQ-${Math.floor(100 + Math.random() * 900)}`,
      internId,
      internName,
      type,
      reason,
      status: 'pending',
      startDate,
      endDate,
      submittedAt: new Date().toISOString()
    };
    this.requests.set(req.id, req);
    this.saveToStorage();
    return req;
  }

  public getRequestsByIntern(internId: string): InternRequestRecord[] {
    return Array.from(this.requests.values()).filter(r => r.internId === internId);
  }

  public getAllRequests(): InternRequestRecord[] {
    return Array.from(this.requests.values());
  }

  // ================= COMPETITIONS =================

  public getCompetitions(): CompetitionRecord[] {
    return Array.from(this.competitions.values());
  }

  public getRegisteredCompetitions(userId: string): CompetitionRecord[] {
    return Array.from(this.competitions.values()).filter(c => c.registeredUserIds?.includes(userId));
  }

  public toggleCompetitionRegistration(compId: string, userId: string): boolean {
    const comp = this.competitions.get(compId);
    if (!comp) return false;
    const userIds = new Set(comp.registeredUserIds ?? []);
    if (userIds.has(userId)) userIds.delete(userId);
    else userIds.add(userId);
    comp.registeredUserIds = Array.from(userIds);
    comp.registered = comp.registeredUserIds.length > 0;
    this.competitions.set(compId, comp);
    this.saveToStorage();
    return userIds.has(userId);
  }

  // ================= KNOWLEDGE BASE (RAG INGESTION) =================

  public addKnowledgeDoc(doc: Omit<DynamicKnowledgeDoc, 'id' | 'createdAt'>): DynamicKnowledgeDoc {
    const id = `KB-DYN-${Date.now().toString(36).toUpperCase()}`;
    const newDoc: DynamicKnowledgeDoc = {
      ...doc,
      id,
      isCustom: true,
      createdAt: new Date().toISOString()
    };
    this.knowledgeDocs.set(id, newDoc);
    this.saveToStorage();
    return newDoc;
  }

  public deleteKnowledgeDoc(id: string): boolean {
    const deleted = this.knowledgeDocs.delete(id);
    if (deleted) this.saveToStorage();
    return deleted;
  }

  public getDynamicKnowledgeDocs(): DynamicKnowledgeDoc[] {
    return Array.from(this.knowledgeDocs.values());
  }
}

export const db = new DatabaseService();
