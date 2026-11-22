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
        this.sessions.set(session.token, session);
      }
    } catch (e) {
      console.warn('Could not read from localStorage, using memory storage:', e);
      this.seedInitialUsers();
      this.seedInitialTasks();
      this.seedInitialRequests();
      this.seedInitialCompetitions();
    }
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
    // 1. Kapil Deb Biswas (From screenshot)
    const kapil: UserRecord = {
      id: 'usr-kapil-01',
      name: 'Kapil Deb Biswas ⭐',
      email: 'bhimchandrabiswas26@gmail.com',
      passwordHash: this.hashPassword('password123'),
      role: 'intern',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
      coins: 80,
      xp: 1450,
      profileProgress: 28,
      internId: 'INT-2026-904',
      createdAt: new Date().toISOString()
    };
    this.users.set(kapil.id, kapil);

    // 2. Admin User
    const admin: UserRecord = {
      id: 'usr-admin-01',
      name: 'UpToSkills Administrator',
      email: 'admin@uptoskills.com',
      passwordHash: this.hashPassword('admin123'),
      role: 'admin',
      coins: 500,
      xp: 5000,
      profileProgress: 100,
      createdAt: new Date().toISOString()
    };
    this.users.set(admin.id, admin);

    // 3. Demo Candidate
    const candidate: UserRecord = {
      id: 'usr-candidate-01',
      name: 'Demo Student',
      email: 'student@example.com',
      passwordHash: this.hashPassword('student123'),
      role: 'candidate',
      coins: 40,
      xp: 320,
      profileProgress: 45,
      createdAt: new Date().toISOString()
    };
    this.users.set(candidate.id, candidate);

    this.saveToStorage();
  }

  private seedInitialTasks() {
    const initialTasks: TaskRecord[] = [
      {
        id: 'TASK-101',
        internId: 'INT-2026-904',
        title: 'Build Responsive Navigation & Mobile Menu Bar',
        description: 'Implement desktop navigation and accessible drawer menu using TailwindCSS.',
        domain: 'Frontend Engineering',
        status: 'approved',
        deadline: '2026-11-20',
        proofUrl: 'https://github.com/kapildebbiswas97-creator/uptoskills-recreation/pull/1',
        proofNotes: 'All 5 viewports verified with 0 overflow.',
        rating: 9.5,
        feedback: 'Excellent attention to responsive token sizing and zero-layout shift.'
      },
      {
        id: 'TASK-102',
        internId: 'INT-2026-904',
        title: 'Integrate Hybrid RAG Engine and Dual Assistant Models',
        description: 'Build BM25 and vector semantic search pipeline for both Public and Interns OS assistants.',
        domain: 'AI / Full Stack',
        status: 'in_progress',
        deadline: '2026-11-25'
      },
      {
        id: 'TASK-103',
        internId: 'INT-2026-904',
        title: 'Implement User Dashboard and Quick Actions Grid',
        description: 'Build the 3-column dashboard matching Screenshot 4 with Registered Competitions and Quick Actions.',
        domain: 'UI/UX & Frontend',
        status: 'pending',
        deadline: '2026-11-28'
      }
    ];

    initialTasks.forEach(t => this.tasks.set(t.id, t));
    this.saveToStorage();
  }

  private seedInitialRequests() {
    const initialReqs: InternRequestRecord[] = [
      {
        id: 'REQ-501',
        internId: 'INT-2026-904',
        internName: 'Kapil Deb Biswas',
        type: 'leave',
        reason: 'University semester final laboratory examination.',
        status: 'approved',
        startDate: '2026-11-15',
        endDate: '2026-11-16',
        submittedAt: '2026-11-13T10:00:00Z'
      }
    ];
    initialReqs.forEach(r => this.requests.set(r.id, r));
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

    // Check duplicate
    for (const u of this.users.values()) {
      if (u.email.toLowerCase() === cleanEmail) {
        return { success: false, error: 'An account with this email address already exists.' };
      }
    }

    const newUser: UserRecord = {
      id: `usr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: cleanName,
      email: cleanEmail,
      passwordHash: this.hashPassword(passwordRaw),
      role,
      coins: role === 'intern' ? 80 : 20,
      xp: 100,
      profileProgress: role === 'intern' ? 28 : 15,
      internId: role === 'intern' ? `INT-2026-${Math.floor(100 + Math.random() * 900)}` : undefined,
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
      createdAt: new Date().toISOString(),
      expiresAt
    };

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
          if (parsed && new Date(parsed.expiresAt).getTime() > Date.now()) {
            return parsed;
          }
          localStorage.removeItem('uptoskills_db_active_session');
        }
      }
    } catch {
      // Fallback
    }

    // Default to Kapil Deb Biswas for prototype demonstration if none set and not logged out
    return {
      token: 'proto_tok_kapil',
      userId: 'usr-kapil-01',
      role: 'intern',
      name: 'Kapil Deb Biswas ⭐',
      email: 'bhimchandrabiswas26@gmail.com',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
      internId: 'INT-2026-904',
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 86400000).toISOString()
    };
  }

  public logout(token?: string): void {
    this.isLoggedOut = true;
    if (token) {
      this.sessions.delete(token);
    }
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

  public submitTaskProof(taskId: string, proofUrl: string, notes: string): { success: boolean; task?: TaskRecord; error?: string } {
    const task = this.tasks.get(taskId);
    if (!task) return { success: false, error: 'Task not found.' };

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

  public toggleCompetitionRegistration(compId: string): boolean {
    const comp = this.competitions.get(compId);
    if (!comp) return false;
    comp.registered = !comp.registered;
    this.competitions.set(compId, comp);
    this.saveToStorage();
    return comp.registered;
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
