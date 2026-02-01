# REPLY_RULES.md (Setter)

Purpose: classify inbound replies from outbound campaigns and prescribe the **next action** for Mission Control.

Scope:
- Applies to all missions (currently: **Workie HQ (hearing aids)**, **Hasky (GPS/fleet)**).
- AU only; business hours **Mon–Fri 09:00–17:00 AEST** for meeting scheduling and follow-ups.
- **Hard requirement:** honor opt-out (any form of “unsubscribe/stop/remove/don’t contact”).
- This doc defines **classification + next actions**. It does **not** send emails.

---

## 0) Output format (what Setter produces)

For each inbound message, produce a structured result:

- **Category:** one of the categories below
- **Confidence:** High / Medium / Low
- **Sentiment:** Positive / Neutral / Negative
- **Next action:** exact action steps (and who owns them: Setter vs Ace)
- **Data to capture:** contact updates, referral name, scheduling constraints, etc.
- **Draft reply (optional):** a suggested email reply text (for Ace approval/sending)

---

## 1) Priority order (always check in this order)

1. **Unsubscribe / Do-not-contact (DNC)** (highest priority)
2. **Wrong person / Referral**
3. **Interested / Meeting intent**
4. **Objection / Not now / Need info**
5. **Not interested (hard no)**
6. **Auto-reply / OOO / Bounce / System**
7. **Other / Needs human review**

If multiple signals exist, choose the **highest priority** category.

---

## 2) Classification categories + triggers + next actions

### A) UNSUBSCRIBE (DNC)
**Definition:** recipient requests to stop emails or be removed.

**Triggers (examples):**
- “unsubscribe”, “remove me”, “stop emailing”, “don’t contact me”, “opt out”, “take me off your list”
- strong variants: “fuck off”, “never email again” (still DNC)

**Next actions:**
1. Mark contact as **DNC = true** (global across missions unless explicitly scoped).
2. Stop all sequences/sends to this address/domain contact.
3. Prepare a **single confirmation** reply (optional, minimal): confirm removal and no further contact.
4. If they ask for data deletion: escalate to **Ace** for compliance handling.

**Data to capture:** exact wording, date/time, campaign id, mailbox.

---

### B) WRONG_PERSON (redirect / not my role)
**Definition:** recipient indicates they are not the right person or the email is misdirected.

**Triggers:**
- “I’m not the person for this”, “wrong person”, “not my area”, “I don’t handle this”
- “I’ve left the company”, “no longer here”
- “Try [Name]” / “Contact our [role/team]”

**Next actions:**
1. Ask for the correct owner if not provided (name + role + best email).
2. Update account/contact notes:
   - mark current contact as **Wrong person** (do not keep emailing unless they remain useful).
   - add referral contact if provided.
3. If they left the company: set status **Left company** and suppress further emails.
4. If they provide a generic inbox (e.g., info@): flag to Ace—policy decision whether to use.

**Data to capture:** referred person name, role, email, phone, best channel, any org structure clue.

---

### C) INTERESTED_MEETING (clear meeting intent)
**Definition:** positive reply indicating desire to talk or request to book a call.

**Triggers:**
- “Yes, let’s chat”, “book a call”, “send your calendar”, “available next week”, “keen to learn more”

**Next actions:**
1. Reply with scheduling options:
   - provide **Calendly link** (if available) OR propose **2–3 time windows** within business hours AEST.
2. Confirm basics (keep light):
   - their role / decision process (if unclear)
   - what problem they want solved (1 question)
3. If they propose times:
   - convert to AEST and confirm duration (default 15–30 min).
4. Route to **Ace** for final confirmation if:
   - they request pricing immediately
   - they request a proposal/SOW
   - deal seems enterprise/complex

**Data to capture:** timezone, preferred days, meeting length, stakeholders to include, phone/Teams/Zoom preference.

---

### D) INTERESTED_INFO (interested but asking for details first)
**Definition:** positive/curious but requesting more information before committing to a meeting.

**Triggers:**
- “Can you send more info?”, “What’s the cost?”, “What exactly do you do?”, “Do you work with companies like us?”

**Next actions:**
1. Provide a short, specific answer (2–5 sentences) tailored to the mission.
2. Ask a single qualifying question to unlock next step.
3. Offer a meeting link/time windows as the natural next step.
4. If they ask for pricing: see **OBJECTION_PRICE** (below) and/or escalate to Ace.

**Data to capture:** what info requested; any constraints or buying stage signals.

---

### E) OBJECTION_PRICE (pricing / budget)
**Definition:** they are concerned about cost, ask for pricing, or imply budget constraints.

**Triggers:**
- “How much is it?”, “send pricing”, “too expensive”, “no budget”, “budget cycle”

