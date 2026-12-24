// The site's own visual recipe, written by the design stage and owned by the
// site's engineer from then on. PageRenderer links it in every page's <head>.
// The page's geometry is the platform's layout kit (app/frame.css); the site's
// look is this recipe and the styles its engineer writes. Rules that fetch,
// execute or cover the page are not allowed in it.
export const recipeStyles: string = `:root{--background:#122A24;--surface:#1B3A32;--surface-alt:#16332B;--text:#EFF4EF;--text-quiet:#A9C3B7;--accent:#F2B33D;--on-accent:#241A05;--danger:#E8836B;--ok:#8FD6A0;--line:#6A8E77;--radius:14px;--radius-small:9px;--font-display:'Hanken Grotesk',system-ui,sans-serif;--font-body:'Hanken Grotesk',system-ui,sans-serif;color-scheme:dark}
body{background:var(--background);color:var(--text);font-family:var(--font-body);line-height:1.6}
h1,h2,h3{font-family:var(--font-display);font-weight:800;letter-spacing:-0.015em;line-height:1.15;text-wrap:balance}
p,li{text-wrap:pretty}
a{color:var(--accent)}
button.ss-primary{background:var(--accent);color:var(--on-accent);border:0;border-radius:var(--radius-small);font-weight:700;min-height:48px;padding:0 28px}
button.ss-primary:hover{background:#F6C25C}
button.ss-primary:active{background:#DFA22C}
button.ss-primary[aria-disabled='true']{opacity:.45;cursor:not-allowed}
button.ss-secondary{background:transparent;color:var(--text);border:2px solid var(--line);border-radius:var(--radius-small);min-height:48px}
button.ss-secondary:hover{border-color:var(--accent);color:var(--accent)}
button:focus-visible,a:focus-visible,select:focus-visible,input:focus-visible,textarea:focus-visible,summary:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
select,input[type=text],input[type=email]{background:var(--surface-alt);color:var(--text);border:1.5px solid var(--line);border-radius:var(--radius-small);min-height:48px;padding:0 14px}
select:hover,input[type=text]:hover,input[type=email]:hover{border-color:var(--accent)}
input[type=checkbox]{accent-color:var(--accent);width:20px;height:20px}
.verdict-card{background:var(--surface);border-radius:var(--radius);padding:28px}
.verdict-stamp{font-weight:800;text-transform:none;letter-spacing:.04em;color:var(--on-accent);background:var(--accent);border-radius:var(--radius-small);padding:6px 16px;display:inline-block}
.verdict-stamp.replace{background:var(--danger);color:#2A130C}
.verdict-stamp.missing{background:transparent;color:var(--accent);box-shadow:inset 0 0 0 2.5px var(--accent)}
.checkline a{text-decoration:underline;text-underline-offset:3px}
@media (prefers-reduced-motion:reduce){*{animation-duration:.01ms!important;transition-duration:.01ms!important}}
@keyframes verdict-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
/* ---- Site chrome ---- */
.ycc-skip{position:absolute;left:16px;top:-56px;z-index:60;background:var(--accent);color:var(--on-accent);padding:10px 18px;border-radius:var(--radius-small);font-weight:700;text-decoration:none;transition:top .15s ease}
.ycc-skip:focus{top:12px}
.ss-brand-name{font-weight:700;font-size:17px;letter-spacing:-.01em}
.ss-brand-mark img{display:block;width:26px;height:26px}
.ss-header{background:var(--background)}
.ss-footer{background:var(--surface-alt)}
.ycc-footer-title{display:block;font-size:14px;font-weight:700;color:var(--text);margin:0 0 12px}
.ss-footer-columns ul{list-style:none;margin:0;padding:0;display:grid;gap:10px}
.ss-footer-columns a{color:var(--text-quiet);text-decoration:none}
.ss-footer-columns a:hover{color:var(--accent);text-decoration:underline;text-underline-offset:3px}
.ss-footer-small{color:var(--text-quiet);font-size:13.5px;line-height:1.6;display:grid;gap:6px;margin-top:30px;max-width:var(--ss-measure)}
/* ---- The clearance desk (tool) ---- */
.ss-tool{background:var(--surface);border-radius:var(--radius);overflow:hidden}
.ss-tool-body[data-split] .ss-tool-part:last-child{background:var(--surface-alt);padding:var(--space-m)}
.ycc-desk-form{display:grid;gap:16px}
.ss-fields{display:grid;gap:15px}
.ss-field-label{display:block;font-size:14px;font-weight:700;color:var(--text);margin-bottom:6px}
.ss-field select,.ss-field input{width:100%}
.ycc-tool-note{font-size:13px;color:var(--text-quiet);margin:12px 0 0;line-height:1.5;max-width:var(--ss-measure)}
.capability-actions .ss-primary{width:100%}
.ycc-result-empty{color:var(--text-quiet);font-size:16px;line-height:1.65;margin:0}
.ycc-verdict{animation:verdict-in .45s cubic-bezier(.3,0,.2,1) both;display:grid;gap:14px}
.ycc-echo{font-size:13px;color:var(--text-quiet);margin:0}
.ycc-verdict-head{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.ycc-why{margin:0;font-size:15.5px;line-height:1.6}
.ycc-list-title{font-size:13.5px;font-weight:700;color:var(--text-quiet);margin:0}
.ycc-lines,.ycc-onfile{list-style:none;margin:0;padding:0;display:grid;gap:9px}
.ycc-lines li{position:relative;padding-left:27px;font-size:16px;line-height:1.55}
.ycc-lines li::before{content:"";position:absolute;left:0;top:4px;width:13px;height:13px;border:2px solid var(--line);border-radius:4px}
.ycc-onfile li{position:relative;padding-left:24px;font-size:13.5px;color:var(--text-quiet);line-height:1.5}
.ycc-onfile li::before{content:"✓";position:absolute;left:0;top:0;color:var(--accent);font-weight:700}
.ycc-reset{background:none;border:0;color:var(--text-quiet);text-decoration:underline;text-underline-offset:3px;padding:8px 0;min-height:24px;cursor:pointer;font-size:13.5px;text-align:left}
.ycc-reset:hover{color:var(--accent)}
.ycc-example-row{margin-top:10px;display:grid;gap:2px}
.ycc-more-toggle{background:none;border:0;color:var(--text-quiet);text-decoration:underline;text-underline-offset:3px;padding:8px 0;min-height:24px;cursor:pointer;font-size:13.5px;text-align:left}
.ycc-more-toggle:hover{color:var(--accent)}
.ycc-tool-foot{padding:12px var(--space-m) var(--space-m);border-top:1px solid var(--line);display:grid;gap:2px}
.ycc-example{background:none;border:0;color:var(--text-quiet);text-decoration:underline;text-underline-offset:3px;padding:8px 0;min-height:24px;cursor:pointer;font-size:13.5px;text-align:left}
.ycc-example:hover{color:var(--accent)}
.ycc-example-credit{color:var(--text-quiet);font-size:13px;line-height:1.55;margin:0;max-width:var(--ss-measure)}
.ycc-example-credit a{color:inherit;text-decoration:underline;text-underline-offset:2px}
/* ---- Shared page furniture ---- */
/* A container that is a direct child of main sits on the page's feature line,
   like the kit's own .ss-lines > .ss-container (frame.css:79) — but only while
   the lines themselves leave it on the feature column: frame.css:86 moves
   containers holding lines content to the full column, where the standalone
   centred width already sits on the shared edge. */
main>.ss-container:not(:has(>.ss-lines,>.ss-full,>.ss-band)){inline-size:auto;margin-inline:0}
/* A kit Section nested inside a wrapper (the legal pages' article) misses the
   lines placement its siblings get as main's direct children and re-insets its
   text one gutter inside the shared edge; block it and let its container fill,
   the way the duo's columns already do. */
.ycc-legal .ss-section.ss-lines{display:block}
.ycc-legal .ss-section>.ss-container{inline-size:100%;margin-inline:0}
.ycc-page-head{padding:44px 0 6px;display:grid;gap:12px}
.ycc-page-head h1{margin:0;font-size:clamp(30px,4vw,40px);max-width:var(--ss-measure)}
.ycc-page-head h1.text-display{font-size:var(--step-5);line-height:1.15}
.ycc-page-head .lead{font-size:17px;color:var(--text-quiet);max-width:var(--ss-measure);margin:0;line-height:1.6;text-wrap:balance}
/* A lead's last line never hangs alone (page-order, 2026-12): the legal pages'
   lede balances too, and the display scale lifts the flat h1s (A24/A27/A28). */
.ycc-legal-lede{text-wrap:balance}
.ss-hero-head h1{font-size:var(--step-5);line-height:1.1;max-width:var(--ss-measure)}
.ycc-legal-head h1.text-display{font-size:var(--step-5);line-height:1.15}
/* Pricing prose measure (design-floor prose-measure, 2026-12): the page-head lead and
   the section leads' --ss-lead cap set text wider than the body at the same edge;
   54rem (content line — the Faq answers carry their frame's 32px padding,
   so the column must clear it) keeps every reading block on the pricing page
   at one shared right edge, in the 45-75 character range. rem, never em/ch:
   those resolve against each element's own font-size (page-order, post-launch). */
/* frame.css declares --ss-lines at :root, so var(--ss-measure) inside it is substituted
   there and a page-level --ss-measure alone never widens the grid's content track
   (it stayed the root 80ch). Re-declaring --ss-lines on main lets the page's 54rem in. */
main[data-ycc-pricing]{--ss-measure:54rem;--ss-lines:[full-start] minmax(var(--ss-gutter),1fr) [feature-start content-start] min(var(--ss-measure),100% - 2*var(--ss-gutter)) [content-end] minmax(0,calc(var(--ss-feature) - var(--ss-measure))) [feature-end] minmax(var(--ss-gutter),1fr) [full-end]}
main[data-ycc-pricing] .ycc-page-head .lead{max-width:min(100%,44rem)}
main[data-ycc-pricing] .ss-head{max-inline-size:min(100%,54rem)}
main[data-ycc-pricing] .ss-head p{max-inline-size:min(100%,44rem)}
/* The rate card clears the fold (starter-visible, 2026-12): the page head and
   the plans section tighten so the featured column — selected Starter first,
   its one checkout link — fits the first screen at 1440x900 and 390x844. */
main[data-ycc-pricing] .ycc-page-head{padding-top:22px}
main[data-ycc-pricing] .ycc-page-head h1.text-display{font-size:var(--step-4)}
main[data-ycc-pricing] .ycc-page-head + .ss-section{padding-block-start:24px}
main[data-ycc-pricing] .ycc-rate-wrap .ss-plans-wrap{gap:10px}
@media (max-width:640px){main[data-ycc-pricing] .ycc-page-head{padding-top:24px}}
.ycc-ctas{display:flex;gap:16px;flex-wrap:wrap;margin:8px 0 0;max-width:var(--ss-measure)}
a.button.ss-primary{display:inline-flex;align-items:center;background:var(--accent);color:var(--on-accent);border-radius:var(--radius-small);font-weight:700;min-height:48px;padding:0 24px;text-decoration:none}
a.button.ss-primary:hover{background:#F6C25C}
a.button.ss-primary:active{background:#DFA22C}
a.button.ss-secondary{display:inline-flex;align-items:center;border:2px solid var(--line);color:var(--text);border-radius:var(--radius-small);min-height:48px;padding:0 22px;text-decoration:none;font-weight:700}
a.button.ss-secondary:hover{border-color:var(--accent);color:var(--accent)}
.ycc-duo{display:grid;grid-template-columns:minmax(0,var(--ss-measure)) minmax(0,1fr);gap:28px;align-items:start;grid-column:feature}
/* Sections inside the duo read from the duo's own columns: the kit places a
   Section on the page's lines, and inside a column that re-insets its text one
   gutter off the shared page edge. */
.ycc-duo .ss-section{padding-block:0}
/* Adjacent duos have no section padding; the closing band already supplies its own. */
.ycc-duo + .ycc-duo{padding-block-start:var(--ss-section)}
.ycc-duo ~ .ss-section:has(+ .ss-closing){padding-block-end:0}
.ycc-duo .ss-section.ss-lines{display:block}
.ycc-duo .ss-section>.ss-container{inline-size:100%;margin-inline:0}
.ycc-sticky{position:sticky;top:84px}
.ss-scroll table{width:100%;border-collapse:collapse;font-size:14px}
.ss-scroll th,.ss-scroll td{padding:10px 12px;text-align:left;vertical-align:top}
.ss-scroll th{color:var(--text-quiet);font-weight:700;font-size:13px;min-width:8rem}
.ss-scroll tbody tr+tr td,.ss-scroll thead th{border-top:1px solid var(--line)}
.ss-scroll caption{caption-side:bottom;text-align:left;color:var(--text-quiet);font-size:13px;padding-top:10px}
.ycc-table-time{display:block;font-size:12.5px;color:var(--text-quiet);margin-top:8px}
.ycc-beats{list-style:none;margin:0;padding:0;display:grid;gap:16px;counter-reset:beat}
.ycc-beats li{counter-increment:beat;position:relative;padding-left:46px}
.ycc-beats li::before{content:counter(beat);position:absolute;left:0;top:0;width:30px;height:30px;border-radius:50%;background:var(--surface-alt);color:var(--accent);font-weight:800;display:grid;place-items:center;font-size:14px}
.ycc-beats strong{display:block;margin-bottom:3px}
.ss-cards .ycc-card{background:var(--surface);border-radius:var(--radius);padding:22px;display:grid;gap:8px;align-content:start}
.ycc-card h3{margin:0;font-size:16.5px}
.ycc-card p{margin:0;color:var(--text-quiet);font-size:16px;line-height:1.6}
/* ---- Pricing rate card ---- */
.ss-plan-periods{display:inline-flex;gap:4px;background:var(--surface-alt);border-radius:var(--radius-small);padding:4px;border:0;margin:0}
.ss-plan-periods label{position:relative;display:inline-flex;align-items:center;min-height:40px;padding:0 18px;border-radius:7px;cursor:pointer;font-weight:700;font-size:14px;color:var(--text-quiet)}
.ss-plan-periods input{position:absolute;opacity:0;inset:0;margin:0;cursor:pointer}
.ss-plan-periods label:has(input:checked){background:var(--accent);color:var(--on-accent)}
.ss-plan-periods label:has(input:focus-visible){outline:3px solid var(--accent);outline-offset:2px}
/* The rate card's three columns share the kit's .ss-plans grid; its text
   needs a measure of 45+ characters a line, so the cards' padding and the
   column gap stay tight (pricing page prose-measure, 2026-12). */
.ycc-rate{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.45fr) minmax(0,1.15fr);gap:14px;align-items:stretch}
.ycc-rate-wrap .ss-plans{gap:14px}
/* Two real columns (reading-rhythm, post-launch): the kit's auto-fit tracks
   gave the plan bodies about 27 characters a line; two columns of ~570px put
   every plan body line in the 45-90 range on the page's shared edge. Starter
   (the entry offer) leads top-left, the free check top-right, the packs
   ladder and Studio below. */
.ycc-rate-wrap .ss-plans{grid-template-columns:repeat(2,minmax(0,1fr))}
.ycc-rate-wrap .ss-plans > .ss-plan:first-of-type{grid-area:1 / 1}
.ycc-rate-wrap .ss-plans > .ss-plan:nth-of-type(2){grid-area:1 / 2}
.ycc-rate-wrap .ss-plans > .ss-plan:nth-of-type(4){grid-area:2 / 2}
.ycc-rate-wrap .ss-plans > .ycc-plan-col{grid-area:2 / 1}
/* Surfaces separate by tone, not hairlines (taste, post-launch): the cards
   keep their fill one step from the page; only the featured column keeps an
   edge, and nothing floats at rest. */
.ycc-rate-wrap .ss-plan{padding:14px;border:0}
.ycc-rate-wrap .ss-plan[data-featured]{border:2px solid var(--accent);box-shadow:none}
.ycc-plan-col{background:var(--surface);border-radius:var(--radius);padding:14px;display:grid;gap:12px;align-content:start}
.ycc-plan-col[data-featured]{border:2px solid var(--accent)}
.ycc-plan-col-label{font-size:13.5px;font-weight:700;color:var(--text-quiet);margin:0}
.ycc-plan-row{display:grid;gap:7px;padding:10px 0}
/* The billing switch shows only its period's rows: the kit's :has() rule names
   .ss-plan cards, so the rate card's own rows carry the same switch. */
.ss-plans-wrap:has(.ss-plan-periods input[value="month"]:checked) .ycc-plan-row[data-billing="year"],
.ss-plans-wrap:has(.ss-plan-periods input[value="year"]:checked) .ycc-plan-row[data-billing="month"]{display:none}
.ycc-plan-row h3{margin:0;font-size:16.5px}
.ycc-plan-col [role="radio"]{cursor:pointer;border-radius:8px}
.ycc-plan-col [role="radio"][data-selected]{background:var(--surface-alt);box-shadow:inset 0 0 0 2px var(--accent)}
.ycc-guide{--ss-measure:58ch}
.ycc-plan-col [role="radio"]:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.ycc-checkout-cta{inline-size:100%;justify-content:center;margin-top:2px}
.ycc-price-line{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}
.ycc-price-big{font-size:32px;font-weight:800;letter-spacing:-.02em;font-family:var(--font-display)}
.ycc-price-note{font-size:13px;color:var(--text-quiet);line-height:1.55}
.ycc-plan-body{margin:0;font-size:16px;color:var(--text-quiet);line-height:1.6}
.ycc-manage{margin:18px 0 0;font-size:15px;color:var(--text-quiet);max-width:min(var(--ss-measure),76ch)}
.ycc-manage a{font-weight:700}
.ycc-example-figure{margin:0;display:grid;gap:8px}
.ycc-example-figure img{width:100%;height:auto;border-radius:var(--radius,10px)}
.ycc-example-figure figcaption{font-size:13px;color:var(--text-quiet);line-height:1.5}
.ycc-example-note{margin:12px 0 0;font-size:15px;line-height:1.6}
/* The preflight's boundary, drawn (page-order visual anchor, 2026-12):
   the document check stops where YouTube's own systems begin. */
.ycc-boundary{margin:20px 0 0;display:grid;grid-template-columns:minmax(0,1fr) 48px minmax(0,1fr);align-items:stretch}
.ycc-boundary-col{background:var(--surface);border-radius:var(--radius);padding:20px;display:grid;gap:10px;align-content:start}
.ycc-boundary-col[data-edge]{background:transparent}
.ycc-boundary-label{margin:0;font-size:13px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--text-quiet)}
.ycc-boundary ul{list-style:none;margin:0;padding:0;display:grid;gap:8px}
.ycc-boundary li{position:relative;padding-left:24px;font-size:16px;line-height:1.55}
.ycc-boundary li::before{content:"✓";position:absolute;left:0;top:0;color:var(--accent);font-weight:700}
.ycc-boundary figcaption{grid-column:1 / -1;font-size:13px;color:var(--text-quiet);line-height:1.55;margin-top:10px}
.ycc-boundary-edge{display:grid;place-items:center;color:var(--line);font-size:22px}
@media (max-width:640px){.ycc-boundary{grid-template-columns:1fr}.ycc-boundary-edge{padding-block:4px}}
/* A code-drawn flow figure (page-order visual anchor, 2026-12): the /about/
   match→claim steps the prose describes, set beside it as the section's aside. */
.ycc-flow{margin:0;background:var(--surface);border-radius:var(--radius);padding:18px 20px;display:grid}
.ycc-flow ol{list-style:none;margin:0;padding:0;counter-reset:flow}
.ycc-flow li{counter-increment:flow;position:relative;display:grid;grid-template-columns:30px 1fr;column-gap:12px;padding:11px 0}
/* Space, not a rule, between the steps (taste, post-launch: hairlines are
   kept for real tables and form fields only; the 22px padding separates). */
.ycc-flow li::before{content:counter(flow);width:30px;height:30px;border-radius:50%;background:var(--surface-alt);color:var(--accent);font-weight:800;display:grid;place-items:center;font-size:14px}
.ycc-flow li strong{font-size:16px}
.ycc-flow li span{grid-column:2;font-size:13.5px;color:var(--text-quiet);line-height:1.5}
/* Space, not a rule: this design separates with margin alone (taste, post-launch:
   hairlines are kept for real tables and form fields only). */
.ycc-flow figcaption{margin:24px 0 0;font-size:13px;color:var(--text-quiet);line-height:1.55}
/* One measure for reading text (prose-measure, 2026-12): the kit's 80ch root
   measure runs about 96 characters of this font a line; 44rem (= the old 70ch)
   lands every page's prose in the 45-90 range without page-local overrides.
   rem, not ch or em: ch and em resolve against each element's own font-size,
   which set headings, leads and body text to three different right edges
   (page-order, post-launch). One measure, one edge. */
main{--ss-measure:44rem}
/* Headings take the same measure (page-order, post-launch): the kit's
   --ss-lead (880px) left section headings wider than the text under them. */
.ss-head{max-inline-size:var(--ss-measure)}
.ycc-paused{font-size:13.5px;color:var(--text-quiet);margin:16px 0 0;line-height:1.6}
.ycc-updated{margin:0;font-size:13.5px;color:var(--text-quiet);max-width:var(--ss-measure)}
@media (max-width:1000px){.ycc-rate-wrap .ss-plans{grid-template-columns:repeat(auto-fit,minmax(min(16rem,100%),1fr))}.ycc-rate-wrap .ss-plans > .ss-plan:nth-of-type(n),.ycc-rate-wrap .ss-plans > .ycc-plan-col:nth-of-type(n){grid-area:auto}}
/* ---- Contact ---- */
.ycc-form-card{background:var(--surface);border-radius:var(--radius);padding:28px;display:grid;gap:14px}
.ycc-form-card h2{margin:0;font-size:22px}
.ycc-form-card textarea{width:100%;background:var(--surface-alt);color:var(--text);border:1.5px solid var(--line);border-radius:var(--radius-small);min-height:150px;padding:12px 14px;font:inherit;resize:vertical}
.ycc-form-card textarea:hover{border-color:var(--accent)}
.ycc-status{font-size:16px;margin:0;min-height:1.2em}
.ycc-status[data-kind="ok"]{color:var(--ok)}
.ycc-status[data-kind="error"]{color:var(--danger)}
/* Contact (design-floor prose-measure, 2026-12): the duo's reading column
   takes a real measure and its points read one to a line, so lines land in
   the 45-75 characters the design floor sets. */
.ycc-contact-duo{grid-template-columns:minmax(0,1fr) minmax(0,560px)}
.ycc-contact-duo .ss-points[data-columns]{grid-template-columns:1fr}
/* A points list marked for three columns that drops to two while its container
   sits between the kit's 36rem and 56rem steps would strand a lone last item on
   its own row (page-order finding, 2026-12). Give it the row-spanning last item
   the kit already gives cards (.ss-cards[data-odd]). At three real columns
   (container ≥56rem) and at one column (below 36rem) nothing changes. */
@container (min-width:36rem) and (max-width:55.999rem){
  .ss-points[data-columns="3"]>li:last-child:nth-child(odd){grid-column:1/-1}
}
@media (max-width:960px){.ycc-duo,.ycc-contact-duo{grid-template-columns:1fr}.ycc-sticky{position:static}}
/* ---- Legal pages ---- */
.ycc-legal-head{padding:44px 0 4px;display:grid;gap:12px;max-width:var(--ss-measure)}
.ycc-legal-head h1{margin:0;font-size:clamp(28px,3.5vw,36px)}
.ycc-legal-lede{font-size:17px;color:var(--text-quiet);line-height:1.65;margin:0;max-inline-size:var(--ss-measure)}
.ycc-legal-body{max-inline-size:var(--ss-measure)}
.ycc-legal-ctas{display:flex;gap:16px;flex-wrap:wrap;padding:10px 0 48px;max-width:var(--ss-measure)}
.ycc-legal-list{margin:0;padding-left:22px;display:grid;gap:8px;color:var(--text);font-size:15px;line-height:1.6}
/* ---- 404 ---- */
.ycc-notfound{padding:110px 24px;display:grid;gap:14px;justify-items:start;max-width:var(--ss-measure);margin:0 auto}
.ycc-notfound-code{font-size:56px;font-weight:800;color:var(--accent);margin:0;font-family:var(--font-display)}
.ycc-notfound h1{margin:0;font-size:30px}
.ycc-notfound-small{color:var(--text-quiet);font-size:13.5px}
@media (max-width:640px){.ycc-price-big{font-size:27px}.ycc-page-head{padding-top:32px}}
/* ---- Header and footer layout ---- */
.ss-header-row{display:flex;align-items:center;gap:28px;padding-top:14px;padding-bottom:14px}
.ss-brand{display:inline-flex;align-items:center;gap:10px;text-decoration:none;color:var(--text)}
.ss-brand:hover .ss-brand-name{color:var(--accent)}
.ss-nav{display:flex;gap:22px;margin-left:8px}
.ss-nav a{color:var(--text-quiet);text-decoration:none;font-weight:600;font-size:15px;min-height:44px;display:inline-flex;align-items:center}
.ss-nav a:hover{color:var(--accent);text-decoration:underline;text-underline-offset:4px}
.ss-nav a[aria-current="page"]{color:var(--text)}
.ss-header-actions{margin-left:auto;display:flex;align-items:center}
.ss-footer-columns{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:40px;padding-top:44px}
.ycc-footer-group ul{list-style:none;margin:0;padding:0;display:grid;gap:10px}
@media (max-width:480px){.ss-header-row{gap:16px}.ss-nav{gap:14px}.ss-brand-name{font-size:14px}.ss-footer-columns{grid-template-columns:1fr;gap:28px}}
/* ---- The tool frame colours (geometry comes from the layout kit) ---- */
.ss-tool{background:var(--surface);border-radius:var(--radius);overflow:hidden}
.ycc-legend{font-size:13.5px;font-weight:700;color:var(--text-quiet);margin:0 0 2px}
textarea{width:100%;background:var(--surface-alt);color:var(--text);border:1.5px solid var(--line);border-radius:var(--radius-small);min-height:150px;padding:12px 14px;font:inherit;line-height:1.6;resize:vertical}
textarea:hover{border-color:var(--accent)}
.ycc-table-fig{margin:0}
/* FAQ hairlines: this design separates with space, not lines. */
.ss-faq{border-block-start:0;gap:var(--space-xs-s,14px)}
:where(.ss-faq-item){border-block-end:0}
/* One measure for reading text and its leads across the page (page-order
   measure check, 2026-12): section heads and leads join the prose at
   --ss-measure instead of the leads' own 880px cap. */
main .ss-head{max-inline-size:var(--ss-measure)}
main .ss-head .lead{max-width:var(--ss-measure)}
/* In-text links read as links without relying on colour alone. */
main a:not([class]){text-decoration:underline;text-underline-offset:3px}
`;
