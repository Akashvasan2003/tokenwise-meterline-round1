# Product metrics

## North Star

Use **weekly reviewed workload reports** as the North Star: a report counts only when a user has confirmed or edited the required workload values and viewed the resulting deterministic comparison. This measures delivery of the product's core decision artifact, not raw traffic or an unreviewed AI draft. A report should count once per workspace per week to avoid rewarding repeated refreshes. Until team workspaces exist, use an anonymous report identifier and document that this is a proxy.

## Input metrics

1. **Intake completion rate:** unique sessions that reach results divided by sessions that start a workload. Segment manual entry and AI-assisted entry; do not treat AI draft generation as a completed review.
2. **Review depth:** share of extracted fields confirmed or edited before calculation, and share of manually entered workloads that include all required token counts. This reveals whether the inputs are understandable and complete.
3. **Qualified next-step rate:** reviewed reports that lead to a voluntary share, alert signup, or booked call, segmented by modeled monthly savings band. A CTA click alone is not evidence of a booked call or customer interest.

## Instrumentation and privacy

Record event name, UTC timestamp, anonymous session/report ID, app version, catalog version, task/provider categories, and funnel stage. Avoid email, company name, role, prompts, token text, report token, or other identifying fields in analytics. Keep lead capture in the private operational database with explicit access controls, separate from product event analytics. Define retention, consent, and deletion behavior before enabling an analytics vendor. Add server-side events only after validating duplicate delivery and consent requirements. Current implementation has no product analytics provider configured, so these definitions are a proposal rather than measured instrumentation.

## Strategic change threshold

After at least 100 completed reviewed reports, if fewer than 5% produce a qualified call or alert signup and interviews show the central need is invoice reconciliation rather than model scenario planning, pause broad acquisition and test a narrow bill-import or FinOps workflow with a small group. This threshold is a decision rule for an experiment, not a claim about current conversion. Do not change direction based on a handful of reports or unverified savings estimates.
