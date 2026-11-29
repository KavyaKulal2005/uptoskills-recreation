"use strict";
/**
 * Provider-independent AI contracts used by the server-side AI gateway.
 * No API keys or provider-specific shapes cross this boundary.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProviderError = void 0;
class ProviderError extends Error {
    providerId;
    code;
    status;
    retryable;
    retryAfterSeconds;
    constructor(options) {
        super(options.message);
        this.name = 'ProviderError';
        this.providerId = options.providerId;
        this.code = options.code;
        this.status = options.status;
        this.retryable = options.retryable;
        this.retryAfterSeconds = options.retryAfterSeconds;
    }
}
exports.ProviderError = ProviderError;
