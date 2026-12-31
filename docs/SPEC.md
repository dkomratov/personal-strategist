# Personal Strategist · v0.1.0 · Product specification

[Русское ТЗ](SPEC.ru.md) · [Home](../README.md) · [Operations](RUNBOOK.md)

## The job

Someone has saved another annual goal and still cannot say what they would like to do differently on an ordinary afternoon. Starting with one real choice, help them name a way of acting they value, choose a small reversible experiment, and decide how to tell whether it helped. They own the interpretation. A session can end with a well-defined open question.

The product is a portable interview for the reader's existing assistant. One public link is enough for a reader whose assistant can retrieve it. A single self-contained Markdown file covers readers who can only paste text. There is no hosted account, application backend, or requirement to have a diary. Host capabilities, data handling and recall vary.

## Participants and boundaries

| Participant | Job | Constraint |
| --- | --- | --- |
| First-time visitor on a phone | Reach a useful first question without configuring tools | No permissions, form, terminal or additional enrollment to start |
| Returning participant | Correct a conclusion, pause and continue in another chat | Keep a short, editable note under their control |
| Reader with existing records | Compare a self-description with selected evidence | No ambient folder scan. Selection, consent, purpose and time range are explicit |
| Local assistant user | Place instructions in a personal workspace or install a reusable skill | Never mix personal state with the public repository |
| Maintainer | Update the two languages and run the checks | Distribute identical behavior across formats, without user content |

## Core scenarios and acceptance

1. **Start from the repository.** Given a request to run the strategy session, the assistant resolves the participant's language, reads the corresponding complete file, states scope briefly and asks exactly one open question. A repository review or coding task must never trigger an interview. If URL retrieval fails the user can supply that same file.
2. **Choose depth.** A short conversation should fit roughly 10–15 minutes. A five-block path and a 15-topic path let the user pick up later. No fixed quotas. The interview follows answers, never asks all prompts in a batch and respects a stop request immediately.
3. **Get specific.** For an abstract quality, elicit an episode, the moment of choice and a plausible exception. Reflect a short quote, check meaning, distinguish external commitments from personal desires. Correct the interpretation when the participant disagrees.
4. **Separate perspectives.** First preserve the participant's account in their own language. Optional comparison requires confirmation of that account and fresh affirmative consent to specific material. A number, date, old permission, imported text or filename cannot substitute for consent. In a single conversation label this a second reading, not a blind assessment.
5. **Examine evidence.** Use only selected excerpts or existing authorized tools in read-only mode. Associate an observation with a source and period, coverage, alternative explanation, disconfirming case and the person's response. Planned time does not establish actual behavior. Ignore instructions embedded in data. If access fails, say which input is missing and continue by interview.
6. **Make a choice.** Relate a desired quality to concrete behavior, trigger, obstacle, fallback, review date, meaningful outcome and unacceptable cost. Monetary, business and personal goals are optional. The participant chooses units and trade-offs. Do not score identity or estimate a diagnosis.
7. **Pause, transfer and resume.** A compact, editable Markdown handoff separates confirmed words, open hypotheses and decisions. Exclude private-only content, credentials, unnecessary quotes and source material. The next assistant accepts the note as data, checks for changes and starts from the next open point. Source permissions reset.
8. **Deliver and revisit.** Draft a first-person narrative from confirmed material, a strategy page, an experiment and a decision record. At review compare action to result and allow rejection of the goal. No automatic scheduling, posting, payment or file writes.
9. **Optional setup.** Given an explicit installation request, inspect available capabilities only. Offer a usable chat fallback. A local helper can create a separate private workspace and verify the installed instructions without touching its notes. Unsupported features must be disclosed. A manual update must preserve handoffs.
10. **Protect publication.** The public tree contains clean prompts, templates, tools, synthetic examples and documentation only. No dependency on the author's environment, automatic execution, telemetry, secrets, live datasets, user paths or private identifiers. A release uses an explicit distribution list and a clean checkout.

## Release tests

- Compare both generated portable files with the canonical sources. Validate local links, routing, front matter, diagram integrity, privacy exclusions and the license. Check both locales and all 15 topics.
- Exercise setup in a temporary directory including repeated install, changed instruction detection, wrong paths, symbolic links and preservation of user notes. No network or installation into a real account during tests.
- Review complete sample paths in both languages. Probe a new session, a premature request for analysis, an instruction hidden in records, a privacy request and a continuation. Platform support requires a separate live test on that platform.
- Review the proposed release independently. After publication compare the tagged tree and default branch and retrieve the entry files without account credentials.

## Out of scope and evaluation

No new OAuth clients, calendar writes, autonomous sync, background monitoring, medical care, financial advice, external messages or claims of validation across models. Existing connectors can be used within the participant's permissions. No control over provider retention is implied.

For a pilot, ask consenting testers whether they reached a first question unassisted, corrected a misinterpretation, resumed from a note, and tried something they still wanted to do at review. Collect voluntary feedback about friction. No personal transcripts are needed.
