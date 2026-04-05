/**
 * Shared type definitions for the web application
 */

export interface Mailbox {
    token: string;
    view_token: string;  // Security: Required to read mailbox messages
    local_part: string;
    domain: string;
    expires_at: string;
    is_custom?: boolean;
    created_at?: string;
}

export interface Message {
    id: string;
    from_addr: string;
    subject: string;
    received_at: string;
}

export interface MessageDetail extends Message {
    text_body?: string;
    html_body?: string;
}

export interface Domain {
    domain: string;
    is_active?: boolean;
}

// API Response Types
export interface ApiResponse<T> {
    data?: T;
    error?: string;
    reason?: string;
}

export interface MailboxResponse {
    mailbox?: Mailbox;
    error?: string;
}

export interface MessagesResponse {
    messages?: Message[];
    error?: string;
}

export interface MessageDetailResponse {
    message?: MessageDetail;
    error?: string;
}

export interface DomainsResponse {
    domains?: string[];
    error?: string;
}

export interface ApiError {
    error: string;
    reason?: string;
    details?: any;
}

// Form Types
export interface CustomMailboxRequest {
    localPart: string;
    domain: string;
    turnstileToken?: string;
}

export interface AutoMailboxRequest {
    token?: string;
}
