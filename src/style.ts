/**
 * The page's CSS: where things sit. The buttons, fields, pills, tabs, the
 * progress bar and the empty state are playhound's kit classes (ph-*, see
 * kit.ts); colours are the app's CSS custom properties, so it follows the theme.
 */
export const CSS = `
.pht { display: flex; flex-direction: column; flex: 1; min-height: 0; min-width: 0; width: 100%; gap: 10px; padding: 16px 20px; color: var(--text); font-size: 12.5px; }
.pht * { box-sizing: border-box; }
.pht-head { display: flex; align-items: flex-end; gap: 16px; flex-wrap: wrap; }
.pht-title { flex: 1; min-width: 240px; display: flex; flex-direction: column; gap: 3px; }
.pht-title b { letter-spacing: -0.02em; }
.pht-sub { color: var(--text-muted); font-size: 12px; }
.pht-actions { display: flex; gap: 6px; flex-wrap: wrap; }
/* The kit's buttons set their own display: hidden still hides. */
.pht [hidden] { display: none; }
.pht-bar { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.pht-search { width: 240px; }
.pht-tabs { flex: none; max-width: 100%; }
.pht-progress { flex: none; height: 3px; }
.pht-status { display: flex; align-items: center; gap: 8px; min-height: 18px; color: var(--text-muted); font-size: 12px; }
.pht-status.is-bad { color: var(--danger); }
.pht-list { flex: 1; min-height: 0; min-width: 0; overflow-x: hidden; overflow-y: auto; margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 6px; }
.pht-row { min-width: 0; padding: 10px 12px; display: flex; flex-direction: column; gap: 6px; }
.pht-top { display: flex; align-items: center; gap: 8px; min-width: 0; }
.pht-name { flex: 1; min-width: 0; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pht-pill { flex: none; }
.pht-body { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.pht-thread { min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pht-body:empty { display: none; }
.pht-cand { display: flex; align-items: center; gap: 8px; min-width: 0; }
.pht-cand a { flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pht-score { flex: none; color: var(--text-faint); font-size: 11px; font-variant-numeric: tabular-nums; }
.pht-tags { display: flex; gap: 4px; flex-wrap: wrap; }
.pht-chip { height: 20px; padding: 0 8px; border-radius: 99px; background: var(--bg-800); color: var(--text-muted); font-size: 11px; line-height: 20px; }
.pht-chip.is-have { color: var(--text-faint); }
.pht-chip.is-have::before { content: '✓ '; color: var(--ok, #22c55e); }
.pht-note { padding: 6px 10px; font-size: 11.5px; }
.pht-row-acts, .pht-paste { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; }
.pht-paste input { flex: 1; min-width: 180px; height: 24px; }
.pht-paste input.is-bad { border-color: var(--danger); }
.pht-more { padding: 8px 12px; color: var(--text-faint); font-size: 12px; }
.pht-empty { flex: 1; }
.pht-empty b { color: var(--text); font-size: 14px; font-weight: 600; }
.pht-empty .pht-small { margin-top: 4px; }

/*
 * Narrow: a phone, or a squeezed window. Keyed off the page's own width (a
 * container query), not the screen's, so it holds wherever the page sits.
 * The buttons fill the width, Find on a row of its own; the filter tabs keep
 * each label and count on one line and scroll sideways when they don't fit.
 */
.pht { container: pht / inline-size; }
@container pht (max-width: 480px) {
  .pht-head { gap: 10px; }
  .pht-title { min-width: 0; flex-basis: 100%; }
  .pht-actions { flex: 1 1 100%; }
  .pht-actions .pht-btn { flex: 1 1 0; padding: 0 10px; white-space: nowrap; }
  .pht-actions .pht-primary { flex-basis: 100%; }
  .pht-bar { flex-flow: column nowrap; align-items: stretch; }
  .pht-search { width: 100%; }
  .pht-tabs { overflow-x: auto; overscroll-behavior-x: contain; scrollbar-width: none; }
  .pht-tabs::-webkit-scrollbar { display: none; }
  .pht-tab { flex: none; white-space: nowrap; }
  /* A fade where there are more tabs to scroll to. */
  .pht-tabs.is-right { mask-image: linear-gradient(to right, #000 calc(100% - 32px), transparent); }
  .pht-tabs.is-left { mask-image: linear-gradient(to left, #000 calc(100% - 32px), transparent); }
  .pht-tabs.is-left.is-right { mask-image: linear-gradient(to right, transparent, #000 32px, #000 calc(100% - 32px), transparent); }
  .pht-status.is-empty { display: none; }
  .pht-name, .pht-thread { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; white-space: normal; overflow-wrap: anywhere; }
  .pht-paste input { flex-basis: 100%; }
}

/* playhound's phone layout: a little more room for a finger. */
.ph-compact .pht { padding: 12px 16px; }
.ph-compact .pht-btn, .ph-compact .pht-search { height: 36px; }
.ph-compact .pht-tabs > .pht-tab { height: 32px; }
.ph-compact .pht-small, .ph-compact .pht-paste input { height: 32px; }
`
