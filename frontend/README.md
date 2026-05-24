# Breakout Dashboard — Frontend

A React Native mobile dashboard for business owners to monitor customer conversations and act on escalations. Built with **Expo + expo-router**, using **StyleSheet** for styling and **hardcoded mock data** — no backend calls required.

---

## Quick Start

```bash
cd frontend
npm install
npx expo start
```

Then press:
- `i` — open iOS Simulator
- `a` — open Android Emulator
- Scan QR code with **Expo Go** app on your phone

---

## Screens

| Screen | Route | Description |
|--------|-------|-------------|
| **Home** | `/(tabs)/` | Stats grid, quick-action buttons, recent activity feed |
| **Leads** | `/(tabs)/leads` | Filterable list of all inbound enquiries with channel + status badges |
| **Escalations** | `/(tabs)/escalations` | Active escalations with urgency indicator and resolve button |
| **Follow-ups** | `/(tabs)/followups` | Scheduled follow-up tasks with mark-as-done action |
| **Conversation Detail** | `/conversation/[id]` | Full message thread, SOP match label, AI response, status timeline |

---

## Project Structure

```
frontend/
├── app/
│   ├── _layout.tsx              # Root layout (SafeAreaProvider, GestureHandler)
│   ├── (tabs)/
│   │   ├── _layout.tsx          # Bottom tab navigator
│   │   ├── index.tsx            # Home / Dashboard screen
│   │   ├── leads.tsx            # Leads list with filter chips
│   │   ├── escalations.tsx      # Escalations list
│   │   └── followups.tsx        # Follow-ups list
│   └── conversation/
│       └── [id].tsx             # Conversation detail (stack screen)
├── components/
│   ├── ActivityItem.tsx         # Row in the home activity feed
│   ├── ChannelBadge.tsx         # WhatsApp/Email/Call badge
│   ├── EmptyState.tsx           # Empty list placeholder
│   ├── EscalationCard.tsx       # Card with resolve button
│   ├── FollowUpCard.tsx         # Card with mark-as-done action
│   ├── LeadCard.tsx             # Tappable lead card
│   ├── ScreenHeader.tsx         # Consistent screen header
│   ├── StatCard.tsx             # Dashboard stat tile
│   ├── StatusBadge.tsx          # New/Qualified/Escalated/Open badge
│   └── UrgencyIndicator.tsx     # High/Medium/Low dot + label
├── mock/
│   └── enquiries.ts             # All mock data + derived views
├── utils/
│   └── formatTime.ts            # Relative time formatter
├── app.json
├── babel.config.js
├── tailwind.config.js
└── tsconfig.json
```

---

## Styling Choice: StyleSheet over NativeWind

**Decision: React Native StyleSheet**

| | StyleSheet | NativeWind |
|---|---|---|
| Setup complexity | Zero | Requires babel plugin + PostCSS config |
| Runtime performance | Compiled at load time | Slightly more overhead |
| TypeScript support | Native, full autocomplete | Good but requires extra types |
| Debugging | Standard RN inspector | Tailwind class strings harder to trace |
| Suitable for this project | ✅ | Works but adds complexity |

**Reasoning:** StyleSheet is the idiomatic React Native approach. It compiles styles at load time (not render time), gives full TypeScript autocomplete, and requires zero extra tooling. NativeWind is excellent for teams already using Tailwind across web + mobile, but for a standalone mobile project it adds a build step without meaningful benefit.

The `tailwind.config.js` is included as a reference for the colour system — the same tokens are used directly in StyleSheet objects.

---

## Design System

### Channel Badges
| Channel | Background | Text |
|---------|-----------|------|
| WhatsApp | `#DCFCE7` (green-100) | `#16A34A` (green-600) |
| Email | `#DBEAFE` (blue-100) | `#1D4ED8` (blue-700) |
| Call | `#FEF3C7` (amber-100) | `#B45309` (amber-700) |

### Status Badges
| Status | Background | Text |
|--------|-----------|------|
| New/Pending | `#F1F5F9` | `#64748B` |
| Open/Processing | `#EDE9FE` | `#7C3AED` |
| Qualified | `#DCFCE7` | `#16A34A` |
| Escalated | `#FEE2E2` | `#DC2626` |

### Urgency Indicators
| Level | Dot | Label |
|-------|-----|-------|
| High | `#EF4444` | `#DC2626` |
| Medium | `#F59E0B` | `#D97706` |
| Low | `#22C55E` | `#16A34A` |

---

## Mock Data

All data lives in `mock/enquiries.ts`. It's structured to exactly match the backend API response shapes — same field names, same types. This means wiring up real API calls later is a drop-in replacement.

```ts
// Matches GET /enquiry/{id}/history response exactly
{
  id: "enq_001",
  customer_name: "Sarah M.",
  channel: "whatsapp",           // whatsapp | email | call
  status: "escalated",           // pending | processing | open | qualified | escalated
  matched_sop: "pricing_question",
  escalation_reason: "Customer unhappy with quote, requested manager.",
  urgency: "high",               // frontend-only field for UI
  timeline: [...],               // EnquiryEvent[]
  follow_ups: [...]              // FollowUp[]
}
```

---

## Navigation Structure

```
Root Stack
├── (tabs) — Bottom Tab Navigator
│   ├── Home (index)
│   ├── Leads
│   ├── Escalations  ← badge shows active count
│   └── Follow-ups
└── conversation/[id]  ← Stack screen, slides in from right
```

---

## Known Limitations

- **No real API calls.** All data is hardcoded mock JSON. Connecting to the backend requires replacing mock imports with `fetch` calls to `GET /enquiry/{id}/history` etc.
- **Resolve / Mark-as-done are local state only.** Tapping "Resolve" hides the card in the current session but doesn't persist. A real implementation would call `POST /enquiry/{id}/escalate` or a PATCH endpoint.
- **No authentication.** The app has no login screen. Production would require JWT auth scoped per tenant.
- **Mock urgency field.** The backend doesn't return an `urgency` field — it's added in mock data for UI purposes. In production this would be derived from SOP type + escalation status.
- **No push notifications.** Real-time escalation alerts would require Expo Notifications + a WebSocket or polling layer.
