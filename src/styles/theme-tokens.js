/**
 * The custom properties a theme may set, published as data.
 *
 * This is the machine-readable half of the theming contract in `defaults.css`. Consumers — the
 * Novus theme formatter and prompt, the properties panel that writes these variables, the preview
 * emitter — all name these variables, and a one-sided rename produces no error anywhere: an
 * unrecognised custom property is simply never read, so the control keeps accepting values and the
 * button keeps rendering the component default. The failure is invisible by construction.
 *
 * So the list ships: `dist/theme-tokens.json` (see `rollup.config.js`), reachable as
 * `@pendo/guide-components/theme-tokens`, for consumers to assert their own spellings against.
 * `test/theme-tokens.test.js` holds this file and `defaults.css` together, so the artifact cannot
 * describe a contract the stylesheet does not implement.
 *
 * Each entry says where the sheet resolves the token:
 *
 * - `property: null` — the token is *defined* in `selector`'s body (`--name: default`). These are
 *   the guide-wide tokens; components read them without a fallback of their own.
 * - otherwise — the token is *read* inside `selector`'s `property` declaration, with `default` as
 *   its `var()` fallback. `default` is what the sheet hard-coded before the token existed, so an
 *   unset theme renders unchanged.
 *
 * `--brand-*` is deliberately absent. Those are host inputs that the defaults below consult; they
 * are not properties the component itself declares or reads directly.
 */
