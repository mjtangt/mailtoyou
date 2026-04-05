"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import type { Copy } from "../app/[lang]/strings";
import type { Mailbox } from "../types";
import { useMailbox } from "../hooks/useMailbox";
import AddressCard from "./AddressCard";

const InboxSection = dynamic(() => import("./InboxSection"), {
  ssr: false,
  loading: () => (
    <div className="inbox-card">
      <div className="panel inbox-skeleton">
        <div className="skeleton-line" />
        <div className="skeleton-block" />
      </div>
    </div>
  )
});

const CustomAddressPanel = dynamic(() => import("./CustomAddressPanel"), {
  ssr: false,
  loading: () => (
    <div className="custom-card">
      <div className="panel">Loading...</div>
    </div>
  )
});

export default function MailboxClient({ copy }: { copy: Copy }) {
  const { mailbox, updateMailbox } = useMailbox();
  const [showCustom, setShowCustom] = useState(false);
  const [customSuccess, setCustomSuccess] = useState(false);
  const [showInbox, setShowInbox] = useState(false);

  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    let idleId: number | null = null;
    const requestIdle = (window as any).requestIdleCallback as
      | ((cb: () => void, opts?: { timeout: number }) => number)
      | undefined;
    const cancelIdle = (window as any).cancelIdleCallback as ((id: number) => void) | undefined;

    if (requestIdle) {
      idleId = requestIdle(() => setShowInbox(true), { timeout: 1500 });
    } else {
      timeoutId = setTimeout(() => setShowInbox(true), 800);
    }

    return () => {
      if (idleId && cancelIdle) cancelIdle(idleId);
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, []);

  return (
    <>
      {/* 邮箱卡片 */}
      <div className="mailbox-card">
        <AddressCard mailbox={mailbox} copy={copy} />
      </div>

      {/* 自定义地址 */}
      {showCustom ? (
        <CustomAddressPanel
          copy={copy}
          onSuccess={(created: Mailbox) => {
            updateMailbox(created);
            setCustomSuccess(true);
            setTimeout(() => setCustomSuccess(false), 3000);
            setTimeout(() => setShowCustom(false), 600);
          }}
        />
      ) : (
        <button className="custom-button" onClick={() => setShowCustom(true)} aria-label={copy.custom.open}>
          {copy.custom.open}
        </button>
      )}

      {customSuccess && <div className="success-banner">{copy.status.created}</div>}

      {/* 收件箱 */}
      {showInbox ? (
        <InboxSection mailbox={mailbox} copy={copy} />
      ) : (
        <div className="inbox-card">
          <div className="panel inbox-skeleton">
            <div className="skeleton-line" />
            <div className="skeleton-block" />
          </div>
        </div>
      )}
    </>
  );
}
