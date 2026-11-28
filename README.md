# SafeClause

**Privacy-First Contract, NDA & Financial Document Auditor** — built for **#BuildHybridAI 2026**.

Freelancers, founders, and small businesses paste a sensitive contract or vendor invoice. **Stage 1** runs strictly on-device via Chrome's built-in **Gemini Nano** (`InferenceMode.ONLY_ON_DEVICE`) plus a deterministic regex safety net to redact names, emails, phone numbers, bank/IBAN details, and tax/national IDs. **Stage 2** sends *only* the anonymized placeholder text to **Cloud Gemini** via Firebase AI Logic (`InferenceMode.PREFER_IN_CLOUD`) for a structured risk audit and paste-ready counter-offers.

---

## Hybrid Inference Architecture

| Stage | Firebase AI Logic Mode | Execution Target | What Leaves the Device? |
| :--- | :--- | :--- | :--- |
| **Stage 1: Entity Extraction & 2-Bullet Triage** | `InferenceMode.ONLY_ON_DEVICE` (+ `LanguageModel.availability()` guard + deterministic regex fallback) | Chrome Built-in Gemini Nano (local CPU/GPU/NPU) | **0 bytes.** SDK throws instead of falling back to cloud. |
| **Stage 2: Deep Risk & Negotiation Audit** | `InferenceMode.PREFER_IN_CLOUD` (`gemini-2.5-flash` via `GoogleAIBackend`) | Firebase AI Logic / Gemini Developer API | **Only the scrubbed text** containing `[NAME_1]`, `[EMAIL]`, `[PHONE]`, `[BANK_ACCOUNT]`, `[ID_NUMBER]` tokens. |

### Key Architectural Decisions

- **Firebase-Only AI Stack:** Uses `firebase/app`, `firebase/ai`, and `firebase/app-check` exclusively (no `@google/genai`, no raw REST calls, no raw Gemini API keys in client code).
- **Hallucination Guard for Small On-Device Models:** Gemini Nano outputs `TYPE | exact text` lines rather than rewriting the document. Any entity that is not an exact substring of the original document is discarded, replacements run longest-match-first with numbered party tokens (`[NAME_1]`, `[NAME_2]`), and a deterministic regex safety net runs both locally and again immediately before any cloud call.
- **Unconfigured Graceful Local Mode:** When `.env` Firebase keys are absent, Stage 1 uses an isolated local-only Firebase app instance (`safeclause-local-only`) solely for `InferenceMode.ONLY_ON_DEVICE` and disables Stage 2 cloud calls with a clear setup banner.

---

## Chrome Setup (On-Device Gemini Nano)

Stage 1 on-device inference requires **Chrome 139+ Desktop**:

1. Open `chrome://flags/#prompt-api-for-gemini-nano-multimodal-input` in Chrome and set it to **Enabled**.
2. Relaunch Chrome completely.
3. Open SafeClause and check the sticky telemetry header:
   - If status shows **Not downloaded**, click **Download Gemini Nano** (calls `model.initializeDeviceModel(onProgress)` from a user gesture and shows live percentage progress).
   - Once complete, status turns to **Gemini Nano: Ready (Local)**.
4. To verify manually in Chrome DevTools Console:
   ```js
   await LanguageModel.availability({
     expectedInputs: [{ type: 'text', languages: ['en'] }],
     expectedOutputs: [{ type: 'text', languages: ['en'] }],
   });
   // Expected: "available"
   ```

---

## Firebase & App Check Setup

### 1. Provision Firebase AI Logic

Run the Firebase CLI initializer inside `safeclause/`:

```bash
npx -y firebase-tools@latest init ailogic
```

Select or create a Firebase project, register a **Web app**, and choose the **Gemini Developer API** provider (`GoogleAIBackend`).

