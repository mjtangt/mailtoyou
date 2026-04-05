"use client";

import type { Copy } from "../app/[lang]/strings";
import type { Mailbox } from "../types";
import { useMessages } from "../hooks/useMessages";
import InboxView from "./InboxView";

export default function InboxSection({
  mailbox,
  copy,
}: {
  mailbox: Mailbox | null;
  copy: Copy;
}) {
  const { messages, selectedMessage, selectMessage, sseConnected } = useMessages(mailbox);

  return (
    <div className="inbox-card">
      {mailbox && !sseConnected && (
        <div className="sse-status-banner">
          {copy.lang === "zh" ? "实时连接已断开，正在重连..." : "Live connection lost, reconnecting..."}
        </div>
      )}
      <InboxView
        messages={messages}
        selectedMessage={selectedMessage}
        onSelectMessage={selectMessage}
        copy={copy}
      />
    </div>
  );
}
