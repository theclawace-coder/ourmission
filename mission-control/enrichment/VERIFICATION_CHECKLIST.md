# Mission Control — Enrichment Verification Checklist

Use this checklist when reviewing enrichment outputs before handing to Copy/Setter.

## A) Identity match (person ↔ company)

- [ ] **Person name** matches evidence (exact or very close; watch nicknames).
- [ ] **Company match** confirmed (company site/domain or strong profile match).
- [ ] **Role/title** consistent with evidence (or marked unknown).
- [ ] If there are **multiple people with same name**, result includes a warning and avoids overconfident scoring.

## B) Email verification (no outbound email)

### B1. Basic validity

- [ ] Email syntax valid (no spaces, valid `@`, valid domain).
- [ ] Email is normalized (lowercased) and de-duplicated.

### B2. Domain alignment

- [ ] Email domain matches `company.domain` (or documented alias) if required.
- [ ] If generic email (gmail/outlook), it is **explicitly allowed** and confidence reduced.

### B3. DNS checks (safe)

- [ ] Domain has MX records.
- [ ] Domain has SPF and/or DMARC record (signal only; not required).

### B4. Evidence quality

- [ ] At least one strong source:
  - [ ] Company-owned page (preferred), or
  - [ ] Reputable profile page with clear association.
- [ ] Evidence includes URL + retrieved timestamp + snippet/context.
- [ ] If email appears in multiple independent sources, confidence is increased modestly.

### B5. Pattern sanity (optional)

- [ ] Local-part resembles person name or known company pattern (e.g., `first.last`, `f.last`).
- [ ] If pattern-derived (guessed) without explicit observation, mark clearly as **inferred** and keep confidence low.

## C) Phone verification (no calls/SMS)

- [ ] Phone normalized to E.164 when possible.
- [ ] Country inferred correctly (AU → `+61`).
- [ ] Evidence indicates whether it is:
  - [ ] direct/mobile
  - [ ] office line
  - [ ] switchboard
- [ ] If only switchboard is available, label as such and keep confidence moderate/low.

## D) Output hygiene

- [ ] Candidates are ranked by confidence.
- [ ] Each candidate has:
  - [ ] `confidence`
  - [ ] `evidence[]` with sources
  - [ ] verification fields populated appropriately
- [ ] Ambiguities are listed in `warnings[]`.
- [ ] Notes include any constraints encountered (rate limits, blocked pages, missing domain).

## E) Compliance guardrails

- [ ] No paid APIs were used unless explicitly approved.
- [ ] No outbound messages were sent for “verification”.
- [ ] Provenance is sufficient to support deletion/opt-out requests later.
