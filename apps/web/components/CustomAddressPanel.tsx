"use client";

import Script from "next/script";
import type { Copy } from "../app/[lang]/strings";
import type { Mailbox } from "../types";
import { useDomains } from "../hooks/useDomains";
import { useTurnstile } from "../hooks/useTurnstile";
import CustomAddressForm from "./CustomAddressForm";

export default function CustomAddressPanel({
  copy,
  onSuccess,
}: {
  copy: Copy;
  onSuccess: (mailbox: Mailbox) => void;
}) {
  const { domains, selectedDomain, setSelectedDomain } = useDomains();
  const { token: turnstileToken, onScriptLoad, siteKey, reset: resetTurnstile } = useTurnstile();

  return (
    <>
      {siteKey && (
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
          strategy="lazyOnload"
          onLoad={onScriptLoad}
        />
      )}
      <div className="custom-card">
        <CustomAddressForm
          domains={domains}
          selectedDomain={selectedDomain}
          onDomainChange={setSelectedDomain}
          turnstileToken={turnstileToken}
          turnstileSiteKey={siteKey}
          copy={copy}
          onSuccess={(created) => {
            onSuccess(created);
            resetTurnstile();
          }}
        />
      </div>
    </>
  );
}
