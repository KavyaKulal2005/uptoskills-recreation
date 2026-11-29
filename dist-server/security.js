"use strict";
/**
 * Security primitives for the UpToSkills API server.
 *
 * This module deliberately keeps all secrets and password material on the
 * server. Nothing here is imported by the browser bundle.
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SESSION_COOKIE_NAME = exports.RateLimiter = exports.MAX_JSON_BODY_BYTES = exports.HttpError = void 0;
exports.hashPassword = hashPassword;
exports.legacyHashPassword = legacyHashPassword;
exports.verifyPassword = verifyPassword;
exports.timingSafeEqualString = timingSafeEqualString;
exports.generateId = generateId;
exports.generateSessionToken = generateSessionToken;
exports.hashSessionToken = hashSessionToken;
exports.isValidEmail = isValidEmail;
exports.normalizeEmail = normalizeEmail;
exports.cleanString = cleanString;
exports.isHttpUrl = isHttpUrl;
exports.readJsonBody = readJsonBody;
exports.getClientIp = getClientIp;
exports.parseCookies = parseCookies;
exports.buildSessionCookie = buildSessionCookie;
exports.clearSessionCookie = clearSessionCookie;
exports.getCorsHeaders = getCorsHeaders;
exports.applySecurityHeaders = applySecurityHeaders;
const crypto_1 = __importDefault(require("crypto"));
class HttpError extends Error {
    statusCode;
    code;
    constructor(statusCode, message, code = 'http_error') {
        super(message);
        this.name = 'HttpError';
        this.statusCode = statusCode;
        this.code = code;
    }
}
exports.HttpError = HttpError;
// ---------------------------------------------------------------------------
// Password hashing
// ---------------------------------------------------------------------------
const SCRYPT_N = 16384;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const SCRYPT_KEYLEN = 64;
/**
 * Hashes a password with a per-user random salt using scrypt.
 * Format: scrypt$N$r$p$saltHex$derivedKeyHex
 */
function hashPassword(raw) {
    const salt = crypto_1.default.randomBytes(16).toString('hex');
    const derived = crypto_1.default.scryptSync(raw, salt, SCRYPT_KEYLEN, {
        N: SCRYPT_N,
        r: SCRYPT_R,
        p: SCRYPT_P
    });
    return `scrypt$${SCRYPT_N}$${SCRYPT_R}$${SCRYPT_P}$${salt}$${derived.toString('hex')}`;
}
/**
 * The original 32-bit toy hash. It is retained only to verify and transparently
 * migrate existing accounts. New passwords must never use it.
 */
