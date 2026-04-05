/**
 * Custom hook for mailbox management
 */
import { useState, useEffect } from "react";
import type { Mailbox } from "../types";
import { mailboxApi } from "../lib/api";
import { STORAGE_KEYS } from "../lib/constants";

export function useMailbox() {
    const [mailbox, setMailbox] = useState<Mailbox | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function loadMailbox() {
            try {
                setIsLoading(true);
                setError(null);

                // Try to load saved mailbox data (includes view_token)
                const savedData = localStorage.getItem(STORAGE_KEYS.MAILBOX_DATA);
                let savedToken: string | undefined;
                let cachedMailbox: Mailbox | null = null;
                
                if (savedData) {
                    try {
                        const parsed = JSON.parse(savedData);
                        savedToken = parsed.token;
                        if (
                            parsed &&
                            typeof parsed.token === "string" &&
                            typeof parsed.view_token === "string" &&
                            typeof parsed.local_part === "string" &&
                            typeof parsed.domain === "string" &&
                            typeof parsed.expires_at === "string"
                        ) {
                            cachedMailbox = parsed as Mailbox;
                        }
                    } catch {
                        // If parsing fails, try legacy token storage
                        savedToken = localStorage.getItem(STORAGE_KEYS.MAILBOX_TOKEN) || undefined;
                    }
                }

                if (cachedMailbox) {
                    const expiresAt = new Date(cachedMailbox.expires_at).getTime();
                    if (Number.isNaN(expiresAt) || expiresAt <= Date.now()) {
                        // Expired or invalid cached mailbox
                        localStorage.removeItem(STORAGE_KEYS.MAILBOX_DATA);
                        localStorage.removeItem(STORAGE_KEYS.MAILBOX_TOKEN);
                        cachedMailbox = null;
                    }
                }

                if (cachedMailbox) {
                    setMailbox(cachedMailbox);
                }

                const response = await mailboxApi.auto({ token: savedToken });

                if (response.mailbox) {
                    setMailbox(response.mailbox);
                    // Save complete mailbox object including view_token
                    localStorage.setItem(STORAGE_KEYS.MAILBOX_DATA, JSON.stringify(response.mailbox));
                    // Keep legacy token for backwards compatibility
                    localStorage.setItem(STORAGE_KEYS.MAILBOX_TOKEN, response.mailbox.token);
                } else if (response.error) {
                    setError(response.error);
                }
            } catch (err) {
                setError(err instanceof Error ? err.message : "Failed to load mailbox");
            } finally {
                setIsLoading(false);
            }
        }

        loadMailbox();
    }, []);

    const updateMailbox = (newMailbox: Mailbox) => {
        setMailbox(newMailbox);
        localStorage.setItem(STORAGE_KEYS.MAILBOX_DATA, JSON.stringify(newMailbox));
        localStorage.setItem(STORAGE_KEYS.MAILBOX_TOKEN, newMailbox.token);
    };

    return {
        mailbox,
        isLoading,
        error,
        updateMailbox,
    };
}
