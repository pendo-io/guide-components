import { themeTokens } from '../src/styles/theme-tokens.js';
import { styleContractNotes, styleContractExtras } from '../src/styles/style-contract-notes.js';

/**
 * Builds `dist/style-contract.json` from the stylesheet and the rendered elements, in a DOM where
 * the components are registered. See "What a style on a tag reaches" in the README.
 *
 * A property on an authored tag is blocked when either:
 *
 * - a rule matching the tag itself declares it `!important`, so the inline style loses; or
 * - it is inherited, and an element the runtime builds inside the tag declares its own value.
 *
 * The routes are the `--pendo-*` tokens those rules read first. `style-contract-notes.js` adds
 * what the stylesheet cannot say: instructions, and the few cases neither test detects.
 */

const INHERITED = [
    'color',
    'font-family',
    'font-size',
    'font-style',
    'font-weight',
    'letter-spacing',
    'line-height',
    'text-align',
    // Not inherited, but an inner element's own decoration cannot be removed from the host.
    'text-decoration',
    'text-transform',
    'white-space',
    'word-spacing'
];

/** What the browser's own stylesheet sets on a text control, so it inherits none of these from the tag. */
const CONTROL_DEFAULTS = [
    'color',
    'font-family',
    'font-size',
    'font-style',
    'font-weight',
    'letter-spacing',
    'line-height',
    'text-align',
    'text-transform',
    'word-spacing'
];

const TEXT_CONTROL = 'button, select, textarea, input:not([type="radio"], [type="checkbox"], [type="hidden"])';

const KEYWORDS = ['inherit', 'unset', 'revert'];

const PAINT = ['padding', 'background', 'border'];

const PRIMARY_BUTTON = 'pendo-button:not([variant]), pendo-button[variant=""], pendo-button[variant="primary"]';

/**
 * Markup that renders each authored tag. An element whose rules depend on an attribute or a layout
 * class gets one sample per case, each with the selector that case's entries apply under.
 */