function legacyHashPassword(raw) {
    let hash = 0;
    const str = `upto_salt_${raw}`;
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash |= 0;
    }
    return `hash_${Math.abs(hash).toString(16)}`;
}
function verifyPassword(raw, stored) {
    if (!stored || typeof stored !== 'string') {
        return { valid: false, needsRehash: false };
    }
    if (stored.startsWith('scrypt$')) {
        const parts = stored.split('$');
        if (parts.length !== 6)
            return { valid: false, needsRehash: false };
        const [, nRaw, rRaw, pRaw, salt, expectedHex] = parts;
        const n = Number(nRaw);
        const r = Number(rRaw);
        const p = Number(pRaw);
        if (!Number.isInteger(n) || !Number.isInteger(r) || !Number.isInteger(p) ||
            n < 2 || r < 1 || p < 1 || n > 1048576 || r > 32 || p > 16) {
            return { valid: false, needsRehash: false };
        }
        try {
            const expected = Buffer.from(expectedHex, 'hex');
            if (expected.length === 0)
                return { valid: false, needsRehash: false };
            const derived = crypto_1.default.scryptSync(raw, salt, expected.length, { N: n, r, p });
            return {
                valid: derived.length === expected.length && crypto_1.default.timingSafeEqual(derived, expected),
                needsRehash: n !== SCRYPT_N || r !== SCRYPT_R || p !== SCRYPT_P
            };
        }
        catch {
            return { valid: false, needsRehash: false };
        }
    }
    if (stored.startsWith('hash_')) {
        const candidate = legacyHashPassword(raw);
        return {
            valid: timingSafeEqualString(candidate, stored),
            needsRehash: true
        };
    }
    return { valid: false, needsRehash: false };
}
function timingSafeEqualString(a, b) {
    const aBuffer = Buffer.from(a, 'utf8');
    const bBuffer = Buffer.from(b, 'utf8');
    if (aBuffer.length !== bBuffer.length)
        return false;
    return crypto_1.default.timingSafeEqual(aBuffer, bBuffer);
}
// ---------------------------------------------------------------------------
// Identifiers and sessions
// ---------------------------------------------------------------------------
function generateId(prefix) {
    return `${prefix}_${crypto_1.default.randomUUID()}`;
}
function generateSessionToken() {
    return `tok_${crypto_1.default.randomBytes(32).toString('base64url')}`;
}
/** Session tokens are stored hashed so a database leak cannot be replayed. */
function hashSessionToken(rawToken) {
    return crypto_1.default.createHash('sha256').update(rawToken, 'utf8').digest('hex');
}
// ---------------------------------------------------------------------------
// Input validation
// ---------------------------------------------------------------------------
function isValidEmail(value) {
    if (typeof value !== 'string')
        return false;
    const email = value.trim();
    if (email.length < 5 || email.length > 254)
        return false;
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}
function normalizeEmail(value) {
    return typeof value === 'string' ? value.trim().toLowerCase() : '';
}
function cleanString(value, maxLength, minLength = 0) {
    if (typeof value !== 'string')
        return null;
    const cleaned = value.trim();
    if (cleaned.length < minLength || cleaned.length > maxLength)
        return null;
    return cleaned;
}
function isHttpUrl(value, maxLength = 2048) {
    if (typeof value !== 'string' || value.length > maxLength)
        return false;
    try {
        const parsed = new URL(value);
        return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    }
    catch {
        return false;
    }
}
// ---------------------------------------------------------------------------
// Request bodies
// ---------------------------------------------------------------------------
exports.MAX_JSON_BODY_BYTES = Number(process.env.MAX_JSON_BODY_BYTES) > 0
    ? Number(process.env.MAX_JSON_BODY_BYTES)
    : 1_000_000;
/**
 * Reads and parses a JSON request body with a hard byte limit.
 * Malformed JSON and oversized bodies produce HttpError instances.
 */
