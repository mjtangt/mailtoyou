/**
 * Custom hook for messages management with SSE
 */
import { useState, useEffect, useRef } from "react";
import type { Message, MessageDetail, Mailbox } from "../types";
import { messageApi } from "../lib/api";
import { API_ENDPOINTS, EVENT_NAMES } from "../lib/constants";
import { API_BASE_URL } from "../lib/env";

export function useMessages(mailbox: Mailbox | null) {
    const [messages, setMessages] = useState<Message[]>([]);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [selectedMessage, setSelectedMessage] = useState<MessageDetail | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [sseConnected, setSseConnected] = useState(false);
    const sseRef = useRef<EventSource | null>(null);

    useEffect(() => {
        setMessages([]);
        setSelectedId(null);
        setSelectedMessage(null);
    }, [mailbox?.token, mailbox?.view_token]);

    // Load messages list
    useEffect(() => {
        if (!mailbox) return;

        async function loadMessages(mb: Mailbox) {
            try {
                setIsLoading(true);
                setError(null);
                const response = await messageApi.list(mb.token, mb.view_token);

                if (response.messages) {
                    setMessages(response.messages);
                    // Auto-select first message if none selected
                    if (!selectedId && response.messages.length > 0) {
                        setSelectedId(response.messages[0].id);
                    }
                } else if (response.error) {
                    setError(response.error);
                }
            } catch (err) {
                setError(err instanceof Error ? err.message : "Failed to load messages");
            } finally {
                setIsLoading(false);
            }
        }

        loadMessages(mailbox);
    }, [mailbox]);

    // Setup SSE for real-time updates with reconnection
    useEffect(() => {
        if (!mailbox) return;

        const mb = mailbox; // Capture in closure
        let retryCount = 0;
        const maxRetries = 5;
        let reconnectTimeout: NodeJS.Timeout | null = null;

        const connectSSE = () => {
            // Close existing connection
            if (sseRef.current) {
                sseRef.current.close();
            }

            const eventSource = new EventSource(
                `${API_BASE_URL}${API_ENDPOINTS.MAILBOX_STREAM(mb.token, mb.view_token)}`
            );

            eventSource.addEventListener('connected', () => {
                retryCount = 0; // Reset retry count on successful connection
                setSseConnected(true);
            });

            eventSource.addEventListener(EVENT_NAMES.MAIL_RECEIVED, async () => {
                try {
                    const response = await messageApi.list(mb.token, mb.view_token);
                    if (response.messages) {
                        setMessages(response.messages);
                    }
                } catch (err) {
                    console.error("Failed to refresh messages:", err);
                }
            });

            eventSource.onerror = (error) => {
                console.error('SSE connection error:', error);
                eventSource.close();
                setSseConnected(false);

                // Implement exponential backoff reconnection
                if (retryCount < maxRetries) {
                    const delay = Math.min(1000 * Math.pow(2, retryCount), 30000);
                    console.log(`Reconnecting in ${delay}ms (attempt ${retryCount + 1}/${maxRetries})`);

                    reconnectTimeout = setTimeout(() => {
                        retryCount++;
                        connectSSE();
                    }, delay);
                } else {
                    console.error('Max reconnection attempts reached');
                }
            };

            sseRef.current = eventSource;
        };

        connectSSE();

        return () => {
            if (sseRef.current) {
                sseRef.current.close();
            }
            if (reconnectTimeout) {
                clearTimeout(reconnectTimeout);
            }
        };
    }, [mailbox]);

    // Load selected message detail
    useEffect(() => {
        if (!mailbox || !selectedId) {
            setSelectedMessage(null);
            return;
        }

        async function loadMessageDetail(mb: Mailbox, msgId: string) {
            try {
                const response = await messageApi.get(mb.token, mb.view_token, msgId);
                if (response.message) {
                    setSelectedMessage(response.message);
                }
            } catch (err) {
                console.error("Failed to load message detail:", err);
            }
        }

        loadMessageDetail(mailbox, selectedId);
    }, [mailbox, selectedId]);

    const selectMessage = (id: string) => {
        setSelectedId(id);
    };

    return {
        messages,
        selectedMessage,
        selectMessage,
        isLoading,
        error,
        sseConnected,
    };
}
