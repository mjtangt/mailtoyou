"use client";

/**
 * Inbox view component - now with enhanced security
 */
import dynamic from "next/dynamic";
import { useMemo } from "react";
import type { Message, MessageDetail } from "../types";
import type { Copy } from "../app/[lang]/strings";

const SafeEmailRenderer = dynamic(() => import("./SafeEmailRenderer"), {
    ssr: false,
    loading: () => <div className="skeleton-block" />,
});

interface InboxViewProps {
    messages: Message[];
    selectedMessage: MessageDetail | null;
    onSelectMessage: (id: string) => void;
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

export default function InboxView({
    messages,
    selectedMessage,
    onSelectMessage,
    copy,
}: InboxViewProps) {
    function renderBody() {
        if (!selectedMessage) {
            return <p className="muted">{copy.inbox.select}</p>;
        }

        const messageContent = selectedMessage.html_body ? (
            // Multiple layers of security:
            // 1. Backend sanitization with strict whitelist (sanitize-html)
            // 2. Frontend sanitization with DOMPurify
            // 3. Sandboxed iframe isolation
            // 4. Image tracking prevention (load on demand)
            // 5. External link warning page
            <SafeEmailRenderer htmlContent={selectedMessage.html_body} />
        ) : (
            <pre className="email-text">{selectedMessage.text_body}</pre>
        );

        return (
            <div className="message-detail">
                <div className="message-meta">
                    <div className="message-meta-left">
                        <div className="message-subject">
                            {selectedMessage.subject || copy.inbox.noSubject}
                        </div>
                        <div className="message-from">{selectedMessage.from_addr}</div>
                    </div>
                    <div className="message-date">
                        <ClientDateTime value={selectedMessage.received_at} />
                    </div>
                </div>
                <div className="message-content">{messageContent}</div>
            </div>
        );
    }

    return (
        <div className="panel inbox">
            <h2>{copy.inbox.title}</h2>
            <div className="inbox-grid">
                <div className="message-list">
                    {messages.length === 0 && <p className="muted">{copy.inbox.empty}</p>}
                    {messages.map((m) => (
                        <button
                            key={m.id}
                            className={m.id === selectedMessage?.id ? "message active" : "message"}
                            onClick={() => onSelectMessage(m.id)}
                            aria-pressed={m.id === selectedMessage?.id}
                            aria-label={`${m.from_addr}: ${m.subject || copy.inbox.noSubject}`}
                        >
                            <div className="from">{m.from_addr}</div>
                            <div className="subject">{m.subject || copy.inbox.noSubject}</div>
                            <div className="date">
                                <ClientDateTime value={m.received_at} />
                            </div>
                        </button>
                    ))}
                </div>
                <div className="message-body">{renderBody()}</div>
            </div>
        </div>
    );
}