function readJsonBody(req) {
    return new Promise((resolve, reject) => {
        let size = 0;
        let tooLarge = false;
        const chunks = [];
        req.on('data', (chunk) => {
            if (tooLarge)
                return;
            const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
            size += buffer.length;
            if (size > exports.MAX_JSON_BODY_BYTES) {
                tooLarge = true;
                chunks.length = 0;
                return;
            }
            chunks.push(buffer);
        });
        req.on('error', () => {
            reject(new HttpError(400, 'Unable to read the request body.', 'body_read_error'));
        });
        req.on('end', () => {
            if (tooLarge) {
                reject(new HttpError(413, 'Request body is too large.', 'body_too_large'));
                return;
            }
            const raw = Buffer.concat(chunks).toString('utf8').trim();
            if (!raw) {
                resolve({});
                return;
            }
            try {
                const parsed = JSON.parse(raw);
                if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
                    reject(new HttpError(400, 'Request body must be a JSON object.', 'invalid_body'));
                    return;
                }
                resolve(parsed);
            }
            catch {
                reject(new HttpError(400, 'Malformed JSON request body.', 'invalid_json'));
            }
        });
    });
}
class RateLimiter {
    buckets = new Map();
    check(key, limit, windowMs) {
        const now = Date.now();
        this.cleanup(now);
        const existing = this.buckets.get(key);
        if (!existing || existing.resetAt <= now) {
            this.buckets.set(key, { count: 1, resetAt: now + windowMs });
            return { allowed: true, remaining: Math.max(0, limit - 1), retryAfterSeconds: 0 };
        }
        if (existing.count >= limit) {
            return {
                allowed: false,
                remaining: 0,
                retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000))
            };
        }
        existing.count += 1;
        return { allowed: true, remaining: Math.max(0, limit - existing.count), retryAfterSeconds: 0 };
    }
    cleanup(now) {
        if (this.buckets.size < 2000)
            return;
        for (const [key, bucket] of this.buckets) {
            if (bucket.resetAt <= now)
                this.buckets.delete(key);
        }
    }
}
exports.RateLimiter = RateLimiter;
function getClientIp(req) {
    // Forwarded headers are only honoured when explicitly running behind a
    // trusted proxy; otherwise clients could spoof them to bypass rate limits.
    if (process.env.TRUST_PROXY === '1') {
        const forwarded = req.headers['x-forwarded-for'];
        const first = Array.isArray(forwarded) ? forwarded[0] : forwarded;
        if (first)
            return first.split(',')[0].trim();
    }
    return req.socket.remoteAddress || 'unknown';
}
// ---------------------------------------------------------------------------
// CORS and security headers
// ---------------------------------------------------------------------------
exports.SESSION_COOKIE_NAME = 'uptoskills_session';
function parseCookies(header) {
    const result = {};
    if (!header)
        return result;
    for (const part of header.split(';')) {
        const separatorIndex = part.indexOf('=');
        if (separatorIndex === -1)
            continue;
        const name = part.slice(0, separatorIndex).trim();
        const value = part.slice(separatorIndex + 1).trim();
        if (!name)
            continue;
        try {
            result[name] = decodeURIComponent(value);
        }
        catch {
            result[name] = value;
        }
    }
    return result;
}
function buildSessionCookie(token, maxAgeSeconds, options = {}) {
    const sameSite = options.sameSite ?? process.env.COOKIE_SAMESITE ?? 'Lax';
    const secure = options.secure ?? (sameSite === 'None' ||
        process.env.COOKIE_SECURE === '1' ||
        process.env.NODE_ENV === 'production');
    const parts = [
        `${exports.SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
        'Path=/',
        'HttpOnly',
        `SameSite=${sameSite}`,
        `Max-Age=${Math.max(0, Math.floor(maxAgeSeconds))}`
    ];
    if (secure)
        parts.push('Secure');
    return parts.join('; ');
}
function clearSessionCookie(options = {}) {
    const sameSite = options.sameSite ?? process.env.COOKIE_SAMESITE ?? 'Lax';
    const secure = options.secure ?? (sameSite === 'None' ||
        process.env.COOKIE_SECURE === '1' ||
        process.env.NODE_ENV === 'production');
    const parts = [
        `${exports.SESSION_COOKIE_NAME}=`,
        'Path=/',
        'HttpOnly',
        `SameSite=${sameSite}`,
        'Max-Age=0',
        'Expires=Thu, 01 Jan 1970 00:00:00 GMT'
    ];
    if (secure)
        parts.push('Secure');
    return parts.join('; ');
}
function configuredOrigins() {
    return (process.env.CORS_ORIGINS || '')
        .split(',')
        .map(origin => origin.trim())
        .filter(Boolean);
}
function isLocalDevelopmentOrigin(origin) {
    if (process.env.NODE_ENV === 'production')
        return false;
    return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
}
/**
 * Returns CORS headers only for explicitly allowed origins. There is no
 * wildcard fallback: cross-origin browser access must be configured.
 */
function getCorsHeaders(origin) {
    if (!origin)
        return { Vary: 'Origin' };
    const allowed = configuredOrigins().includes(origin) || isLocalDevelopmentOrigin(origin);
    if (!allowed)
        return { Vary: 'Origin' };
    return {
        'Access-Control-Allow-Origin': origin,
        'Access-Control-Allow-Credentials': 'true',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
        'Access-Control-Max-Age': '600',
        Vary: 'Origin'
    };
}
function applySecurityHeaders(res) {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    if (process.env.NODE_ENV === 'production') {
        res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
}
