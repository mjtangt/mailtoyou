# Cloudflare Email Worker (M2U Inbound)

This worker receives inbound emails from Cloudflare Email Routing and forwards each message to your M2U API endpoint (`/v1/inbound`).

## Worker file location

- JavaScript (copy/paste ready): `worker.js`
- TypeScript source: `src/index.ts`

## 1. Prepare

1. `wrangler.toml` is already provided and points to test environment by default.
2. Confirm `INBOUND_API_URL` in `wrangler.toml`.
3. Install dependencies:

```bash
npm install
```

4. Configure secret:

```bash
npx wrangler secret put INBOUND_API_KEY
```

Use the same value as your API service `INBOUND_API_KEY`.

For `m2u.io`, current default endpoint is:

- `https://api.m2u.io/v1/inbound`

## 2. Deploy

```bash
npm run deploy
```

## 3. Bind Email Routing to Worker

In Cloudflare Dashboard:

1. Email -> Email Routing -> Routing rules.
2. Create a catch-all rule or specific address rules.
3. Set action to your deployed Worker.

## 4. Verify

Send a test email to one generated mailbox address and confirm it appears in M2U inbox.