export const samples = {
    'pendo-guide': [
        { html: '<pendo-guide></pendo-guide>', when: 'pendo-guide:not(.pendo-guide--tooltip, .pendo-guide--banner)' },
        { html: '<pendo-guide class="pendo-guide--tooltip"></pendo-guide>', when: 'pendo-guide.pendo-guide--tooltip' },
        { html: '<pendo-guide class="pendo-guide--banner"></pendo-guide>', when: 'pendo-guide.pendo-guide--banner' }
    ],
    'pendo-guide-content': [{ html: '<pendo-guide-content><pendo-text>A</pendo-text></pendo-guide-content>' }],
    'pendo-guide-footer': [{ html: '<pendo-guide-footer><pendo-button>Go</pendo-button></pendo-guide-footer>' }],
    'pendo-title': [{ html: '<pendo-title>A</pendo-title>' }],
    'pendo-text': [{ html: '<pendo-text>A</pendo-text>' }],
    'pendo-button': [
        { html: '<pendo-button>Go</pendo-button>', when: PRIMARY_BUTTON },
        { html: '<pendo-button variant="secondary">Go</pendo-button>', when: 'pendo-button[variant="secondary"]' },
        {
            html: '<pendo-button variant="link">Go</pendo-button>',
            when: 'pendo-button[variant]:not([variant=""], [variant="primary"], [variant="secondary"])'
        }
    ],
    'pendo-action-row': [{ html: '<pendo-action-row description="More">Label</pendo-action-row>' }],
    'pendo-close-button': [{ html: '<pendo-close-button></pendo-close-button>' }],
    'pendo-image': [{ html: '<pendo-image src="a.png" alt=""></pendo-image>' }],
    'pendo-divider': [{ html: '<pendo-divider></pendo-divider>' }],
    'pendo-video': [{ html: '<pendo-video src="a.mp4"></pendo-video>' }],
    'pendo-link': [{ html: '<pendo-link href="#">Go</pendo-link>' }],
    'pendo-list': [{ html: '<pendo-list type="check"><pendo-list-item>A</pendo-list-item></pendo-list>' }],
    'pendo-list-item': [{ html: '<pendo-list><pendo-list-item>A</pendo-list-item></pendo-list>' }],
    'pendo-columns': [{ html: '<pendo-columns><pendo-column><pendo-text>A</pendo-text></pendo-column></pendo-columns>' }],
    'pendo-column': [{ html: '<pendo-columns><pendo-column><pendo-text>A</pendo-text></pendo-column></pendo-columns>' }],
    'pendo-table': [{ html: '<pendo-table><pendo-table-row><pendo-table-cell>A</pendo-table-cell></pendo-table-row></pendo-table>' }],
    'pendo-table-row': [
        {
            html: '<pendo-table><pendo-table-row><pendo-table-cell>A</pendo-table-cell></pendo-table-row></pendo-table>',
            when: 'pendo-table-row:not([header])'
        },
        {
            html: '<pendo-table><pendo-table-row header><pendo-table-cell>A</pendo-table-cell></pendo-table-row></pendo-table>',
            when: 'pendo-table-row[header]'
        }
    ],
    'pendo-table-cell': [{ html: '<pendo-table><pendo-table-row><pendo-table-cell>A</pendo-table-cell></pendo-table-row></pendo-table>' }],
    'pendo-accordion': [
        { html: '<pendo-accordion><pendo-accordion-item label="A"><pendo-text>B</pendo-text></pendo-accordion-item></pendo-accordion>' }
    ],
    'pendo-accordion-item': [
        { html: '<pendo-accordion><pendo-accordion-item label="A"><pendo-text>B</pendo-text></pendo-accordion-item></pendo-accordion>' }
    ],
    'pendo-input': [{ html: '<pendo-input label="Name"></pendo-input>' }],
    'pendo-star-rating': [{ html: '<pendo-star-rating question="Q"></pendo-star-rating>' }],
    'pendo-nps': [{ html: '<pendo-nps question="Q" low-label="Low" high-label="High"></pendo-nps>' }],
    'pendo-number-scale': [
        { html: '<pendo-number-scale question="Q" min="1" max="5" low-label="Low" high-label="High"></pendo-number-scale>' }
    ],
    'pendo-open-text': [{ html: '<pendo-open-text question="Q" maxlength="100"></pendo-open-text>' }],
    'pendo-emoji-scale': [{ html: '<pendo-emoji-scale question="Q"></pendo-emoji-scale>' }]
};

