# Incentive Center — new design version

Open `index.html` in a browser. This is a separate, local-only design prototype; neither the original mock nor the published GitHub site was modified.

## Included

- Home: reference-layout action cards, the redesigned combined overview/recap, and full-width slab cards.
- Insights: Q3 contribution-led recap with top-three program and account rankings expanded by default. Compact bars show shares of the same confirmed incentive total, not additive totals. AI explanations open in a drawer. Three opportunity cards show gaps in their descriptions and benefits at the bottom; See more reveals the fourth. No sales tracking objects or separate “Worth a closer look” section.
- Quarterly/yearly overview, paired chart tooltips on a shared USD scale, program category/status/search/quarter controls, and review drawers. The overview recap opens the Insights page directly.
- Embedded TikTok Sans Text fonts and illustrations. The exported runtime loads icons from an allowed CDN, so internet access is needed for icons.

`source.html` is the editable design fragment. `index.html` is the runnable standalone export, configured with a viewport-sized application frame.

## Sample data

The Q3 overview is $80,500: $10,000 confirmed + $6,000 pending + $64,500 in progress. The illustrative three-program confirmed split is $6,000 Brand Growth, $3,000 Upfront Inventory and $1,000 SGI Account Activation. Annual confirmed rewards remain $40,000: $16,000 Brand Growth, $23,000 Inventory and $1,000 Account Activation. Account contributions are a separate attribution of the same reward total, not additional rewards. The available-to-use example remains $6,000 after $4,000 already paid out. The annual total is $124,500, including the same $60,500 increase in the Q3 mock balance. Forecast increments are unchanged.

The initial Q2 slab cards retain the supplied reference figures and are explicitly labeled as a separate historical snapshot. They should not be added to or reconciled with the Q3 overview. The Spend growth tab shows the matching Q3 sample breakdown.

Actions and payout flows are illustrative reviews only. No real settlement, payout, account update or campaign change is performed.

## Contextual flow and prerequisite states

Home → Smart+ Catalog “Review program” → inline “How can I close the gap?” → evidence → plan or handoff draft.

The Catalog detail page has a **Preview state** switch. “Not met” expands the checklist with an amber status, filled check/clock icons and a qualified-spend progress bar. Locked incentive information is muted. “Prereqs met” moves the completion badge into the program header and puts the incentive summary and active criteria first; the progress bar remains visible. This follows the original local prototype’s state hierarchy while retaining the current Catalog program’s 5% rate and v2’s light contextual recommendations.

The met state is a separate preview at $30,000 eligible spend and $1,500 estimated incentive. It never changes Home totals. Switching back restores $10,560.82 current spend and the $4,439.18 forecast shortfall. Drafts remain in memory for this session only.

Edit `source.html`, `contextual-flow.js` and `contextual-flow.css`, then run `node build.mjs` from this directory to rebuild the self-contained `index.html`. `node test-prerequisite-templates.mjs` checks template output, model calculations and export syntax without a browser. Full DOM and visual verification remain separate.
