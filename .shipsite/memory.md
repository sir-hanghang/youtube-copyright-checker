# Site memory

<!-- site-memory/1 -->

What this site's agents (the engineer, its repairs, the designer and the maker) decided and learned, so a mistake fixed once stays fixed.
Every build, repair and design run reads it first. It is your file: edit, add or delete any line, and add sections of your own.
One line per entry: `- date · what — why: reason (from where)`.
An owner decision that relays your words reads `- date · intent — owner's words: "…" — examples, not rules: … — why: …`: your words kept verbatim, the intent in one sentence, and what you named only as an example.

## Owner decisions
_(none yet)_

## Never do
_(none yet)_

## Product decisions
- 2026-12-12 · This site launches free-first with sales paused: publicSalesAllowed=false and requiresBilling=false (the plan's own /pricing/ route contract lists "checkout_unavailable_or_removed"). Do NOT create Stripe products/prices/ — why: check_site_setup lists six "no active price" engineer findings, but the pause rule forbids products, prices and webhooks while public_sales is false; creating them would sell a paused product. (from run_231c63ef-638)

## Open issues
- 2026-12-12 · 本站草稿示例文案里不得出现 support.google.com 等外链（render_draft 只放行 Google Fonts 与 /images/）；示例中的"可点来源"用下划线措辞表达即可，真实外链由冻结文案在构建时落地。 — why: 首页草稿两处 support.google.com 链接触发 design_comp_external_url 被拒，浪费一轮；同轮站主 Cloudflare 浏览器日额度用尽，渲染需等额度恢复后空 edits 重发。 (from run_464a878a-6c7-design)

## Lessons
_(none yet)_