export const themeTokens = [
    // ---- Guide-wide tokens -------------------------------------------------
    { name: '--pendo-primary', default: 'var(--brand-primary, #E84855)', selector: 'pendo-guide, .pendo-guide', property: null },
    { name: '--pendo-primary-hover', default: 'var(--brand-primary-hover, #d43d4a)', selector: 'pendo-guide, .pendo-guide', property: null },
    { name: '--pendo-font', default: "var(--brand-font, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif)", selector: 'pendo-guide, .pendo-guide', property: null },
    { name: '--pendo-radius', default: 'var(--brand-radius, 8px)', selector: 'pendo-guide, .pendo-guide', property: null },
    { name: '--pendo-bg', default: 'var(--brand-surface, #ffffff)', selector: 'pendo-guide, .pendo-guide', property: null },
    { name: '--pendo-text', default: 'var(--brand-text, #1a1a1a)', selector: 'pendo-guide, .pendo-guide', property: null },
    { name: '--pendo-text-muted', default: 'var(--brand-text-muted, #666666)', selector: 'pendo-guide, .pendo-guide', property: null },
    { name: '--pendo-border', default: 'var(--brand-border, #e0e0e0)', selector: 'pendo-guide, .pendo-guide', property: null },
    { name: '--pendo-focus', default: 'var(--brand-focus, #005fcc)', selector: 'pendo-guide, .pendo-guide', property: null },
    { name: '--pendo-shadow', default: '0 4px 24px rgba(0, 0, 0, 0.15)', selector: 'pendo-guide, .pendo-guide', property: null },
    { name: '--pendo-spacing', default: '24px', selector: 'pendo-guide, .pendo-guide', property: null },
    { name: '--pendo-spacing-sm', default: '12px', selector: 'pendo-guide, .pendo-guide', property: null },
    { name: '--pendo-spacing-xs', default: '8px', selector: 'pendo-guide, .pendo-guide', property: null },
    { name: '--pendo-progress-dot-inactive', default: 'var(--pendo-text-muted, var(--pendo-border))', selector: 'pendo-guide, .pendo-guide', property: null },
    { name: '--pendo-close-button-size', default: '28px', selector: 'pendo-guide, .pendo-guide', property: null },
    { name: '--pendo-close-button-icon-size', default: 'calc(var(--pendo-close-button-size) * 0.57)', selector: 'pendo-guide, .pendo-guide', property: null },
    // Defined on the tooltip variant rather than the root: it is the tooltip's own geometry, and
    // `.pendo-guide--tooltip::before` reads it relative to that card.
    { name: '--pendo-caret-size', default: '8px', selector: '.pendo-guide--tooltip', property: null },
    // Read by the embedded variant rather than defined on the root, because it exists to *remove*
    // the card's shadow: an embed is page content and defaults to flat. A theme can put one back
    // without disturbing `--pendo-shadow`, which every floating layout still reads.
    { name: '--pendo-embedded-shadow', default: 'none', selector: '.pendo-guide--embedded', property: 'box-shadow' },
    // Only the embedded variant can take one: every other layout is positioned by the renderer, so
    // a margin would fight it. Flush by default — the host may already space its own children.
    { name: '--pendo-embedded-margin', default: '0', selector: '.pendo-guide--embedded', property: 'margin' },

    // ---- Buttons -----------------------------------------------------------
    // The inner `.pendo-button` declares these properties for itself, so a theme rule on the
    // authored `pendo-button` host can only offer an inherited value and never wins. Setting the
    // token is the supported route; see the section comment in `defaults.css`.
    { name: '--pendo-button-padding-y', default: 'var(--pendo-spacing-sm)', selector: '.pendo-button', property: 'padding' },
    { name: '--pendo-button-padding-x', default: 'var(--pendo-spacing)', selector: '.pendo-button', property: 'padding' },
    { name: '--pendo-button-radius', default: 'var(--pendo-radius)', selector: '.pendo-button', property: 'border-radius' },
    { name: '--pendo-button-shadow', default: 'none', selector: '.pendo-button', property: 'box-shadow' },
    { name: '--pendo-button-font-size', default: '0.9375rem', selector: '.pendo-button', property: 'font-size' },
    { name: '--pendo-button-font-weight', default: '500', selector: '.pendo-button', property: 'font-weight' },

    { name: '--pendo-button-bg', default: 'var(--pendo-primary)', selector: '.pendo-button--primary', property: 'background' },
    { name: '--pendo-button-border', default: 'none', selector: '.pendo-button--primary', property: 'border' },
    { name: '--pendo-primary-text', default: '#ffffff', selector: '.pendo-button--primary', property: 'color' },

    { name: '--pendo-button-secondary-bg', default: 'transparent', selector: '.pendo-button--secondary', property: 'background' },
    { name: '--pendo-button-secondary-border', default: 'var(--pendo-border)', selector: '.pendo-button--secondary', property: 'border' },
    { name: '--pendo-button-secondary-text', default: 'var(--pendo-text)', selector: '.pendo-button--secondary', property: 'color' },

    // ---- Content rhythm ----------------------------------------------------
    // The content region holds its layout with `!important`, so these are the supported way to space
    // it: a theme's own `gap` on the region has no effect.
    { name: '--pendo-content-gap', default: 'var(--pendo-spacing-xs)', selector: 'pendo-guide-content', property: 'gap' },
    { name: '--pendo-divider-spacing', default: 'var(--pendo-spacing-xs)', selector: '.pendo-guide.pendo-guide :is(pendo-guide-content, pendo-column, pendo-accordion-item) > .pendo-guide__divider', property: 'margin-block' },

    // ---- Action rows -------------------------------------------------------
    // `.pendo-action-row` is the real control inside the `pendo-action-row` host, so a theme rule on
    // the authored tag cannot win; setting the token is the supported route.
    { name: '--pendo-action-row-padding-y', default: 'var(--pendo-spacing-xs)', selector: '.pendo-action-row', property: 'padding' },
    { name: '--pendo-action-row-padding-x', default: 'var(--pendo-spacing-sm)', selector: '.pendo-action-row', property: 'padding' },
    { name: '--pendo-action-row-radius', default: 'var(--pendo-radius)', selector: '.pendo-action-row', property: 'border-radius' },
    { name: '--pendo-action-row-text', default: 'var(--pendo-text)', selector: '.pendo-action-row', property: 'color' },
    { name: '--pendo-action-row-hover-bg', default: 'rgba(0, 0, 0, 0.05)', selector: '.pendo-action-row:hover', property: 'background' },
    { name: '--pendo-action-row-description-text', default: 'var(--pendo-text-muted)', selector: '.pendo-action-row__description', property: 'color' },
    { name: '--pendo-action-row-divider', default: 'var(--pendo-border)', selector: 'pendo-action-row + pendo-action-row::before', property: 'border-top' },

    // ---- Columns and cards -------------------------------------------------
    // The gap and the minimum width are also read by every column's `flex-basis`, which uses them to
    // decide when the columns stack; one value per token keeps that decision and the drawn gap equal.
    // Inside that `calc()` both need a unit: `0px`, never a bare `0`, which invalidates the basis.
    { name: '--pendo-columns-gap', default: 'var(--pendo-spacing-sm)', selector: 'pendo-columns', property: 'gap' },
    { name: '--pendo-column-min-width', default: '120px', selector: 'pendo-columns > pendo-column', property: 'flex-basis' },
    { name: '--pendo-column-card-padding', default: 'var(--pendo-spacing-sm)', selector: 'pendo-column[variant="card"]', property: 'padding' },
    { name: '--pendo-column-card-bg', default: 'var(--pendo-bg)', selector: 'pendo-column[variant="card"]', property: 'background' },
    { name: '--pendo-column-card-border', default: '1px solid var(--pendo-border)', selector: 'pendo-column[variant="card"]', property: 'border' },
    { name: '--pendo-column-card-radius', default: 'var(--pendo-radius)', selector: 'pendo-column[variant="card"]', property: 'border-radius' },
    { name: '--pendo-column-card-shadow', default: 'none', selector: 'pendo-column[variant="card"]', property: 'box-shadow' },

    // ---- Tables ------------------------------------------------------------
    // The border is the line between two rows, drawn under each cell; the last row draws none.
    { name: '--pendo-table-font-size', default: '0.875rem', selector: 'pendo-table', property: 'font-size' },
    { name: '--pendo-table-cell-padding', default: 'var(--pendo-spacing-xs) var(--pendo-spacing-sm)', selector: 'pendo-table-cell', property: 'padding' },
    { name: '--pendo-table-border', default: '1px solid var(--pendo-border)', selector: 'pendo-table-cell', property: 'border-bottom' },
    { name: '--pendo-table-header-bg', default: 'rgba(0, 0, 0, 0.04)', selector: 'pendo-table-row[header] > pendo-table-cell', property: 'background' },
    { name: '--pendo-table-header-text', default: 'var(--pendo-text)', selector: 'pendo-table-row[header] > pendo-table-cell', property: 'color' },
    { name: '--pendo-table-header-font-weight', default: '600', selector: 'pendo-table-row[header] > pendo-table-cell', property: 'font-weight' },

    // ---- Accordions --------------------------------------------------------
    // The label row and the body's box are an item's shadow parts, so a theme rule on the authored
    // tag cannot reach them; setting the token is the supported route. The border is the line
    // between two items; the first shown item draws none.
    { name: '--pendo-accordion-border', default: '1px solid var(--pendo-border)', selector: 'pendo-accordion-item:not([hidden]) ~ pendo-accordion-item', property: 'border-top' },
    { name: '--pendo-accordion-label-padding', default: 'var(--pendo-spacing-sm) var(--pendo-spacing-xs)', selector: 'pendo-accordion-item::part(label)', property: 'padding' },
    { name: '--pendo-accordion-label-text', default: 'var(--pendo-text)', selector: 'pendo-accordion-item::part(label)', property: 'color' },
    { name: '--pendo-accordion-label-font-size', default: '0.9375rem', selector: 'pendo-accordion-item::part(label)', property: 'font-size' },
    { name: '--pendo-accordion-label-font-weight', default: '600', selector: 'pendo-accordion-item::part(label)', property: 'font-weight' },
    { name: '--pendo-accordion-body-padding', default: '0 var(--pendo-spacing-xs) var(--pendo-spacing-sm)', selector: 'pendo-accordion-item::part(content)', property: 'padding' },

    // ---- Polls -------------------------------------------------------------
    // Each poll rebuilds its question from the `question` attribute, so a style on the authored tag
    // never reaches it; these are the supported route, for every poll.
    { name: '--pendo-poll-question-font-size', default: '0.9375rem', selector: '.pendo-poll__question', property: 'font-size' },
    { name: '--pendo-poll-question-font-weight', default: '500', selector: '.pendo-poll__question', property: 'font-weight' },
    { name: '--pendo-poll-question-color', default: 'var(--pendo-text)', selector: '.pendo-poll__question', property: 'color' },

    // ---- Number scale ------------------------------------------------------
    // The width is the scale's, not the card's: `100%` spreads the buttons across the guide, and the
    // end labels follow, since the buttons grow to fill it.
    { name: '--pendo-number-scale-width', default: 'auto', selector: '.pendo-number-scale__wrapper', property: 'width' },
    { name: '--pendo-number-scale-gap', default: '4px', selector: '.pendo-number-scale__scale', property: 'gap' },

    // ---- NPS ---------------------------------------------------------------
    { name: '--pendo-nps-score-bg', default: 'var(--pendo-bg)', selector: '.pendo-nps__score', property: 'background' },
    { name: '--pendo-nps-score-border', default: '1px solid var(--pendo-border)', selector: '.pendo-nps__score', property: 'border' },
    { name: '--pendo-nps-score-radius', default: '4px', selector: '.pendo-nps__score', property: 'border-radius' },
    // The selected fill also colours the selected border, so a themed score never wears a
    // primary-coloured outline around a differently coloured fill.
    { name: '--pendo-nps-selected-bg', default: 'var(--pendo-primary)', selector: '.pendo-nps__score--selected', property: 'background' },
    { name: '--pendo-nps-selected-text', default: '#ffffff', selector: '.pendo-nps__score--selected', property: 'color' },

    // ---- Links -------------------------------------------------------------
    { name: '--pendo-link-color', default: 'var(--pendo-primary)', selector: '.pendo-link', property: 'color' }
];
