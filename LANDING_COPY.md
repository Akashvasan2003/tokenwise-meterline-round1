# Landing page copy

**Headline (4 words):** Stop Overpaying for AI.

**Subheadline (20 words):** Turn workload volumes into reproducible LLM cost estimates. Compare published model prices and review each optimization assumption before making a change.

**Primary CTA:** Analyze My LLM Costs

## Social proof

**Mocked social proof — not a customer quote or measured result:** “A clearer starting point for your next LLM cost review.” Do not present this as a testimonial, customer statement, or validated outcome.

## FAQs

1. **How accurate are the estimates?** They are deterministic calculations from the workload values you enter and the dated public prices shown. Real invoices may include different tiers, tools, modalities, negotiated rates, retries, and context effects. Validate against your provider bill.
2. **Does TokenWise store my API prompts or keys?** Manual workload fields are saved in this browser. AI intake sends the description to the configured server-side Gemini endpoint. Never paste secrets or customer-identifying text. The app does not need provider API keys for cost calculation.
3. **Where is my data stored?** Draft workloads use browser localStorage. Lead and report persistence requires a configured Supabase project and migrations. A public report must omit email, company, and role. Review the deployment's privacy policy and database configuration before entering real information.
4. **Will the recommended model produce the same quality?** No quality equivalence is guaranteed. Tiers and task coverage are planning judgments based on cited material. Evaluate candidate models on representative data and acceptance criteria.
5. **Does TokenWise change my production traffic?** No. It generates scenarios and recommendations; your team decides whether to test or adopt any change.
