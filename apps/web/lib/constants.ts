/**
 * Application constants
 */

// LocalStorage Keys
export const STORAGE_KEYS = {
    MAILBOX_DATA: "m2u_mailbox",  // Stores full mailbox object including view_token
    MAILBOX_TOKEN: "m2u_mailbox_token",  // Legacy key for compatibility
} as const;

// API Endpoints
export const API_ENDPOINTS = {
    MAILBOXES_AUTO: "/v1/mailboxes/auto",
    MAILBOXES_CUSTOM: "/v1/mailboxes/custom",
    MAILBOX_MESSAGES: (token: string, viewToken: string) => `/v1/mailboxes/${token}/messages?view=${viewToken}`,
    MAILBOX_MESSAGE: (token: string, viewToken: string, id: string) => `/v1/mailboxes/${token}/messages/${id}?view=${viewToken}`,
    MAILBOX_STREAM: (token: string, viewToken: string) => `/v1/mailboxes/${token}/stream?view=${viewToken}`,
    DOMAINS: "/v1/domains",
} as const;

// Event Names
export const EVENT_NAMES = {
    TURNSTILE_TOKEN: "turnstile-token",
    MAIL_RECEIVED: "mail",
} as const;

// Timeouts
export const TIMEOUTS = {
    COPY_SUCCESS: 2000,
    TURNSTILE_RENDER_DELAY: 100,
    SSE_PING: 20000,
} as const;

// CSS Classes
export const CSS_CLASSES = {
    TURNSTILE_CONTAINER: ".cf-turnstile",
} as const;
