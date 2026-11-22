/**
 * Real REST API Server for UpToSkills & UpToSkills Interns OS.
 * 
 * Provides:
 * - PostgreSQL integration with automatic schema migration
 * - Health and diagnostic telemetry endpoints
 * - Full Authentication & Role endpoints (/api/auth/*)
 * - Intern tasks, requests, and competitions endpoints
 * - Admin knowledge base documents endpoints
 * - AI RAG conversational support endpoint
 */

import http from 'http';
import url from 'url';
import { postgresService } from './db/postgres';

const PORT = parseInt(process.env.PORT || '5000', 10);

// In-memory fallback database for server-side persistence when PostgreSQL is not configured
interface ServerState {
  users: Map<string, any>;
  sessions: Map<string, any>;
  tasks: Map<string, any>;
  requests: Map<string, any>;
  competitions: Map<string, any>;
  documents: Map<string, any>;
}

const state: ServerState = {
  users: new Map(),
  sessions: new Map(),
  tasks: new Map(),
  requests: new Map(),
  competitions: new Map(),
  documents: new Map()
};

function hashPassword(raw: string): string {
  let hash = 0;
  const str = `upto_salt_${raw}`;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0;
  }
  return `hash_${Math.abs(hash).toString(16)}`;
}

function parseJsonBody(req: http.IncomingMessage): Promise<any> {
  return new Promise((resolve) => {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        resolve({});
      }
    });
  });
}

function sendJson(res: http.ServerResponse, statusCode: number, data: any) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With'
  });
  res.end(JSON.stringify(data));
}

async function resolveSession(token: string): Promise<any | null> {
  let session = state.sessions.get(token);
  if (!session) {
    const rows = await postgresService.query('SELECT * FROM sessions WHERE token = $1 AND expires_at > NOW()', [token]);
    if (rows?.length) session = rows[0];
  }
  const expiry = session?.expiresAt ?? session?.expires_at;
  if (!session || !Number.isFinite(Date.parse(expiry)) || Date.parse(expiry) <= Date.now()) {
    state.sessions.delete(token);
    return null;
  }
  return session;
}

