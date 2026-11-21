export type UserRole = 'candidate' | 'corporate' | 'campus' | 'intern' | 'guest';

export interface UserSession {
  isAuthenticated: boolean;
  role: UserRole;
  name: string;
  email: string;
  avatar?: string;
  internId?: string;
}

const DEFAULT_GUEST: UserSession = {
  isAuthenticated: false,
  role: 'guest',
  name: 'Guest Visitor',
  email: 'guest@uptoskills.com'
};

const DEFAULT_INTERN: UserSession = {
  isAuthenticated: true,
  role: 'intern',
  name: 'Dev Intern (Synthetic Profile)',
  email: 'intern.synthetic@uptoskills.com',
  internId: 'INT-2026-904'
};

class MockAuthService {
  private currentSession: UserSession = { ...DEFAULT_GUEST };
  private listeners: Array<(session: UserSession) => void> = [];

  constructor() {
    // Check local storage for persistent prototype session
    try {
      const saved = localStorage.getItem('uptoskills_proto_session');
      if (saved) {
        this.currentSession = JSON.parse(saved);
      }
    } catch {
      // Ignore in non-browser env
    }
  }

  public getSession(): UserSession {
    return this.currentSession;
  }

  public loginAs(role: UserRole, customName?: string): UserSession {
    this.currentSession = {
      isAuthenticated: true,
      role,
      name: customName || (role === 'intern' ? 'Dev Intern (Synthetic)' : `${role.toUpperCase()} User`),
      email: `${role.toLowerCase()}@example.com`,
      internId: role === 'intern' ? 'INT-2026-904' : undefined
    };
    this.persist();
    return this.currentSession;
  }

  public logout(): void {
    this.currentSession = { ...DEFAULT_GUEST };
    this.persist();
  }

  public subscribe(listener: (session: UserSession) => void): () => void {
    this.listeners.push(listener);
    listener(this.currentSession);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private persist(): void {
    try {
      localStorage.setItem('uptoskills_proto_session', JSON.stringify(this.currentSession));
    } catch {
      // Ignore
    }
    this.listeners.forEach(l => l(this.currentSession));
  }
}

export const mockAuthService = new MockAuthService();
