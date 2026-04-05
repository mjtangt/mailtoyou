/**
 * Custom hook for domains management
 */
import { useState, useEffect } from "react";
import { domainApi } from "../lib/api";

export function useDomains() {
    const [domains, setDomains] = useState<string[]>([]);
    const [selectedDomain, setSelectedDomain] = useState<string>("");
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function loadDomains() {
            try {
                setIsLoading(true);
                setError(null);
                const response = await domainApi.list();

                if (response.domains && response.domains.length > 0) {
                    setDomains(response.domains);
                    setSelectedDomain(response.domains[0]);
                } else if (response.error) {
                    setError(response.error);
                }
            } catch (err) {
                setError(err instanceof Error ? err.message : "Failed to load domains");
            } finally {
                setIsLoading(false);
            }
        }

        loadDomains();
    }, []);

    return {
        domains,
        selectedDomain,
        setSelectedDomain,
        isLoading,
        error,
    };
}
