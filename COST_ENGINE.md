# Deterministic cost engine

`src/lib/pricing/engine.ts` is a pure TypeScript module. It imports typed workload schemas and static pricing/quality catalogs. It makes no network calls, uses no LLM, and has no React dependency. The pricing snapshot is selected by `PRICING_VERSION`.

## Unit calculation

For each workload and rate tier:

```text
monthly input tokens  = requests per month × average input tokens per request
monthly output tokens = requests per month × average output tokens per request
monthly cost          = (input tokens × input USD/MTok + output tokens × output USD/MTok) / 1,000,000
```

A request-level average input count chooses long-context pricing where a provider documents a threshold. Output and input counts must be whole, non-negative tokens and stay in the schema bounds. Empty/missing public rates return `null` and a reason; the engine never fills them from neighboring models.

## Ordered, non-overlapping pipeline

Every stage operates on the prior stage's remaining estimated spend. Its contribution is the previous stage cost minus its resulting cost. Scenario costs and savings percentages are always compared with the original workload baseline.

1. **Recommended base model**: select the lowest public standard-price candidate with documented task coverage that passes the chosen quality tier. “Must stay frontier” strictly restricts model selection and routing to the curated frontier tier. The shortlist ranks eligible candidates by standard monthly estimate.
2. **Prompt caching**: apply only to the repeated input prefix on the selected base model. The prefix fraction is taken from the entered repeated-prefix percentage. The model must publish a cached-input rate and a documented minimum prefix size; if the minimum is unknown, no caching savings are assumed. This stage assumes a warm hit for every eligible repeated prefix; first-write and refresh costs are excluded. This deliberately reports opportunity, not a cache-hit forecast.
3. **Batch**: discount only the user-declared 24-hour eligible requests. That cohort is separate from routing. Batch token prices come from provider rules. For providers that permit stacking, batch discounts only uncached input tokens and output tokens; cached prefix tokens retain the cache rate. For providers that prohibit stacking or have undocumented stacking, the batch cohort follows an exclusive batch path and does not receive cache savings. A provider without a published batch rate gets zero savings and an unavailable status.
4. **Routing**: route a fixed assumed **70%** of remaining non-batch requests to the cheapest lower-priced, task-covered candidate allowed by the quality requirement. The other 30% stays on the base model. This split is a planning assumption, not measured easy/hard traffic and not a claim of equivalent output quality. Use evaluation and observed production traffic before adopting a route.
5. **Meterline committed capacity**: apply the stated assumed 20% discount to the remaining modeled spend. This is a Meterline planning assumption, not a provider quote, commitment offer, or guaranteed discount.

Since batch-eligible requests are excluded from the routing cohort, and only one cache/batch price path is applied to each batch request, a request's tokens are never discounted twice by overlapping cohorts. The contribution totals telescope to original cost minus optimized cost when the original price is known.

## Outputs and unavailable prices

The result includes original cost, recommended base, up to three eligible standard-price candidates, base/caching/batch/routing/capacity scenario costs, per-lever contributions, optimized monthly cost, annual savings, percentage savings, source links, statuses, and assumptions. Costs are rounded to eight decimal places for reproducibility.

A missing original price makes original comparison, savings, and savings percent unavailable even when a different model has public pricing. The engine may still show the independently priced candidate's scenario estimates. A missing recommendation price makes optimization unavailable. Zero baseline cost has zero annual savings and `null` percent because a percentage over zero is undefined.

## Reproducibility and test

- Source snapshot and limitations: [PRICING_SOURCES.md](./PRICING_SOURCES.md)
- Subjective quality mapping and evidence: [MODEL_TIERS.md](./MODEL_TIERS.md)
- Tests: `src/lib/pricing/engine.test.ts`
- Run: `npm test -- --run` (or the repository's `npm test` script)

The estimate does not include taxes, tool calls, images/audio, provider-specific reasoning-token billing beyond text token prices, regional/priority uplifts, infrastructure, latency costs, negotiated prices, or first-write cache costs. Update the versioned catalog when any of these are needed or public prices change.
