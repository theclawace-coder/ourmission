# Mission Control — Enrichment Adapter Spec (Provider-agnostic)

**Owner:** Enricher agent

This document defines a provider-agnostic interface for contact enrichment + verification.

## Goals

- Standardize inputs/outputs across enrichment providers (free/public sources first).
- Produce **candidate emails/phones** with **confidence** and **evidence** (sources + why).
- Make verification deterministic and auditable.
- Avoid paid APIs unless explicitly approved.
- **Do not send emails** (no outbound messages as “verification”).

## Non-goals

- Not a CRM schema (only enrichment payloads).
- Not a scraping playbook (adapters may scrape, but interface stays constant).
- Not guaranteeing deliverability (we report likelihood + evidence).

---

## 1) Definitions

### 1.1 Entity keys

- **Person**: the human we intend to contact.
- **Company**: the organization the person works for.

### 1.2 Candidate contact point

A **candidate** is a single possible email address or phone number associated with the person.

### 1.3 Confidence

Confidence is a **0.0–1.0** probability-like score representing “how likely this contact point is correct for this person at this company now”.

- `0.0` = unusable/unknown
- `0.5` = plausible but weak
- `0.7+` = good
- `0.85+` = strong

Confidence must be explainable via evidence.

### 1.4 Source & evidence

Each candidate must include:

- **Source(s)**: where it came from (URL and/or dataset name).
- **Evidence**: what the source said (e.g., page title, snippet, structured fields) and matching rationale.
- **ObservedAt**: when we saw it.

---

## 2) Interface Overview

An enrichment provider is implemented as an **Adapter**.

### 2.1 Core capability

Given inputs:

- `personName` (string)
- `companyName` (string)
- `companyDomain` (string, optional but strongly recommended)
- `role` (string, optional)

Return:

- `emails[]`: candidate emails + confidence + sources
- `phones[]`: candidate phones + confidence + sources
- `personMatch`: how confident we are we found the right person
- `companyMatch`: how confident we are we found the right company/domain
- `notes[]` + `warnings[]` for downstream agents

### 2.2 Adapter contract (logical)

```ts
interface EnrichmentAdapter {
  id: string;                    // stable slug, e.g. "web-search"
  displayName: string;           // human readable
  supports: {
    email: boolean;
    phone: boolean;
    personLookup: boolean;
    companyLookup: boolean;
  };

  enrich(request: EnrichmentRequest, ctx: EnrichmentContext): Promise<EnrichmentResult>;
}
```

---

## 3) Data Model (Provider-neutral)

### 3.1 EnrichmentRequest

```json
{
  "requestId": "uuid-or-stable-id",
  "person": {
    "fullName": "Jane Doe",
    "firstName": "Jane",
    "lastName": "Doe",
    "role": "Head of Marketing",
    "seniority": "head",
    "location": "AU"
  },
  "company": {
    "name": "Example Pty Ltd",
    "domain": "example.com.au",
    "website": "https://example.com.au"
  },
  "hints": {
    "linkedinUrl": null,
    "personProfileUrls": [],
    "companyProfileUrls": [],
    "knownEmails": [],
    "knownPhones": []
  },
  "constraints": {
    "country": "AU",
    "requireDomainMatchForEmail": true,
    "allowGenericEmails": false,
    "maxCandidates": 10
  }
}
```

**Notes**

- `company.domain` is the canonical email domain to target.
- `constraints.allowGenericEmails=false` means avoid `gmail.com`, `outlook.com` unless explicitly requested.

### 3.2 EnrichmentContext

```json
{
  "runId": "uuid",
  "timestamp": "2026-02-01T07:00:00+11:00",
  "mission": "workiehq" ,
  "requester": "mission-control",
  "policy": {
    "noPaidApis": true,
    "noOutboundEmail": true,
    "maxHttpRequests": 30
  }
}
```

### 3.3 EnrichmentResult

```json
{
  "adapterId": "web-search",
  "requestId": "...",
  "personMatch": {
    "confidence": 0.78,
    "rationale": ["Name+role match on company site", "Location consistent"],
    "matchedProfiles": [
      {
        "url": "https://example.com.au/team/jane-doe",
        "type": "company_site",
        "confidence": 0.85
      }
    ]
  },
  "companyMatch": {
    "confidence": 0.9,
    "rationale": ["Company website domain matches input"],
    "matchedDomains": ["example.com.au"],
    "matchedCompanyPages": ["https://example.com.au"]
  },
  "contacts": {
    "emails": [
      {
        "value": "jane.doe@example.com.au",
        "type": "work",
        "confidence": 0.82,
        "verification": {
          "syntaxValid": true,
          "domainHasMx": true,
          "domainHasSpfOrDmarc": true,
          "mailboxVerified": false,
          "method": "dns_only",
          "checkedAt": "2026-02-01T07:01:00+11:00"
        },
        "evidence": [
          {
            "kind": "web_page",
            "source": {
              "name": "Company team page",
              "url": "https://example.com.au/team/jane-doe",
              "retrievedAt": "2026-02-01T07:00:30+11:00"
            },
            "observed": {
              "label": "Email",
              "raw": "jane.doe@example.com.au",
              "context": "Contact Jane"
            },
            "match": {
              "personName": true,
              "companyDomain": true,
              "role": true
            }
          }
        ],
        "tags": ["public", "on-domain"],
        "privacy": {
          "isPersonalData": true,
          "collectionBasis": "public_web"
        }
      }
    ],
    "phones": [
      {
        "value": "+61290000000",
        "type": "work",
        "confidence": 0.55,
        "verification": {
          "e164Valid": true,
          "country": "AU",
          "isMobile": null,
          "method": "format_only",
          "checkedAt": "2026-02-01T07:01:10+11:00"
        },
        "evidence": [
          {
            "kind": "web_page",
            "source": {
              "name": "Contact page",
              "url": "https://example.com.au/contact",
              "retrievedAt": "2026-02-01T07:00:40+11:00"
            },
            "observed": {"raw": "(02) 9000 0000", "context": "Call us"},
            "match": {"companyDomain": true}
          }
        ],
        "tags": ["switchboard"],
        "privacy": {"isPersonalData": false, "collectionBasis": "public_web"}
      }
    ]
  },
  "notes": ["No direct mobile found; only switchboard."],
  "warnings": [],
  "raw": {
    "providerPayload": null
  }
}
```

