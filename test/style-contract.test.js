/**
 * @vitest-environment jsdom
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { registerGuideComponents } from '../src/register.js';
import { themeTokens } from '../src/styles/theme-tokens.js';
import { styleContractExtras } from '../src/styles/style-contract-notes.js';
import { family, generateStyleContract, parseRules, primaryVars, samples } from '../scripts/style-contract.js';
import { defaults } from './css-source.js';

registerGuideComponents();

const here = dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(readFileSync(resolve(here, '../package.json'), 'utf8'));
const registered = [...readFileSync(resolve(here, '../src/register.js'), 'utf8').matchAll(/\['(pendo-[a-z-]+)',/g)].map(
    (m) => m[1]
);
const rules = parseRules(defaults);
const { elements, unusedNotes } = generateStyleContract(defaults);

const entriesOf = (element) => elements.find((e) => e.element === element).blocked;
const entry = (element, property, when) =>
    entriesOf(element).find((e) => e.property === property && (when === undefined || e.when === when));
const declarationsOf = (selector, property) =>
    rules
        .filter((r) => r.selector === selector)
        .flatMap((r) => r.declarations)
        .filter((d) => family(d.property) === family(property));

describe('generated style contract', () => {
    it('renders every registered element', () => {
        expect(registered.filter((tag) => !(tag in samples))).toEqual([]);
        expect(elements.map((e) => e.element)).toEqual(Object.keys(samples));
    });

    it('has no note that matches nothing', () => {
        expect(unusedNotes).toEqual([]);
    });

    it('finds a property a rule on the tag resets with !important', () => {
        expect(entry('pendo-action-row', 'background').by).toEqual([{ selector: 'pendo-action-row' }]);
        expect(entry('pendo-columns', 'gap').by).toEqual([{ selector: 'pendo-columns', tokens: ['--pendo-columns-gap'] }]);
    });

    it('routes a reset property to the token of the inner element that covers the host', () => {
        expect(entry('pendo-button', 'padding').by[1]).toEqual({
            selector: '.pendo-button',
            tokens: ['--pendo-button-padding-y', '--pendo-button-padding-x']
        });
        expect(entry('pendo-open-text', 'padding').by).toEqual([{ selector: 'pendo-open-text' }]);
    });

    it('finds an inherited property an inner element sets for itself', () => {
        expect(entry('pendo-number-scale', 'font-size').by).toEqual([
            { selector: '.pendo-poll__question', tokens: ['--pendo-poll-question-font-size'] },
            { selector: '.pendo-number-scale__value' },
            { selector: '.pendo-number-scale__label' }
        ]);
        expect(entry('pendo-accordion-item', 'font-weight').by).toEqual([
            { selector: 'pendo-accordion-item::part(label)', tokens: ['--pendo-accordion-label-font-weight'] }
        ]);
    });

    it("takes the covering element's corners once the host's paint is reset", () => {
        expect(entry('pendo-action-row', 'border-radius').by).toEqual([
            { selector: '.pendo-action-row', tokens: ['--pendo-action-row-radius'] }
        ]);
        expect(entriesOf('pendo-button').find((e) => e.property === 'border-radius').when).not.toContain('variant]:not(');
    });

    it('does not count an inner element that takes the value back from the tag', () => {
        expect(entry('pendo-accordion-item', 'font-family')).toBeUndefined();
    });

    it("finds what a text control takes from the browser's own stylesheet instead of the tag", () => {
        expect(entry('pendo-accordion-item', 'letter-spacing').by).toEqual([{ selector: 'pendo-accordion-item::part(label)' }]);
        expect(entry('pendo-input', 'text-transform').by).toEqual([{ selector: '.pendo-input__field' }]);
        expect(entry('pendo-button', 'letter-spacing')).toBeUndefined();
    });

    it('renders each element at rest, so a state rule names no token', () => {
        const tokens = entry('pendo-list', 'color').by.flatMap((b) => b.tokens ?? []);
        expect(tokens).not.toContain('--pendo-primary');
    });

    it("scopes an entry to the variants it holds for, and leaves a link button's fill alone", () => {
        expect(entry('pendo-button', 'color', 'pendo-button[variant="secondary"]').by).toEqual([
            { selector: '.pendo-button--secondary', tokens: ['--pendo-button-secondary-text'] }
        ]);
        expect(entriesOf('pendo-button').filter((e) => e.property === 'background').map((e) => e.when)).not.toContain(
            undefined
        );
    });

    it('leaves an element whose own class carries its styles with nothing blocked', () => {
        expect(entriesOf('pendo-title')).toEqual([]);
        expect(entriesOf('pendo-text')).toEqual([]);
    });

    it('marks an element the runtime rebuilds without its attributes', () => {
        expect(elements.find((e) => e.element === 'pendo-list-item').discardsStyle).toBe(true);
    });

    it('ignores rules that apply only under a media query', () => {
        expect(elements.flatMap((e) => e.blocked).map((e) => e.property)).not.toContain('transition');
    });

    it('names only tokens the manifest publishes', () => {
        const names = new Set(themeTokens.map((t) => t.name));
        const used = elements.flatMap((e) => e.blocked).flatMap((e) => e.by.flatMap((b) => b.tokens ?? []));
        expect(used.filter((t) => !names.has(t))).toEqual([]);
    });

    it('ships the contract as a resolvable subpath', () => {
        expect(pkg.exports['./style-contract']).toBe('./dist/style-contract.json');
    });
});

/** The extras are written by hand, so each is held to the stylesheet and the rendered element. */
describe.each(styleContractExtras)('style contract extra: $element $property', (extra) => {
    it('is declared by each rule it names, which reads its tokens first', () => {
        for (const { selector, tokens = [] } of extra.by) {
            const declarations = declarationsOf(selector, extra.property);
            expect(declarations, `\`${selector}\` declares no ${extra.property}`).not.toHaveLength(0);
            for (const token of tokens) {
                expect(declarations.some((d) => primaryVars(d.value).includes(token)), `${selector} reads ${token}`).toBe(true);
            }
        }
    });

    it('names rules that match an element the runtime builds inside the tag', () => {
        const sample = samples[extra.element].find(({ html }) => {
            document.body.innerHTML = `<pendo-guide>${html}</pendo-guide>`;
            return !extra.when || document.querySelector(extra.element).matches(extra.when);
        });
        expect(sample, `no sample of ${extra.element} matching ${extra.when}`).toBeDefined();
        const host = document.querySelector(extra.element);
        for (const { selector } of extra.by) {
            expect(host.matches(selector), `\`${selector}\` is the tag itself, where an inline style wins`).toBe(false);
            expect(host.querySelector(selector), `nothing inside ${extra.element} matches \`${selector}\``).not.toBeNull();
        }
    });
});
