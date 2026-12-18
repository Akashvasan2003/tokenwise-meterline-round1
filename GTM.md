# Go-to-market plan

## Initial buyer

The first buyer is a Director or Head of Platform Engineering at a 50–300 person B2B software company. The company has several product teams calling hosted LLM APIs, enough monthly traffic to show up in cloud spend, and no central inference platform team. This role can ask teams to standardize usage reviews but often cannot justify a multi-quarter model platform project. The initial user is a staff engineer or FinOps-minded platform engineer who owns the API gateway, developer platform, or cloud cost review.

## Buying trigger

A monthly cloud review shows a fast-growing model API line item, a vendor price change breaks a forecast, or a product team asks for a cheaper model after launch. The buyer needs a defensible first estimate before granting access to production logs or starting a migration. TokenWise accepts workload aggregates and gives an auditable comparison; it is not a billing connector and cannot prove a proposed model meets a team's quality bar.

## Communities and no-budget plan for 100 users

Participate where platform engineers already discuss inference and cloud costs: CNCF Slack channels relevant to platform engineering, FinOps Foundation community discussions, Hacker News, relevant LangChain/LiteLLM/LLM engineering Discords, and public engineering forums. Follow each community's self-promotion rules; answer specific cost-estimation questions before linking the tool. Do not scrape member lists or send bulk unsolicited messages.

For the first 100 users, publish the calculator and its price-source methodology, then write three useful teardown posts using clearly labeled synthetic examples. Ask five platform engineers per week for a 15-minute usability review, recruit through existing professional contacts and public opt-in posts, and incorporate confusing fields before each new post. Give users a shareable report that explains assumptions and asks the reader to bring their own workload. Offer a short office-hours session to teams that find more than $1,000/month of modeled opportunity. Track unique visitors, completed reviewed reports, qualified calls, and corrections to catalog or UX assumptions; do not count page views as adoption.

## Meterline-exclusive channel

Use Meterline's existing customer success and cloud-cost review conversations to offer a TokenWise workload review as a follow-up artifact. This channel is only available if Meterline has those customer relationships and receives internal approval to invite them. The outreach is opt-in, the report contains no email or company identity, and a human reviews price version and assumptions before sharing. No such channel is configured in this codebase yet.

## Week-one measures

Target 100 qualified visits, 25 completed workload reviews, 10 users who edit an AI draft or manually confirm assumptions, five voluntary report shares, and three interview bookings. Treat these as experiment targets, not forecasts. If users cannot provide token averages, the product must first improve its estimation guidance rather than imply the resulting number is accurate.
