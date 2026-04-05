"use client";

/**
 * Address card component
 */
import { useMemo, useRef, useState } from "react";
import type { Mailbox } from "../types";
import type { Copy } from "../app/[lang]/strings";
import { TIMEOUTS } from "../lib/constants";

interface AddressCardProps {
    mailbox: Mailbox | null;
    copy: Copy;
}

function ClientDateTime({ value }: { value: string }) {
    const display = useMemo(() => {
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) return value;

        const formatter = new Intl.DateTimeFormat("en-CA", {
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: false,
        });

        const parts = formatter.formatToParts(date).reduce<Record<string, string>>(
            (acc, part) => {
                if (part.type !== "literal") acc[part.type] = part.value;
                return acc;
            },
            {}
        );

        return `${parts.year}-${parts.month}-${parts.day} ${parts.hour}:${parts.minute}:${parts.second}`;
    }, [value]);

    return (
        <time dateTime={value} suppressHydrationWarning>
            {display}
        </time>
    );
}

export default function AddressCard({ mailbox, copy }: AddressCardProps) {
    const [copySuccess, setCopySuccess] = useState(false);
    const copyTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    const address = useMemo(() => {
        if (!mailbox) return "";
        return `${mailbox.local_part}@${mailbox.domain}`;
    }, [mailbox]);

    function copyAddress() {
        if (!address) return;
        navigator.clipboard.writeText(address);
        setCopySuccess(true);

        if (copyTimeoutRef.current) {
            clearTimeout(copyTimeoutRef.current);
        }

        copyTimeoutRef.current = setTimeout(() => {
            setCopySuccess(false);
        }, TIMEOUTS.COPY_SUCCESS);
    }

    return (
        <div className="address-card">
            <div className="address-info">
                <div className="address-label">{copy.addressLabel}</div>
                <div className="address-display">
                    <div className="address-text">{address || copy.addressLoading}</div>
                </div>
                <div className="expires-text">
                    {copy.expiresLabel}:{" "}
                    {mailbox ? <ClientDateTime value={mailbox.expires_at} /> : "-"}
                </div>
            </div>
            <div className="actions">
                <button
                    onClick={copyAddress}
                    className={copySuccess ? "success" : ""}
                    disabled={copySuccess}
                    aria-label={copySuccess ? copy.status.copied : copy.actions.copy}
                >
                    {copySuccess ? "✓ " + copy.status.copied : copy.actions.copy}
                </button>
            </div>
        </div>
    );
}
