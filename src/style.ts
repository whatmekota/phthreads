/** The page's CSS. Only the app's CSS custom properties, so it follows the theme. */
export const CSS = `
.pht { display: flex; flex-direction: column; flex: 1; min-height: 0; min-width: 0; width: 100%; gap: 10px; padding: 16px 20px; color: var(--text); font-size: 12.5px; }
.pht * { box-sizing: border-box; }
.pht-head { display: flex; align-items: flex-end; gap: 16px; flex-wrap: wrap; }
.pht-title { flex: 1; min-width: 240px; display: flex; flex-direction: column; gap: 3px; }
.pht-title b { font-size: 18px; font-weight: 600; letter-spacing: -0.02em; }
.pht-sub { color: var(--text-muted); font-size: 12px; }
.pht-actions { display: flex; gap: 6px; flex-wrap: wrap; }
.pht-btn { height: 30px; padding: 0 12px; border: 1px solid var(--border); border-radius: var(--radius-sm, 6px); background: var(--bg-850); color: var(--text); font: inherit; cursor: pointer; }
.pht-btn:hover:not(:disabled) { border-color: var(--border-strong); }
.pht-btn:disabled { opacity: .45; cursor: default; }
.pht-btn[hidden] { display: none; }
.pht-primary { background: var(--accent); border-color: var(--accent); color: var(--accent-contrast, #fff); }
.pht-bar { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.pht-search { width: 240px; height: 30px; padding: 0 12px; border-radius: 99px; border: 1px solid var(--border); background: var(--bg-850); color: var(--text); font: inherit; }
.pht-search:focus { outline: none; border-color: var(--accent); }
.pht-tabs { display: flex; gap: 2px; padding: 2px; border-radius: var(--radius-sm, 6px); background: var(--bg-850); }
.pht-tab { height: 26px; padding: 0 10px; border: 0; border-radius: 5px; background: none; color: var(--text-muted); font: inherit; font-size: 12px; cursor: pointer; }
.pht-tab[aria-pressed=true] { background: var(--bg-800); color: var(--text); }
.pht-progress { flex: none; height: 3px; border-radius: 99px; background: var(--bg-800); overflow: hidden; }
.pht-progress[hidden] { display: none; }
.pht-progress i { display: block; height: 100%; border-radius: inherit; background: var(--accent); transform-origin: 0 50%; transform: scaleX(var(--pht-done, 0)); transition: transform var(--dur, 200ms) var(--ease-out, ease-out); }
.pht-status { display: flex; align-items: center; gap: 8px; min-height: 18px; color: var(--text-muted); font-size: 12px; }
.pht-status.is-bad { color: var(--danger); }
.pht-status [hidden] { display: none; }
.pht-list { flex: 1; min-height: 0; min-width: 0; overflow-x: hidden; overflow-y: auto; margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 6px; }
.pht-row { min-width: 0; padding: 10px 12px; border: 1px solid var(--border); border-radius: var(--radius-md, 10px); background: var(--bg-900); display: flex; flex-direction: column; gap: 6px; }
.pht-top { display: flex; align-items: center; gap: 8px; min-width: 0; }
.pht-name { flex: 1; min-width: 0; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pht-pill { flex: none; height: 18px; padding: 0 7px; border-radius: 99px; font-size: 10.5px; line-height: 18px; background: var(--bg-800); color: var(--text-muted); }
.pht-pill.is-ok { background: color-mix(in srgb, var(--ok, #22c55e) 16%, transparent); color: var(--ok, #22c55e); }
.pht-pill.is-warn { background: color-mix(in srgb, var(--warn, #f59e0b) 16%, transparent); color: var(--warn, #f59e0b); }
.pht-body { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.pht-thread { min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pht-body:empty { display: none; }
.pht-thread a, .pht-cand a { color: var(--accent); text-decoration: none; }
.pht-thread a:hover, .pht-cand a:hover { text-decoration: underline; }
.pht-cand { display: flex; align-items: center; gap: 8px; min-width: 0; }
.pht-cand a { flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pht-score { flex: none; color: var(--text-faint); font-size: 11px; font-variant-numeric: tabular-nums; }
.pht-tags { display: flex; gap: 4px; flex-wrap: wrap; }
.pht-chip { height: 20px; padding: 0 8px; border-radius: 99px; background: var(--bg-850); color: var(--text-muted); font-size: 11px; line-height: 20px; }
.pht-chip.is-have { color: var(--text-faint); }
.pht-chip.is-have::before { content: '✓ '; color: var(--ok, #22c55e); }
.pht-note { color: var(--warn, #f59e0b); font-size: 11.5px; }
.pht-row-acts, .pht-paste { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; }
.pht-paste input { flex: 1; min-width: 180px; height: 26px; padding: 0 10px; border-radius: var(--radius-sm, 6px); border: 1px solid var(--border); background: var(--bg-850); color: var(--text); font: inherit; font-size: 12px; }
.pht-paste input.is-bad { border-color: var(--danger); }
.pht-small { height: 26px; padding: 0 10px; border: 1px solid var(--border); border-radius: var(--radius-sm, 6px); background: var(--bg-850); color: var(--text); font: inherit; font-size: 12px; cursor: pointer; }
.pht-small:hover:not(:disabled) { border-color: var(--border-strong); }
.pht-small:disabled { opacity: .45; cursor: default; }
.pht-small.is-quiet { border-color: transparent; background: none; color: var(--text-muted); }
.pht-more { padding: 8px 12px; color: var(--text-faint); font-size: 12px; }
.pht-empty { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; padding: 32px 16px; color: var(--text-muted); font-size: 12px; text-align: center; }
.pht-empty b { color: var(--text); font-size: 14px; font-weight: 600; }
.pht-empty span:empty { display: none; }
.pht-empty .pht-small { margin-top: 6px; }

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
.ph-compact .pht-tab { height: 32px; }
.ph-compact .pht-small, .ph-compact .pht-paste input { height: 32px; }
`
