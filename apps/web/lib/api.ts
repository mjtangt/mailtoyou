/**
 * API service layer with unified error handling
 */
import type {
    MailboxResponse,
    MessagesResponse,
    MessageDetailResponse,
    DomainsResponse,
    CustomMailboxRequest,
    AutoMailboxRequest,
} from "../types";
import { API_BASE_URL } from "./env";
import { API_ENDPOINTS } from "./constants";

class ApiError extends Error {
    constructor(
        message: string,
        public code?: string,
        public details?: any
    ) {
        super(message);
        this.name = "ApiError";
    }
}

async function fetchApi<T>(
    endpoint: string,
    options?: RequestInit
): Promise<T> {
    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            headers: {
                "Content-Type": "application/json",
                ...options?.headers,
            },
            ...options,
        });

        const data = await response.json();

        // Check for API errors
        if (data.error) {
            throw new ApiError(
                data.error,
                data.error,
                data.reason || data.details
            );
        }

        return data as T;
    } catch (error) {
        if (error instanceof ApiError) {
            throw error;
        }
        // Network or parsing errors
        throw new ApiError(
            error instanceof Error ? error.message : "Network error",
            "network_error"
        );
    }
}

export const mailboxApi = {
    /**
     * Create or retrieve an auto-generated mailbox
     */
    async auto(request: AutoMailboxRequest): Promise<MailboxResponse> {
        return fetchApi<MailboxResponse>(API_ENDPOINTS.MAILBOXES_AUTO, {
            method: "POST",
            body: JSON.stringify(request),
        });
    },

    /**
     * Create a custom mailbox
     */
    async custom(request: CustomMailboxRequest): Promise<MailboxResponse> {
        return fetchApi<MailboxResponse>(API_ENDPOINTS.MAILBOXES_CUSTOM, {
            method: "POST",
            body: JSON.stringify(request),
        });
    },
};

export const messageApi = {
    /**
     * Get all messages for a mailbox
     */
    async list(token: string, viewToken: string): Promise<MessagesResponse> {
        return fetchApi<MessagesResponse>(API_ENDPOINTS.MAILBOX_MESSAGES(token, viewToken));
    },

    /**
     * Get a specific message detail
     */
    async get(token: string, viewToken: string, messageId: string): Promise<MessageDetailResponse> {
        return fetchApi<MessageDetailResponse>(
            API_ENDPOINTS.MAILBOX_MESSAGE(token, viewToken, messageId)
        );
    },
};

export const domainApi = {
    /**
     * Get available domains
     */
    async list(): Promise<DomainsResponse> {
        return fetchApi<DomainsResponse>(API_ENDPOINTS.DOMAINS);
    },
};

export { ApiError };