export function createServer(): http.Server {
  const server = http.createServer(async (req, res) => {
    // Handle CORS preflight
    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With'
      });
      res.end();
      return;
    }

    const parsedUrl = url.parse(req.url || '/', true);
    const pathname = parsedUrl.pathname || '/';
    const method = req.method || 'GET';

    // 1. Health & PostgreSQL Status Check
    if (pathname === '/api/health' || pathname === '/api/status') {
      const pgStatus = await postgresService.checkConnection();
      return sendJson(res, 200, {
        status: 'online',
        uptime: process.uptime(),
        timestamp: new Date().toISOString(),
        database: {
          driver: pgStatus.driver,
          connectedToPostgres: pgStatus.connected,
          databaseUrlConfigured: pgStatus.databaseUrlConfigured,
          latencyMs: pgStatus.latencyMs,
          error: pgStatus.error
        },
        counts: {
          users: state.users.size,
          sessions: state.sessions.size,
          tasks: state.tasks.size
        }
      });
    }

    // 2. Auth: Register
    if (pathname === '/api/auth/register' && method === 'POST') {
      const body = await parseJsonBody(req);
      const { name, email, password } = body;
      const requestedRole = body.role ?? 'candidate';

      if (!name || !email || !password) {
        return sendJson(res, 400, { success: false, error: 'Name, email, and password are required.' });
      }

      if (password.length < 6) {
        return sendJson(res, 400, { success: false, error: 'Password must be at least 6 characters long.' });
      }

      if (requestedRole !== 'candidate' && requestedRole !== 'intern') {
        return sendJson(res, 400, { success: false, error: 'This account type cannot be created through public registration.' });
      }

      const cleanEmail = String(email).trim().toLowerCase();

      // Check if user exists in fallback state
      for (const u of state.users.values()) {
        if (u.email === cleanEmail) {
          return sendJson(res, 409, { success: false, error: 'An account with this email address already exists.' });
        }
      }

      const userId = `usr-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      const newUser = {
        id: userId,
        name: String(name).trim(),
        email: cleanEmail,
        passwordHash: hashPassword(password),
        role: requestedRole,
        coins: 0,
        xp: 0,
        profileProgress: 15,
        internId: requestedRole === 'intern' ? `INT-${userId.slice(4).toUpperCase()}` : undefined,
        createdAt: new Date().toISOString()
      };

      state.users.set(newUser.id, newUser);

      // Try inserting into PostgreSQL if online
      await postgresService.query(
        'INSERT INTO users (id, name, email, password_hash, role, coins, xp, profile_progress, intern_id) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)',
        [newUser.id, newUser.name, newUser.email, newUser.passwordHash, newUser.role, newUser.coins, newUser.xp, newUser.profileProgress, newUser.internId]
      );

      const { passwordHash: _passwordHash, ...publicUser } = newUser;
      return sendJson(res, 201, { success: true, user: publicUser });
    }

    // 3. Auth: Login
    if (pathname === '/api/auth/login' && method === 'POST') {
      const body = await parseJsonBody(req);
      const { email, password } = body;

      if (!email || !password) {
        return sendJson(res, 400, { success: false, error: 'Email and password are required.' });
      }

      const cleanEmail = String(email).trim().toLowerCase();
      let foundUser: any;

      // Check in PostgreSQL first if online
      const pgRows = await postgresService.query('SELECT * FROM users WHERE email = $1', [cleanEmail]);
      if (pgRows && pgRows.length > 0) {
        foundUser = pgRows[0];
      } else {
        // Fallback state
        for (const u of state.users.values()) {
          if (u.email === cleanEmail) {
            foundUser = u;
            break;
          }
        }
      }

      if (!foundUser) {
        return sendJson(res, 404, { success: false, error: 'No account found with this email. Please register.' });
      }

      if (foundUser.password_hash !== hashPassword(password) && foundUser.passwordHash !== hashPassword(password)) {
        return sendJson(res, 401, { success: false, error: 'Incorrect password. Please try again.' });
      }

      const token = `tok_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const expiresAt = new Date(Date.now() + 7 * 86400000).toISOString();

      const session = {
        token,
        userId: foundUser.id,
        role: foundUser.role,
        name: foundUser.name,
        email: foundUser.email,
        avatar: foundUser.avatar,
        internId: foundUser.intern_id || foundUser.internId,
        coins: Number(foundUser.coins ?? 0),
        xp: Number(foundUser.xp ?? 0),
        profileProgress: Number(foundUser.profile_progress ?? foundUser.profileProgress ?? 0),
        createdAt: new Date().toISOString(),
        expiresAt
      };

      state.sessions.set(token, session);

      // Persist in PostgreSQL if online
      await postgresService.query(
        'INSERT INTO sessions (token, user_id, role, name, email, avatar, intern_id, expires_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)',
        [session.token, session.userId, session.role, session.name, session.email, session.avatar, session.internId, session.expiresAt]
      );

      return sendJson(res, 200, { success: true, session });
    }

    // 4. Auth: Get Current Session / Profile
    if (pathname === '/api/auth/me' && method === 'GET') {
      const authHeader = req.headers.authorization;
      const token = authHeader?.replace(/^Bearer\s+/i, '');

      if (!token) {
        return sendJson(res, 401, { success: false, error: 'Unauthorized: No token provided.' });
      }

      const session = await resolveSession(token);
      if (!session) {
        return sendJson(res, 401, { success: false, error: 'Invalid or expired session token.' });
      }

      return sendJson(res, 200, { success: true, user: session });
    }

    // 5. Auth: Logout
    if (pathname === '/api/auth/logout' && method === 'POST') {
      const authHeader = req.headers.authorization;
      const token = authHeader?.replace(/^Bearer\s+/i, '');

      if (token) {
        state.sessions.delete(token);
        await postgresService.query('DELETE FROM sessions WHERE token = $1', [token]);
      }

      return sendJson(res, 200, { success: true, message: 'Successfully logged out.' });
    }

    // 6. Tasks
    if (pathname === '/api/tasks' && method === 'GET') {
      const token = req.headers.authorization?.replace(/^Bearer\s+/i, '');
      if (!token) return sendJson(res, 401, { success: false, error: 'Unauthorized: No token provided.' });
      const session = await resolveSession(token);
      if (!session) {
        return sendJson(res, 401, { success: false, error: 'Invalid or expired session token.' });
      }
      const sessionInternId = session.internId ?? session.intern_id;
      const storedTasks = session.role === 'admin'
        ? await postgresService.query('SELECT * FROM tasks')
        : sessionInternId
          ? await postgresService.query('SELECT * FROM tasks WHERE intern_id = $1', [sessionInternId])
          : [];
      const memoryTasks = session.role === 'admin'
        ? Array.from(state.tasks.values())
        : sessionInternId
          ? Array.from(state.tasks.values()).filter(task => task.internId === sessionInternId)
          : [];
      const tasks = [...(storedTasks ?? []), ...memoryTasks];
      return sendJson(res, 200, { success: true, tasks });
    }

    const proofRoute = pathname.match(/^\/api\/tasks\/([^/]+)\/proof$/);
    if (proofRoute && method === 'POST') {
      const token = req.headers.authorization?.replace(/^Bearer\s+/i, '');
      if (!token) return sendJson(res, 401, { success: false, error: 'Unauthorized: No token provided.' });
      const session = await resolveSession(token);
      if (!session) return sendJson(res, 401, { success: false, error: 'Invalid or expired session token.' });

      const taskId = decodeURIComponent(proofRoute[1]);
      const body = await parseJsonBody(req);
      const proofUrl = typeof body.proofUrl === 'string' ? body.proofUrl.trim() : '';
      const proofNotes = typeof body.notes === 'string' ? body.notes.trim() : '';
      if (!proofUrl) return sendJson(res, 400, { success: false, error: 'Proof URL is required.' });

      const taskRows = await postgresService.query('SELECT * FROM tasks WHERE id = $1', [taskId]);
      let task: any = state.tasks.get(taskId) ?? taskRows?.[0];
      if (!task) return sendJson(res, 404, { success: false, error: 'Task not found.' });
      const ownerInternId = task.internId ?? task.intern_id;
      const sessionInternId = session.internId ?? session.intern_id;
      if (session.role !== 'admin' && (!sessionInternId || ownerInternId !== sessionInternId)) {
        return sendJson(res, 404, { success: false, error: 'Task not found.' });
      }

      const submittedAt = new Date().toISOString();
      if (state.tasks.has(taskId)) {
        task = { ...task, status: 'submitted', proofUrl, proofNotes, submittedAt };
        state.tasks.set(taskId, task);
      } else {
        const updated = await postgresService.query(
          'UPDATE tasks SET status = $1, proof_url = $2, proof_notes = $3, submitted_at = $4, updated_at = NOW() WHERE id = $5 RETURNING *',
          ['submitted', proofUrl, proofNotes, submittedAt, taskId]
        );
        task = updated?.[0] ?? { ...task, status: 'submitted', proof_url: proofUrl, proof_notes: proofNotes, submitted_at: submittedAt };
      }
      return sendJson(res, 200, { success: true, task });
    }

    // 7. Fallback 404
    sendJson(res, 404, { success: false, error: `Route ${method} ${pathname} not found.` });
  });

  return server;
}

if (process.env.NODE_ENV !== 'test') {
  const server = createServer();
  server.listen(PORT, async () => {
    console.log(`[UpToSkills API] Server listening on http://localhost:${PORT}`);
    // Run migrations if PostgreSQL is available
    const migrationResult = await postgresService.runMigrations();
    console.log(`[UpToSkills DB] ${migrationResult.message}`);
  });
}
