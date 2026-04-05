/**
 * Custom hook for Turnstile management
 * Provides widget lifecycle management with proper cleanup
 */
import { useState, useEffect, useCallback, useRef } from "react";
import { TurnstileWidget } from "../lib/turnstile";
import { EVENT_NAMES, TIMEOUTS, CSS_CLASSES } from "../lib/constants";
import { TURNSTILE_SITE_KEY } from "../lib/env";

export function useTurnstile() {
    const [token, setToken] = useState<string | null>(null);
    const [isReady, setIsReady] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const widgetRef = useRef<TurnstileWidget | null>(null);

    // Success callback
    const handleSuccess = useCallback((receivedToken: string) => {
        setToken(receivedToken);
        setError(null);
        window.dispatchEvent(
            new CustomEvent(EVENT_NAMES.TURNSTILE_TOKEN, { detail: receivedToken })
        );
    }, []);

    // Error callback
    const handleError = useCallback((errorCode: string) => {
        setError(errorCode);
        console.error("Turnstile error:", errorCode);
    }, []);

    // Render widget
    const renderWidget = useCallback(() => {
        if (!TURNSTILE_SITE_KEY) return;
        if (widgetRef.current) return; // Already rendered

        const widget = new TurnstileWidget(TURNSTILE_SITE_KEY, handleSuccess, handleError);
        const rendered = widget.render(CSS_CLASSES.TURNSTILE_CONTAINER);
        
        if (rendered) {
            widgetRef.current = widget;
        }
    }, [handleSuccess, handleError]);

    // Reset widget
    const reset = useCallback(() => {
        widgetRef.current?.reset();
        setToken(null);
        setError(null);
    }, []);

    // Check if token is expired
    const isExpired = useCallback(() => {
        return widgetRef.current?.isExpired() || false;
    }, []);

    useEffect(() => {
        if (!TURNSTILE_SITE_KEY) {
            setIsReady(false);
            return;
        }

        // Listen for token events from other sources
        function handleTurnstileToken(e: Event) {
            const customEvent = e as CustomEvent<string>;
            setToken(customEvent.detail);
        }

        window.addEventListener(EVENT_NAMES.TURNSTILE_TOKEN, handleTurnstileToken as EventListener);

        // Try to render if script is already loaded
        if (window.turnstile) {
            setIsReady(true);
            // Small delay to ensure DOM is ready
            setTimeout(renderWidget, TIMEOUTS.TURNSTILE_RENDER_DELAY);
        }

        return () => {
            window.removeEventListener(EVENT_NAMES.TURNSTILE_TOKEN, handleTurnstileToken as EventListener);
            // Cleanup widget on unmount
            widgetRef.current?.remove();
            widgetRef.current = null;
        };
    }, [renderWidget]);

    // Script load callback
    const onScriptLoad = useCallback(() => {
        if (!TURNSTILE_SITE_KEY) return;

        setIsReady(true);
        // Render with a small delay to ensure DOM is ready
        setTimeout(renderWidget, TIMEOUTS.TURNSTILE_RENDER_DELAY);
    }, [renderWidget]);

    return {
        token,
        isReady,
        error,
        onScriptLoad,
        reset,
        isExpired,
        siteKey: TURNSTILE_SITE_KEY ?? "",
        widgetId: widgetRef.current?.getWidgetId() || null,
    };
}
