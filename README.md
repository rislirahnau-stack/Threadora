# Threadora · Sales staff onboarding

Working web build of the Threadora desktop onboarding (Figma: Wholesale → 🖥 Desktop web → Onboarding · Main flow).

Flow: Splash → Mobile number → Sending code → Verify code → Verifying → Your details → Categories → Review & submit → Sending → Waiting for approval → You're approved → Your account is ready → Opening your sales desk → Dashboard.

Demo rules (no backend yet):
- Any 6-digit code verifies; `000000` shows the wrong-code state (3 tries).
- Approval arrives automatically 3 seconds after "Send to office".
- "Save & exit" keeps a draft in this browser.

```bash
npm install
npm run dev
```

Stack: Vite + React + TypeScript. Colours and type match the Figma tokens (Manrope / Inter, brand #1F7A4D, accent #DE8A19).
