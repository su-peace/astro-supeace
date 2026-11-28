/**
 * Remark plugins for Shoka text effects
 *
 * - remarkIns: ++text++ → <ins>text</ins>
 * - remarkMark: ==text== → <mark>text</mark> (or <span class="<color>">text</span>
 *   for Obsidian emoji-prefixed marks like ==🔴text==)
 *
 * Note: ~sub~ / ^sup^ is handled by shoka-preprocessor.ts (text-level)
 * because it conflicts with GFM's strikethrough parser.
 */
import type { PhrasingContent, Root } from 'mdast';
import { visit } from 'unist-util-visit';
import { escapeHtml } from './shoka-renderers';

/** Validates a CSS identifier (class name, id) */
const CSS_IDENT = /^[a-zA-Z_-][a-zA-Z0-9_-]*$/;

/** Matches a trailing {.class #id key=value} attribute block */
const TRAILING_ATTRS = /^\{([^}]+)\}/;

/** Maps Obsidian emoji color prefixes inside ==...== to Shoka text color classes */
const OBSIDIAN_MARK_COLOR_MAP: Readonly<Record<string, string>> = {
  '🔴': 'red',
  '🩷': 'pink',
  '🟠': 'orange',
  '🟡': 'yellow',
  '🟢': 'green',
  '🩵': 'aqua',
  '🔵': 'blue',
  '🟣': 'purple',
  '⚪': 'grey',
  '⚫': 'grey',
  '🩶': 'grey',
  '🌈': 'rainbow',
};

/** Parse an Obsidian leading color emoji (with optional variation selector and horizontal space) */
function parseObsidianColorPrefix(text: string): { colorClass: string; rest: string } | null {
  const codePoint = text.codePointAt(0);
  if (codePoint === undefined) return null;

  const emoji = String.fromCodePoint(codePoint);
  const colorClass = OBSIDIAN_MARK_COLOR_MAP[emoji];
  if (!colorClass) return null;

  let rest = text.slice(emoji.length);
  if (rest.startsWith('\uFE0F')) {
    rest = rest.slice(1);
  }
  rest = rest.replace(/^[ \t]+/, '');
  return { colorClass, rest };
}

/** Parse attr tokens (.class, #id, key=value) into an HTML attribute string */
function buildAttrString(raw?: string, baseClasses: readonly string[] = []): string {
  const classes = [...baseClasses];
  let id = '';
  const attrs: string[] = [];

  if (raw) {
    for (const token of raw.split(/\s+/)) {
      if (token.startsWith('.')) {
        const cls = token.slice(1);
        if (CSS_IDENT.test(cls) && !classes.includes(cls)) classes.push(cls);
      } else if (token.startsWith('#')) {
        const idVal = token.slice(1);
        if (CSS_IDENT.test(idVal)) id = idVal;
      } else if (token.includes('=')) {
        const [key, ...rest] = token.split('=');
        if (CSS_IDENT.test(key) && !key.toLowerCase().startsWith('on')) {
          attrs.push(`${key}="${escapeHtml(rest.join('='))}"`);
        }
      }
    }
  }

  const parts: string[] = [];
  if (id) parts.push(`id="${id}"`);
  if (classes.length > 0) parts.push(`class="${classes.join(' ')}"`);
  parts.push(...attrs);
  return parts.length > 0 ? ` ${parts.join(' ')}` : '';
}

/** Check that text[pos..pos+1] is an exact '==' pair (not part of '===' or longer) */
function isExactDoubleEquals(text: string, pos: number): boolean {
  return (
    text[pos] === '=' &&
    text[pos + 1] === '=' &&
    (pos === 0 || text[pos - 1] !== '=') &&
    (pos + 2 >= text.length || text[pos + 2] !== '=')
  );
}

/** Generic inline syntax replacer for remark AST */
function createInlinePlugin(pattern: RegExp, tagName: string) {
  return () => (tree: Root) => {
    visit(tree, 'text', (node, index, parent) => {
      if (index === undefined || !parent) return;
      if (!('children' in parent)) return;

      const text = node.value;
      pattern.lastIndex = 0;
      const parts: PhrasingContent[] = [];
      let lastIndex = 0;

      for (let match = pattern.exec(text); match !== null; match = pattern.exec(text)) {
        // Text before match
        if (match.index > lastIndex) {
          parts.push({ type: 'text', value: text.slice(lastIndex, match.index) });
        }

        // Check for trailing {attrs} immediately after the match
        let attrStr = '';
        const afterMatch = text.slice(match.index + match[0].length);
        const attrMatch = TRAILING_ATTRS.exec(afterMatch);
        if (attrMatch) {
          attrStr = buildAttrString(attrMatch[1]);
          // Advance past the consumed {attrs}
          pattern.lastIndex += attrMatch[0].length;
        }

        parts.push({
          type: 'html',
          value: `<${tagName}${attrStr}>${escapeHtml(match[1])}</${tagName}>`,
        });

        lastIndex = pattern.lastIndex;
      }

      if (parts.length === 0) return;

      // Remaining text
      if (lastIndex < text.length) {
        parts.push({ type: 'text', value: text.slice(lastIndex) });
      }

      // Replace original node
      parent.children.splice(index, 1, ...parts);
    });
  };
}

/**
 * ++text++ → <ins>text</ins>
 * Non-greedy match, no nesting. Requires non-space after opening ++
 */
export const remarkIns = createInlinePlugin(/\+\+([^\s+](?:[^+]*[^\s+])?)\+\+/g, 'ins');

