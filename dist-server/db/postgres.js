"use strict";
/**
 * PostgreSQL Connection & Lifecycle Manager for UpToSkills Backend.
 *
 * Supports:
 * - Direct PostgreSQL connection string (DATABASE_URL / POSTGRES_URL)
 * - Individual PG environment variables (PGHOST, PGPORT, PGDATABASE, PGUSER, PGPASSWORD)
 * - Automatic startup migration execution against schema.sql
 * - Transparent offline fallback telemetry (never silently pretends PostgreSQL is active when it is offline)
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.postgresService = exports.PostgresService = void 0;
const pg_1 = __importDefault(require("pg"));
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const { Pool } = pg_1.default;
const MODULE_DIRECTORY = path_1.default.resolve(process.cwd(), 'server', 'db');
class PostgresService {
    pool = null;
    isConnected = false;
    lastError = null;
    constructor() {
        this.initPool();
    }
    initPool() {
        const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL;
        if (connectionString) {
            try {
                this.pool = new Pool({
                    connectionString,
                    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : undefined,
                    connectionTimeoutMillis: 5000,
                    idleTimeoutMillis: 30000
                });
            }
            catch (err) {
                this.lastError = err?.message || 'Failed to initialize PostgreSQL pool.';
                this.pool = null;
            }
        }
        else if (process.env.PGHOST && process.env.PGDATABASE) {
            try {
                this.pool = new Pool({
                    host: process.env.PGHOST,
                    port: parseInt(process.env.PGPORT || '5432', 10),
                    database: process.env.PGDATABASE,
                    user: process.env.PGUSER || 'postgres',
                    password: process.env.PGPASSWORD || '',
                    connectionTimeoutMillis: 5000
                });
            }
            catch (err) {
                this.lastError = err?.message || 'Failed to initialize PG client.';
                this.pool = null;
            }
        }
        else {
            this.lastError = 'DATABASE_URL or PGHOST is not set in environment.';
            this.pool = null;
        }
    }
    /**
     * Health check to test active PostgreSQL connection and measure ping latency
     */
    async checkConnection() {
        const hasConfig = Boolean(process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.PGHOST);
        if (!this.pool) {
            return {
                connected: false,
                driver: 'offline_fallback',
                databaseUrlConfigured: hasConfig,
                error: this.lastError || 'No PostgreSQL connection string provided.'
            };
        }
        const start = Date.now();
        try {
            const client = await this.pool.connect();
            try {
                const res = await client.query('SELECT current_database() as db, version() as ver;');
                const latencyMs = Date.now() - start;
                this.isConnected = true;
                this.lastError = null;
                return {
                    connected: true,
                    driver: 'postgres',
                    databaseUrlConfigured: true,
                    database: res.rows[0]?.db,
                    latencyMs
                };
            }
            finally {
                client.release();
            }
        }
        catch (err) {
            this.isConnected = false;
            this.lastError = err?.message || 'Connection test failed.';
            return {
                connected: false,
                driver: 'offline_fallback',
                databaseUrlConfigured: true,
                error: this.lastError
            };
        }
    }
    /**
     * Runs the schema.sql migration against connected PostgreSQL instance
     */
    async runMigrations() {
        const status = await this.checkConnection();
        if (!status.connected || !this.pool) {
            return {
                success: false,
                message: `Skipping migration: PostgreSQL is offline (${status.error || 'not configured'}).`
            };
        }
        try {
            const schemaPath = path_1.default.resolve(MODULE_DIRECTORY, 'schema.sql');
            if (!fs_1.default.existsSync(schemaPath)) {
                return { success: false, message: `schema.sql file not found at ${schemaPath}` };
            }
            const ddl = fs_1.default.readFileSync(schemaPath, 'utf-8');
            const client = await this.pool.connect();
            try {
                await client.query('BEGIN');
                await client.query(ddl);
                await client.query('COMMIT');
                return { success: true, message: 'PostgreSQL schema migrations executed successfully.' };
            }
            catch (migrationErr) {
                await client.query('ROLLBACK');
                return { success: false, message: `Migration transaction failed: ${migrationErr?.message}` };
            }
            finally {
                client.release();
            }
        }
        catch (err) {
            return { success: false, message: `Failed to read or execute migrations: ${err?.message}` };
        }
    }
    /**
     * Executes a parameterized query against PostgreSQL if online.
     */
    async query(sql, params = []) {
        if (!this.pool || !this.isConnected) {
            return null;
        }
        try {
            const result = await this.pool.query(sql, params);
            return result.rows;
        }
        catch (err) {
            console.warn('PostgreSQL query error, falling back:', err);
            return null;
        }
    }
    getPool() {
        return this.pool;
    }
}
exports.PostgresService = PostgresService;
exports.postgresService = new PostgresService();
