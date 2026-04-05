/**
 * Custom address form component
 */
import { useState } from "react";
import type { Mailbox } from "../types";
import type { Copy } from "../app/[lang]/strings";
import { mailboxApi } from "../lib/api";
import { CSS_CLASSES } from "../lib/constants";

interface CustomAddressFormProps {
    domains: string[];
    selectedDomain: string;
    onDomainChange: (domain: string) => void;
    turnstileToken: string | null;
    turnstileSiteKey: string;
    copy: Copy;
    onSuccess: (mailbox: Mailbox) => void;
}

export default function CustomAddressForm({
    domains,
    selectedDomain,
    onDomainChange,
    turnstileToken,
    turnstileSiteKey,
    copy,
    onSuccess,
}: CustomAddressFormProps) {
    const [localPart, setLocalPart] = useState("");
    const [status, setStatus] = useState("");

    async function handleCreate() {
        if (!localPart || !selectedDomain) return;

        // Validate turnstile token if required
        if (turnstileSiteKey && !turnstileToken) {
            setStatus(`error:${copy.errors.turnstile_failed || 'Please complete the verification'}`);
            return;
        }

        setStatus('loading');

        try {
            const response = await mailboxApi.custom({
                localPart,
                domain: selectedDomain,
                turnstileToken: turnstileToken || undefined,
            });

            if (response.mailbox) {
                onSuccess(response.mailbox);
                setStatus('success');
                setLocalPart("");

                // Auto-clear success message after 5 seconds
                setTimeout(() => setStatus(''), 5000);
            } else if (response.error) {
                const errorKey = response.error as keyof typeof copy.errors;
                const errorMsg = copy.errors[errorKey] || response.error || copy.status.failed;
                setStatus(`error:${errorMsg}`);
            }
        } catch (error) {
            const errorMsg = error instanceof Error ? error.message : copy.status.failed;
            setStatus(`error:${errorMsg}`);
        }
    }

    return (
        <div className="panel">
            <h2>{copy.custom.title}</h2>
            <p className="muted">
                {turnstileSiteKey ? copy.custom.noteEnabled : copy.custom.noteDisabled}
            </p>
            <div className="form-row">
                <input
                    type="text"
                    placeholder={copy.custom.placeholder}
                    value={localPart}
                    onChange={(e) => setLocalPart(e.target.value)}
                    maxLength={64}
                    aria-label={copy.custom.placeholder}
                />
                <select
                    value={selectedDomain}
                    onChange={(e) => onDomainChange(e.target.value)}
                    aria-label="Domain"
                >
                    {domains.map((d) => (
                        <option key={d} value={d}>
                            {d}
                        </option>
                    ))}
                </select>
                <button 
                    onClick={handleCreate}
                    disabled={!localPart || !selectedDomain || (!!turnstileSiteKey && !turnstileToken)}
                >
                    {copy.custom.create}
                </button>
            </div>
            {turnstileSiteKey && (
                <div className={CSS_CLASSES.TURNSTILE_CONTAINER.slice(1)} style={{ marginTop: "1rem" }} />
            )}
            {status && (
                <div className={`status ${status.startsWith('error:') ? 'error' : status === 'success' ? 'success' : status === 'loading' ? 'loading' : 'info'}`}>
                    {status.startsWith('error:') ? status.slice(6) :
                        status === 'success' ? copy.status.created :
                            status === 'loading' ? copy.status.creating :
                                status}
                </div>
            )}
        </div>
    );
}