/**
 * ==text== → <mark>text</mark>
 * ==🔴text== → <span class="red">text</span> (Obsidian colored mark compatibility)
 * Supports both single text nodes and marks spanning inline sibling nodes (bold, math, links, etc.).
 */
export function remarkMark() {
  return (tree: Root) => {
    visit(tree, (node) => {
      if (!('children' in node) || !Array.isArray(node.children)) return;

      const children = node.children as PhrasingContent[];
      const hasDoubleEquals = children.some((child) => child.type === 'text' && child.value.includes('=='));
      if (!hasDoubleEquals) return;

      const result: PhrasingContent[] = [];
      let modified = false;
      let i = 0;
      let offset = 0;

      while (i < children.length) {
        const child = children[i];
        if (child.type !== 'text') {
          result.push(child);
          i++;
          offset = 0;
          continue;
        }

        const text = child.value;
        let openPos = -1;
        for (let p = text.indexOf('==', offset); p !== -1; p = text.indexOf('==', p + 1)) {
          if (!isExactDoubleEquals(text, p)) continue;
          const validOpen =
            (p + 2 < text.length && !/\s/.test(text[p + 2])) || (p + 2 === text.length && i + 1 < children.length);
          if (validOpen) {
            openPos = p;
            break;
          }
        }

        if (openPos === -1) {
          if (offset < text.length) {
            result.push(offset === 0 ? child : { type: 'text', value: text.slice(offset) });
          }
          i++;
          offset = 0;
          continue;
        }

        if (openPos > offset) {
          result.push({ type: 'text', value: text.slice(offset, openPos) });
        }

        let closeNodeIndex = -1;
        let closePos = -1;
        let abortedAt: { nodeIndex: number; pos: number } | null = null;

        for (let j = i; j < children.length; j++) {
          const candidate = children[j];
          if (candidate.type !== 'text') continue;
          const candText = candidate.value;
          const startP = j === i ? openPos + 2 : 0;

          for (let p = candText.indexOf('==', startP); p !== -1; p = candText.indexOf('==', p + 1)) {
            if (!isExactDoubleEquals(candText, p)) continue;
            const validClose =
              j === i ? p > openPos + 2 && !/\s/.test(candText[p - 1]) : p === 0 || !/\s/.test(candText[p - 1]);
            if (validClose) {
              closeNodeIndex = j;
              closePos = p;
              break;
            }
            abortedAt = { nodeIndex: j, pos: p };
            break;
          }
          if (closeNodeIndex !== -1 || abortedAt !== null) break;
        }

        if (abortedAt !== null) {
          result.push({ type: 'text', value: '==' });
          if (abortedAt.nodeIndex === i) {
            if (abortedAt.pos > openPos + 2) {
              result.push({ type: 'text', value: text.slice(openPos + 2, abortedAt.pos) });
            }
            offset = abortedAt.pos;
          } else {
            if (openPos + 2 < text.length) {
              result.push({ type: 'text', value: text.slice(openPos + 2) });
            }
            for (let k = i + 1; k < abortedAt.nodeIndex; k++) {
              result.push(children[k]);
            }
            const targetText = (children[abortedAt.nodeIndex] as { type: 'text'; value: string }).value;
            if (abortedAt.pos > 0) {
              result.push({ type: 'text', value: targetText.slice(0, abortedAt.pos) });
            }
            i = abortedAt.nodeIndex;
            offset = abortedAt.pos;
          }
          continue;
        }

        if (closeNodeIndex === -1) {
          result.push({ type: 'text', value: '==' });
          offset = openPos + 2;
          continue;
        }

        const closeText = (children[closeNodeIndex] as { type: 'text'; value: string }).value;
        let rawAttrs: string | undefined;
        let afterMatchOffset = closePos + 2;
        const afterClose = closeText.slice(afterMatchOffset);
        const attrMatch = TRAILING_ATTRS.exec(afterClose);
        if (attrMatch) {
          rawAttrs = attrMatch[1];
          afterMatchOffset += attrMatch[0].length;
        }

        if (closeNodeIndex === i) {
          const rawContent = text.slice(openPos + 2, closePos);
          const parsed = parseObsidianColorPrefix(rawContent);
          if (parsed && parsed.rest.length > 0) {
            result.push({
              type: 'html',
              value: `<span${buildAttrString(rawAttrs, [parsed.colorClass])}>${escapeHtml(parsed.rest)}</span>`,
            });
          } else {
            result.push({
              type: 'html',
              value: `<mark${buildAttrString(rawAttrs)}>${escapeHtml(rawContent)}</mark>`,
            });
          }
        } else {
          const headText = text.slice(openPos + 2);
          const middleNodes = children.slice(i + 1, closeNodeIndex);
          const tailText = closeText.slice(0, closePos);
          const parsed = parseObsidianColorPrefix(headText);
          const hasRemaining = parsed !== null && (parsed.rest.length > 0 || middleNodes.length > 0 || tailText.length > 0);

          const tagName = hasRemaining ? 'span' : 'mark';
          const attrStr = hasRemaining ? buildAttrString(rawAttrs, [parsed.colorClass]) : buildAttrString(rawAttrs);
          const leadingText = hasRemaining ? parsed.rest : headText;

          result.push({ type: 'html', value: `<${tagName}${attrStr}>` });
          if (leadingText) result.push({ type: 'text', value: leadingText });
          result.push(...middleNodes);
          if (tailText) result.push({ type: 'text', value: tailText });
          result.push({ type: 'html', value: `</${tagName}>` });
        }

        modified = true;
        i = closeNodeIndex;
        offset = afterMatchOffset;
      }

      if (modified) {
        node.children = result as typeof node.children;
      }
    });
  };
}