/** Every style rule outside `@media` and `@supports not`, with its declarations. */
export function parseRules(css) {
    const text = css.replace(/\/\*[\s\S]*?\*\//g, '');
    const rules = [];
    const atRules = [];
    let start = 0;
    for (let i = 0; i < text.length; i++) {
        if (text[i] === '}') {
            atRules.pop();
            start = i + 1;
        } else if (text[i] === '{') {
            const head = text.slice(start, i).trim().replace(/\s+/g, ' ');
            if (head.startsWith('@')) {
                atRules.push(head);
                start = i + 1;
                continue;
            }
            const end = text.indexOf('}', i);
            const skipped = atRules.some((at) => at.startsWith('@media') || at.startsWith('@supports not'));
            if (!skipped) rules.push({ selector: head, declarations: parseDeclarations(text.slice(i + 1, end)) });
            i = end;
            start = end + 1;
        }
    }
    return rules;
}

function splitTopLevel(text, separator) {
    const parts = [];
    let depth = 0;
    let from = 0;
    for (let i = 0; i < text.length; i++) {
        if (text[i] === '(') depth++;
        else if (text[i] === ')') depth--;
        else if (text[i] === separator && depth === 0) {
            parts.push(text.slice(from, i));
            from = i + 1;
        }
    }
    parts.push(text.slice(from));
    return parts.map((p) => p.trim()).filter(Boolean);
}

function parseDeclarations(body) {
    return splitTopLevel(body, ';').map((declaration) => {
        const colon = declaration.indexOf(':');
        const value = declaration.slice(colon + 1).trim().replace(/\s+/g, ' ');
        return {
            property: declaration.slice(0, colon).trim(),
            value: value.replace(/\s*!important$/, ''),
            important: value.endsWith('!important')
        };
    });
}

/** A property's shorthand family, so a reset of `border` blocks `border-color` too. */
export function family(property) {
    if (property === 'border-radius') return property;
    return ['padding', 'margin', 'background', 'border'].find((p) => property.startsWith(p)) ?? property;
}

/** The custom properties a value reads first, not the ones only its `var()` fallbacks name. */
export function primaryVars(value) {
    const names = [];
    const stack = [];
    for (let i = 0; i < value.length; i++) {
        if (value[i] === '(') {
            const isVar = value.slice(i - 3, i) === 'var';
            if (isVar && !stack.includes(true)) names.push(value.slice(i + 1).match(/^--[a-z0-9-]+/)[0]);
            stack.push(isVar);
        } else if (value[i] === ')') {
            stack.pop();
        }
    }
    return names;
}

const tokenNames = new Set(themeTokens.map((t) => t.name));

function tokensOf(declarations) {
    const tokens = [...new Set(declarations.flatMap((d) => primaryVars(d.value)))].filter((n) => tokenNames.has(n));
    return tokens.length ? tokens : undefined;
}

function safeMatches(el, selector) {
    try {
        return el.matches(selector);
    } catch {
        return false;
    }
}

/**
 * The visible elements the runtime built inside `host`: not authored children, nor anything inside
 * them, nor text kept for screen readers.
 */
function builtInside(host) {
    const built = [];
    const walk = (node) => {
        for (const child of node.children) {
            if (child.tagName.startsWith('PENDO-') || child.classList.contains('pendo-sr-only')) continue;
            built.push(child);
            walk(child);
        }
    };
    walk(host);
    return built;
}

/** The text controls built inside `host`, each with the selector its own rules can reach it by. */
function controlsInside(host, built) {
    const light = built.filter((el) => el.matches(TEXT_CONTROL)).map((el) => ({ el, selector: `.${el.classList[0]}` }));
    const shadow = [...(host.shadowRoot?.querySelectorAll(TEXT_CONTROL) ?? [])]
        .filter((el) => el.getAttribute('part'))
        .map((el) => ({ el, part: el.getAttribute('part'), selector: `${host.localName}::part(${el.getAttribute('part')})` }));
    return [...light, ...shadow];
}

/** Whether `part` (one selector of a list) matches an element built inside `host`, or one of its shadow parts. */
function matchesInside(host, built, part) {
    const at = part.indexOf('::part(');
    if (at !== -1) {
        const close = part.indexOf(')', at);
        if (close !== part.length - 1) return false;
        const name = part.slice(at + 7, close);
        return safeMatches(host, part.slice(0, at)) && Boolean(host.shadowRoot?.querySelector(`[part~="${name}"]`));
    }
    if (part.includes('::')) return false;
    return built.some((el) => safeMatches(el, part));
}

function blockedOn(host, rules) {
    const built = builtInside(host);
    const hostRules = [];
    const insideRules = [];
    for (const rule of rules) {
        const parts = splitTopLevel(rule.selector, ',');
        if (parts.some((p) => !p.includes('::') && safeMatches(host, p))) hostRules.push(rule);
        if (parts.some((p) => matchesInside(host, built, p))) insideRules.push(rule);
    }

    // An element that is the host's only child covers it, so it paints what the host's reset removed.
    const cover = host.children.length === 1 && built.includes(host.children[0]) ? host.children[0] : null;
    const coverRules = cover
        ? insideRules.filter((r) => splitTopLevel(r.selector, ',').some((p) => !p.includes('::') && safeMatches(cover, p)))
        : [];

    const blocked = new Map();
    const add = (property, rule, declarations) => {
        const entry = blocked.get(property) ?? { property, by: [] };
        if (!entry.by.some((b) => b.selector === rule.selector)) {
            entry.by.push({ selector: rule.selector, tokens: tokensOf(declarations) });
        }
        blocked.set(property, entry);
    };

    for (const rule of hostRules) {
        for (const d of rule.declarations) {
            if (!d.important || d.property.startsWith('--') || d.property === 'all') continue;
            add(d.property, rule, [d]);
            if (!cover || !PAINT.includes(family(d.property))) continue;
            for (const inner of insideRules.filter((r) => coverRules.includes(r))) {
                const painted = inner.declarations.filter((x) => family(x.property) === family(d.property));
                if (painted.length) add(d.property, inner, painted);
            }
        }
    }
    // The covering element's corners are what show once the host's own paint is reset.
    if (cover && [...blocked.keys()].some((p) => ['background', 'border'].includes(family(p)))) {
        for (const inner of coverRules) {
            const corners = inner.declarations.filter((d) => d.property === 'border-radius');
            if (corners.length) add('border-radius', inner, corners);
        }
    }

    const setsOwn = (d) => INHERITED.includes(d.property) && !KEYWORDS.includes(d.value);
    for (const rule of insideRules) {
        for (const d of rule.declarations) {
            if (setsOwn(d) && !blocked.has(d.property)) add(d.property, rule, [d]);
        }
    }
    for (const rule of insideRules) {
        for (const d of rule.declarations) {
            if (setsOwn(d) && blocked.has(d.property)) add(d.property, rule, [d]);
        }
    }

    for (const control of controlsInside(host, built)) {
        const own = insideRules
            .filter((r) =>
                splitTopLevel(r.selector, ',').some((p) =>
                    control.part ? p === control.selector : !p.includes('::') && safeMatches(control.el, p)
                )
            )
            .flatMap((r) => r.declarations);
        if (own.some((d) => d.property === 'all')) continue;
        for (const property of CONTROL_DEFAULTS) {
            if (own.some((d) => d.property === property)) continue;
            const entry = blocked.get(property) ?? { property, by: [] };
            entry.by.push({ selector: control.selector });
            blocked.set(property, entry);
        }
    }
    return [...blocked.values()];
}

function render(html) {
    document.body.innerHTML = html.startsWith('<pendo-guide') ? html : `<pendo-guide>${html}</pendo-guide>`;
}

function noteFor(element, entry) {
    return styleContractNotes.find(
        (n) => n.element === element && n.property === entry.property && (!n.by || entry.by.some((b) => b.selector === n.by))
    );
}

/**
 * The contract, and the notes no generated entry used (a test fails on those, since a note that
 * matches nothing describes a rule that has changed).
 */
export function generateStyleContract(css) {
    const rules = parseRules(css);
    const usedNotes = new Set();
    const elements = Object.entries(samples).map(([element, cases]) => {
        const merged = new Map();
        let discardsStyle = false;
        for (const sample of cases) {
            render(sample.html);
            const host = document.querySelector(element);
            if (!host) {
                discardsStyle = true;
                continue;
            }
            for (const entry of blockedOn(host, rules)) {
                const key = JSON.stringify(entry);
                const seen = merged.get(key) ?? { entry, whens: [] };
                seen.whens.push(sample.when);
                merged.set(key, seen);
            }
        }
        document.body.innerHTML = '';

        const blocked = [...merged.values()].map(({ entry, whens }) => {
            const when = whens.length < cases.length ? whens.join(', ') : undefined;
            const note = noteFor(element, entry);
            if (note) usedNotes.add(note);
            return {
                property: entry.property,
                ...(when && { when }),
                by: entry.by.map((b) => (b.tokens ? b : { selector: b.selector })),
                ...(note?.setOn && { setOn: note.setOn }),
                ...(note?.instead && { instead: note.instead })
            };
        });
        const extras = styleContractExtras.filter((e) => e.element === element).map(({ element: _, ...entry }) => entry);
        return { element, ...(discardsStyle && { discardsStyle }), blocked: [...blocked, ...extras] };
    });
    return { elements, unusedNotes: styleContractNotes.filter((n) => !usedNotes.has(n)) };
}