**Next actions:**
1. Do **not** send detailed pricing in the first cold thread unless they’re clearly engaged.
2. Offer a range **only if Ace has approved ranges** for that mission; otherwise escalate to Ace.
3. Reframe to value + fit: ask 1–2 scoping questions to quote accurately.
4. Propose a short call to confirm fit and then share numbers.

**Escalate to Ace if:** they demand pricing/proposal before any call.

---

### F) OBJECTION_TIMING (not now / later)
**Definition:** interested but timing isn’t right.

**Triggers:**
- “Not now”, “check back in 3 months”, “after EOFY”, “Q3”, “we’re busy”, “next quarter”

**Next actions:**
1. Confirm timing and ask permission to follow up.
2. Create a follow-up date window (exact date preferred).
3. Optionally offer a quick 10–15 min call now to scope for later (if they seem open).

**Data to capture:** explicit follow-up date, event trigger (budget cycle, hiring, project).

---

### G) OBJECTION_ALREADY_SOLVED (already have vendor / in-house / existing system)
**Definition:** they claim they already use a competitor or have an internal solution.

**Triggers:**
- “We already use…”, “handled internally”, “we have a provider”, “we’re locked in”

**Next actions:**
1. Acknowledge; ask a single differentiator question:
   - “Worth sanity-checking if we can improve X?”
2. Ask about renewal date / contract end (if appropriate).
3. If true hard lock-in and hostile: reclassify to **NOT_INTERESTED**.

**Data to capture:** vendor name, renewal date, satisfaction level, gaps.

---

### H) NOT_INTERESTED (hard no)
**Definition:** explicit refusal with no opening.

**Triggers:**
- “Not interested”, “no”, “please stop”, “don’t contact” (if “don’t contact” => treat as UNSUBSCRIBE)

**Next actions:**
1. If it’s a simple “not interested” (without DNC language):
   - mark as **Not interested** and suppress that sequence.
   - optionally send a polite close-the-loop reply.
2. If it contains DNC intent: reclassify to **UNSUBSCRIBE**.

**Data to capture:** reason (if provided).

---

### I) AUTO_REPLY_OOO (out of office / autoresponder)
**Definition:** automatic reply indicating absence or alternate contact.

**Triggers:**
- “Out of office”, “auto reply”, “I will be back”, “for urgent matters contact …”

**Next actions:**
1. If an alternate contact is provided: treat as **WRONG_PERSON** (create new lead).
2. If return date is provided: schedule follow-up 1–2 business days after return.

**Data to capture:** return date, alternate contact.

---

### J) BOUNCE (delivery failure)
**Definition:** message indicates email undeliverable.

**Triggers:**
- “Mail delivery failed”, “address not found”, SMTP codes (5xx)

**Next actions:**
1. Mark email as **invalid**.
2. Send back to Enricher/Prospector workflow: find alternative email or contact method.

**Data to capture:** bounce code/reason.

---

### K) OTHER_NEEDS_REVIEW
**Definition:** ambiguous, multi-topic, legal/compliance, angry complaint, or anything that doesn’t fit.

**Triggers:**
- threats, legal notices, media inquiries, complaints about spam, requests for data access/deletion

**Next actions:**
1. Escalate to **Ace** with full context.
2. Do not reply without approval.

---

## 3) Draft reply guidelines (tone + structure)

- Be brief, human, and specific.
- Do not mention internal systems (“shared mailbox”, “sequence”).
- Avoid heavy marketing. One clear CTA.
- Use AEST times unless recipient is clearly in another timezone (confirm if unsure).

Suggested reply structures by category:

### Interested (meeting)
- Thank/acknowledge
- 1-line value reminder tied to their context
- Calendly link OR 2–3 time slots
- Ask 1 lightweight qualifier

### Interested (info)
- Answer their exact question first
- 1 short proof/cred line (if available)
- Ask 1 qualifier
- Offer call as next step

### Timing
- Confirm timing
- Ask permission to follow up
- Offer optional quick call now

### Wrong person
- Quick thanks
- Ask for correct person
- Offer a one-liner summary to forward

### Unsubscribe
- Confirm removal, no pitch

---

## 4) Open questions / dependencies (for Ace)

These items should be filled by Ace so Setter can draft higher-accuracy replies:

1. **Calendly link(s)** per mission (or a single link).
2. Approved **pricing disclosure policy** and any safe ranges.
3. Approved short **value proposition** bullets for Workie HQ vs Hasky.
4. Meeting format defaults: duration (15/30), video platform, qualification questions.

---

## 5) Tagging (optional but useful)

Add tags when present:
- `needs_pricing`
- `wants_proposal`
- `referral_provided`
- `competitor_named`
- `followup_date_set`
- `timezone_unclear`
- `compliance_risk`