---

## 4) Normalization Rules

### 4.1 Names

- Keep `fullName` as input.
- Attempt `firstName/lastName` extraction; if ambiguous, leave null and **do not guess**.

### 4.2 Email

- Lowercase local+domain for storage (`Jane.Doe@Example.COM` → `jane.doe@example.com`).
- Validate syntax per common rules (basic RFC compliance; reject obvious invalids).
- If `constraints.requireDomainMatchForEmail=true`, only accept emails where domain == `company.domain` or an approved alias domain.

### 4.3 Phone

- Normalize to **E.164** when possible (AU: `+61...`).
- Store original raw string in evidence.
- Mark likely switchboard vs direct line if evidence context indicates.

### 4.4 De-duplication

Candidates are unique by `value`.

When multiple sources provide the same value:

- merge evidence arrays
- **increase confidence** modestly (see §6)

---

## 5) Verification Signals (Non-invasive)

Verification is additive and must not require sending emails.

### 5.1 Email verification signals

Allowed signals:

- `syntaxValid`: regex/basic parser
- `domainHasMx`: DNS MX lookup
- `domainHasSpfOrDmarc`: DNS TXT lookup (SPF/DMARC present)
- `sourceCorroboration`: same email appears in 2+ independent sources
- `roleAndNameConsistency`: local-part resembles person name and/or role-based patterns

Not allowed by default:

- `mailboxVerified=true` via SMTP probing/VRFY or any action that could be construed as unsolicited contact.

### 5.2 Phone verification signals

Allowed signals:

- `e164Valid`: formatting
- `country`: inferred from E.164
- `context`: “direct”, “mobile”, “switchboard” inferred from page context

Not allowed by default:

- Paid carrier/HLR lookups
- Automated calling/SMS

---

## 6) Confidence Scoring (Guidelines)

Adapters may implement their own scoring, but should align with these heuristics.

### 6.1 Email scoring rubric (suggested)

Start at `0.2` for any extracted email.

Add:

- `+0.25` if **on-domain** (matches `company.domain`)
- `+0.20` if shown on **company-owned website** (same domain or verified subdomain)
- `+0.15` if shown on a reputable profile page (e.g., LinkedIn profile/contact section) *(when available)*
- `+0.10` if appears in 2+ independent sources
- `+0.05` if local-part matches name pattern (e.g., `jane.doe`, `jdoe`)

Subtract:

- `-0.20` if source is low-trust (scraped list with no context)
- `-0.15` if email is generic/personal (`gmail.com`) when `allowGenericEmails=false`

Clamp to `[0, 1]`.

### 6.2 Phone scoring rubric (suggested)

Start at `0.15`.

Add:

- `+0.25` if explicitly labeled as direct/mobile for the person
- `+0.20` if appears on company site with person association
- `+0.10` if appears on company site but only as general contact/switchboard

Subtract:

- `-0.10` if only found on low-trust directory with weak matching

---

## 7) Adapter Responsibilities

Each adapter must:

1. **Respect policy** from `EnrichmentContext` (no paid APIs; cap requests).
2. Produce structured candidates with evidence and timestamps.
3. Never return a single “best” contact only—return ranked candidates.
4. Avoid hallucination: if a value is not observed in a source, do not invent it.
5. Include `warnings[]` for ambiguity (name collisions, multiple people same name, etc.).

---

## 8) Common Adapter Types

- **Company-site extractor**: crawls target domain for team/contact pages.
- **Web search adapter**: queries a search engine and fetches top results.
- **Directory adapter**: reads public directories (ABN/ASIC-like listings where legal).
- **Social/profile adapter**: public profile pages (manual/limited automation).

Adapters should declare `supports.*` truthfully.

---

## 9) Privacy & Compliance

- Treat emails/phones as personal data.
- Store only what is needed for outreach.
- Track provenance (URLs + timestamps) to support deletion/opt-out.
- Follow Mission Control guardrails (AU-only focus; opt-out honored downstream).

---

## Appendix A — Minimal result shape (quick)

If implementing a simple adapter, at minimum return:

```json
{
  "adapterId": "...",
  "requestId": "...",
  "personMatch": {"confidence": 0.5, "rationale": []},
  "companyMatch": {"confidence": 0.5, "rationale": []},
  "contacts": {
    "emails": [{"value": "...", "confidence": 0.5, "evidence": []}],
    "phones": [{"value": "+61...", "confidence": 0.3, "evidence": []}]
  },
  "notes": [],
  "warnings": []
}
```