**Manual Console Fallback:**
1. Open the [Firebase Console](https://console.firebase.google.com/) and select your project.
2. In the left sidebar, open **AI** -> **Firebase AI Logic**.
3. Click **Get started** and enable the **Gemini Developer API** provider.
4. Go to **Project Settings** -> **Your apps** -> **Web app** to copy your `firebaseConfig` values.

### 2. Configure Firebase App Check (reCAPTCHA Enterprise)

1. In Google Cloud / Firebase Console, create a **reCAPTCHA Enterprise** site key for your domain (include `localhost` for local testing).
2. In **Firebase Console > App Check > Apps**, register your Web app with that reCAPTCHA Enterprise key.
3. For local and hackathon judging testing, SafeClause sets `self.FIREBASE_APPCHECK_DEBUG_TOKEN = true` (controlled by `VITE_APPCHECK_DEBUG_TOKEN` in `.env`) before calling `initializeAppCheck`.
   - On first run, open Chrome DevTools Console and look for the printed `App Check debug token: <UUID>`.
   - Copy that UUID and add it under **Firebase Console > App Check > Apps > (your app) > Manage debug tokens**.

### 3. Environment Variables

Copy `.env.example` to `.env` and fill in your values (never commit `.env`):

```bash
cp .env.example .env
```

Variables in `.env.example`:
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`
- `VITE_RECAPTCHA_ENTERPRISE_SITE_KEY`
- `VITE_APPCHECK_DEBUG_TOKEN` (`true` or a registered UUID string)
- `VITE_CLOUD_MODEL` (optional, defaults to `gemini-2.5-flash`)

---

## Run & Build

```bash
npm install
npm run dev
```

Production type-check and bundle:

```bash
npm run build
```

---

## 3-Minute Demo Script

1. **0:00 – 0:30 | Show Zero-Leak Architecture:** Point to the sticky **Live Hybrid Telemetry Header** showing `Online`, `Gemini Nano: Ready (Local)`, `IDLE`, and `0 B` sent.
2. **0:30 – 1:15 | Prove Offline On-Device Scrubbing:**
   - Open Chrome DevTools -> **Network** -> check **Offline**. Notice the header instantly flips to `Offline` and Column 3 disables with *"Offline: cloud audit unavailable, local redaction still works"*.
   - Click the **Freelance Software Contract** sample preset in Column 1.
   - Click **Scrub locally**. Watch the pill pulse `RUNNING ON-DEVICE (0 bytes sent)`, green (`Gemini Nano`) and amber (`Regex safety net`) tokens appear in Column 2 (`[NAME_1]`, `[NAME_2]`, `[EMAIL]`, `[PHONE]`, `[BANK_ACCOUNT]`, `[ID_NUMBER]`), and the **2-bullet local triage summary** render with the `on-device` badge—while offline!
3. **1:15 – 2:15 | Edit & Inspect Cloud Payload:**
   - Uncheck **Offline** in DevTools -> Network.
   - Click **Edit Text** in Column 2 to show the user has final review control before any byte leaves the machine.
   - Click **Run Deep Cloud Risk Audit**. Point to the Network tab request body and the Telemetry Log: only anonymized placeholders were transmitted (`Last: ~2.1 KB`, `inferenceSource: IN_CLOUD`).
4. **2:15 – 3:00 | Review Audit & Copy Counter-Offer:**
   - Show the **Risk Score Gauge**, **Top Negotiation Priorities**, **High-Risk Clauses** (Net 90 withholding, IP transfer before payment, 24-month worldwide non-compete, uncapped indemnity), and click **Copy** on a paste-ready counter-offer that cleanly reuses `[NAME_1]` and `[NAME_2]`.

---

## Honest Limits

- **Not Legal Advice:** SafeClause provides informational commercial risk analysis, not formal legal counsel.
- **Desktop Chrome Only for On-Device AI:** Chrome's Prompt API (`LanguageModel` / Gemini Nano) currently targets Chrome 139+ on desktop. Other browsers or devices without Nano automatically fall back to the deterministic regex scrubber, which cannot reliably detect arbitrary person/company names or street addresses.
- **Probabilistic Small-Model Extraction:** Gemini Nano may occasionally miss an unconventional name or entity; always inspect and edit Step 2 output before running Step 3 cloud audit.

---

## License

Apache License 2.0 — see [LICENSE](./LICENSE).
