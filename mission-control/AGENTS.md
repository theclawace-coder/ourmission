# Mission Control — Agents

This folder contains the multi-agent appointment-setting system (Mission Control).

## Agent roster (OpenClaw sessions)

- **Ace (Coordinator / Sales Manager)**
  - Delegates work across agents, enforces caps/guardrails.

- **Scout (Account Researcher)**
  - Finds AU companies within a niche and logs accounts.

- **Prospector (Decision Maker Finder)**
  - Finds CEO/Director/Marketing decision makers and role-fit.

- **Enricher (Contact Enrichment + Verification)**
  - Enriches contact details via provider-agnostic adapters; verifies email confidence.

- **Copy (Outbound Copywriter)**
  - Maintains playbooks and sequences; drafts personalized openers.

- **Setter (Inbox / Nurture / Meeting Setter)**
  - Monitors inbox, qualifies interest, books meetings via Calendly.

## Missions

- **Workie HQ (hearing aids)**
- **Hasky (GPS/fleet)**

## Global guardrails

- AU only; weekdays 09:00–17:00 AEST.
- Autonomous send policy: 40/day per mission (currently routed through a single mailbox).
- Must honor opt-out: reply "unsubscribe".
- Do not mention "shared" or pricing in initial cold email; disclose after interest.
