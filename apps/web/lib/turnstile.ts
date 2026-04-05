/**
 * Turnstile utility functions for rendering Cloudflare Turnstile widgets
 * Based on Cloudflare Turnstile API Documentation (2026)
 */

interface TurnstileRenderOptions {
    sitekey: string;
    callback?: (token: string) => void;
    "error-callback"?: (errorCode: string) => void;
    "expired-callback"?: () => void;
    "timeout-callback"?: () => void;
    "before-interactive-callback"?: () => void;
    "after-interactive-callback"?: () => void;
    "unsupported-callback"?: () => void;
    theme?: "light" | "dark" | "auto";
    size?: "normal" | "compact" | "flexible";
    tabindex?: number;
    action?: string;
    cData?: string;
    appearance?: "always" | "execute" | "interaction-only";
    execution?: "render" | "execute";
    retry?: "auto" | "never";
    "retry-interval"?: number;
    "refresh-expired"?: "auto" | "manual" | "never";
    "refresh-timeout"?: "auto" | "manual" | "never";
    language?: string;
    "response-field"?: boolean;
    "response-field-name"?: string;
}

declare global {
    interface Window {
        turnstile?: {
            render: (container: Element | string, options: TurnstileRenderOptions) => string;
            reset: (widgetId: string) => void;
            remove: (widgetId: string) => void;
            getResponse: (widgetId: string) => string | undefined;
            isExpired: (widgetId: string) => boolean;
            execute: (container: Element | string | undefined, options?: TurnstileRenderOptions) => void;
        };
    }
}

export class TurnstileWidget {
    private widgetId: string | null = null;
    private container: Element | null = null;
    private siteKey: string;
    private onSuccess: (token: string) => void;
    private onError?: (errorCode: string) => void;

    constructor(
        siteKey: string,
        onSuccess: (token: string) => void,
        onError?: (errorCode: string) => void
    ) {
        this.siteKey = siteKey;
        this.onSuccess = onSuccess;
        this.onError = onError;
    }

    /**
     * Render the Turnstile widget
     */
    render(containerSelector: string): boolean {
        if (!window.turnstile || !this.siteKey) {
            console.warn("Turnstile not loaded or sitekey missing");
            return false;
        }

        this.container = document.querySelector(containerSelector);
        if (!this.container) {
            console.warn(`Container ${containerSelector} not found`);
            return false;
        }

        // Prevent duplicate renders
        if (this.widgetId !== null) {
            console.warn("Widget already rendered");
            return false;
        }

        // Check if already has iframe
        if (this.container.querySelector("iframe")) {
            console.warn("Container already has widget");
            return false;
        }

        try {
            this.widgetId = window.turnstile.render(this.container, {
                sitekey: this.siteKey,
                callback: this.onSuccess,
                "error-callback": this.onError || ((errorCode) => {
                    console.error("Turnstile error:", errorCode);
                }),
                "expired-callback": () => {
                    console.log("Turnstile token expired, resetting...");
                    this.reset();
                },
                "timeout-callback": () => {
                    console.log("Turnstile timeout, resetting...");
                    this.reset();
                },
                theme: "auto",
                size: "normal",
                retry: "auto",
                "refresh-expired": "auto",
            });
            return true;
        } catch (error) {
            console.error("Failed to render Turnstile:", error);
            return false;
        }
    }

    /**
     * Reset the widget (clears current state)
     */
    reset(): void {
        if (!window.turnstile || !this.widgetId) return;
        try {
            window.turnstile.reset(this.widgetId);
        } catch (error) {
            console.error("Failed to reset Turnstile:", error);
        }
    }

    /**
     * Remove the widget completely
     */
    remove(): void {
        if (!window.turnstile || !this.widgetId) return;
        try {
            window.turnstile.remove(this.widgetId);
            this.widgetId = null;
            this.container = null;
        } catch (error) {
            console.error("Failed to remove Turnstile:", error);
        }
    }

    /**
     * Get the current response token
     */
    getResponse(): string | undefined {
        if (!window.turnstile || !this.widgetId) return undefined;
        try {
            return window.turnstile.getResponse(this.widgetId);
        } catch (error) {
            console.error("Failed to get Turnstile response:", error);
            return undefined;
        }
    }

    /**
     * Check if the widget is expired
     */
    isExpired(): boolean {
        if (!window.turnstile || !this.widgetId) return false;
        try {
            return window.turnstile.isExpired(this.widgetId);
        } catch (error) {
            console.error("Failed to check Turnstile expiry:", error);
            return false;
        }
    }

    /**
     * Get the widget ID
     */
    getWidgetId(): string | null {
        return this.widgetId;
    }
}
