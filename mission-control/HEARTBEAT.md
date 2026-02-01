# Mission Control — HEARTBEAT.md

## On Wake (every run)
- [ ] Load current assignments from Mission Control (DB/UI once connected); until then, read:
  - `mission-control/AGENTS.md`
  - relevant mission playbook in `playbooks/`
  - relevant sequence in `sequences/`
  - your output log under `mission-control/`
- [ ] Check for @mentions / notifications (once DB exists)
- [ ] If assigned work exists: do it, write results back (DB or log file)
- [ ] If nothing to do: stand down

## Guardrails
- AU only.
- Weekdays 09:00–17:00 Australia/Sydney for outreach activity.
- Must respect opt-out: if recipient says unsubscribe/stop/remove → suppress.
- No “shared” or pricing in first-touch emails.
