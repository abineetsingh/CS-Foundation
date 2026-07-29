# Lab Contract — Safe Reproduction, Repair, and Verification

Security labs exist to build a complete engineering feedback loop, not merely to produce an exploit. A lab is complete only when the vulnerable behavior is reproduced inside scope, the root cause is repaired, the original proof no longer works for the intended reason, and an automated regression test passes.

## The three lab tiers

### Tier A — Hosted isolated targets

Use [PortSwigger Web Security Academy](https://portswigger.net/web-security/learning-paths) when its lab matches the lesson. The academy supplies an explicitly authorized, disposable target with realistic HTTP behavior and no local infrastructure burden.

Each course lesson identifies the exact topic and level, but does not copy proprietary solutions. Attempt the lab from the model learned here; use Academy hints only after recording your own hypothesis.

### Tier B — Course-owned local sandbox

Use a deliberately vulnerable Python or JavaScript service committed under `labs/<lesson-number>-<slug>/`. The default harness is Docker Compose with:

- pinned image and dependency versions;
- ports published to `127.0.0.1`, never every network interface;
- synthetic data and disposable storage only;
- no host filesystem, cloud credentials, SSH agent, or unrelated socket mounts;
- a health check and deterministic seed/reset command;
- vulnerable and repaired behavior represented in tests;
- one-command startup and teardown.

Standard command shape:

```sh
docker compose up --build
curl --fail http://127.0.0.1:<port>/health
# Follow the lesson's observation and proof steps.
docker compose run --rm test
docker compose down --volumes
```

The exact commands and port live in that lab's README. A Python virtual-environment or Node fallback is included when it does not distort the security property being taught.

### Tier C — Code microscope

Use the smallest runnable function, handler, policy, or configuration that exposes the security decision. The learner traces untrusted input to a sensitive operation, writes a failing abuse test, repairs the decision, and reruns the test suite. This tier is preferred when infrastructure would consume working memory without improving the lesson.

### Tier D — Deterministic AI-system simulation

Use the Phase 8 browser widgets or a local fake model/tool harness to reproduce security decisions without sending data to a provider. Inputs, retrieved documents, tenants, secrets, credentials, tool calls, and effects are synthetic. The simulator makes model influence, deterministic authorization, approval, guardrail thresholds, and eval outcomes observable and repeatable.

- Do not enter real provider keys, user prompts, customer documents, inboxes, production vector stores, or live tool endpoints.
- A model proposal is untrusted data. Simulate the proposal, then enforce policy and authorization in ordinary code.
- For prompt injection, stop at a synthetic unauthorized proposal or blocked fake effect; never target a third-party agent or service.
- For evals, version the synthetic cases, system configuration, scorer, thresholds, and random seed. Report attack success and legitimate false blocks together.
- If a later optional lab uses a real hosted model, use a dedicated low-privilege account and project, synthetic data, hard cost limits, no tools with real effects, and the provider's current data controls.

## Scope card required in every lab

```md
## Scope card
- Permitted target: <exact local URL, container, or Academy lab>
- Permitted actions: <specific requests/code/config changes>
- Prohibited: every other host, account, credential, and network target
- Objective: <one observable security failure>
- Stop condition: <minimum evidence that proves the failure>
- Repair condition: <expected safe behavior>
- Evidence to retain: <request/response, test output, or diff; synthetic data only>
- Cleanup: <exact teardown/reset command>
```

If a command resolves to a host outside the scope card, stop. If the target contains real user data or credentials, stop. If proving impact would require persistence, destructive changes, data extraction beyond a synthetic marker, denial of service, or interaction with a third party, stop at the smallest harmless proof.

## Standard lab sequence

1. **Model** — state the intended policy, asset, attacker capability, and trust boundary.
2. **Baseline** — make the legitimate request and record the expected behavior.
3. **Hypothesize** — predict which input or state transition may violate the policy.
4. **Reproduce** — make the smallest harmless request that demonstrates the violation.
5. **Explain** — trace the bytes or state through code to the missing/incorrect control.
6. **Repair** — remove the unsafe transition or centralize the required policy check.
7. **Verify** — rerun the proof, test legitimate behavior, and add a regression test.
8. **Generalize** — identify sibling endpoints, variants, and architecture controls that prevent recurrence.
9. **Clean up** — destroy disposable state and retain only sanitized learning evidence.

## Tools

- Browser developer tools for client behavior and network inspection
- `curl` and Python `requests`/`httpx` for explicit, reproducible HTTP
- Burp Suite Community Edition for interception and controlled request mutation
- `pytest` and JavaScript test runners for abuse/regression tests
- Docker/Compose for isolation and reproducibility
- Phase 8's in-page deterministic AI simulators; no model provider account is required

Automated scanners are introduced only after manual source-to-sink and policy reasoning. A scanner finding is a hypothesis until reproduced and tied to an affected asset and violated policy.
