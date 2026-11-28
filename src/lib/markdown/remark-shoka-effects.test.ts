import assert from 'node:assert/strict';
import test from 'node:test';
import { createMarkdownProcessor } from '@astrojs/markdown-remark';
import rehypeKatex from 'rehype-katex';
import remarkMath from 'remark-math';
import { rehypeShokaAttrs } from './rehype-shoka-attrs';
import { remarkIns, remarkMark } from './remark-shoka-effects';
import { remarkShokaPreprocess } from './remark-shoka-preprocess';
import { remarkShokaRuby } from './remark-shoka-ruby';
import { remarkShokaSpoiler } from './remark-shoka-spoiler';

async function render(source: string) {
  const processor = await createMarkdownProcessor({
    syntaxHighlight: false,
    smartypants: false,
    remarkPlugins: [
      [remarkShokaPreprocess, { enableContainers: true, enableSuperSub: true, enableMath: true }],
      remarkMath,
      remarkShokaSpoiler,
      remarkShokaRuby,
      remarkIns,
      remarkMark,
    ],
    rehypePlugins: [rehypeShokaAttrs, rehypeKatex],
  });
  return (await processor.render(source)).code;
}

test('maps every Obsidian emoji color prefix to the matching Shoka color span', async () => {
  const cases: Array<[string, string]> = [
    ['🔴', 'red'],
    ['🩷', 'pink'],
    ['🟠', 'orange'],
    ['🟡', 'yellow'],
    ['🟢', 'green'],
    ['🩵', 'aqua'],
    ['🔵', 'blue'],
    ['🟣', 'purple'],
    ['⚪', 'grey'],
    ['⚫', 'grey'],
    ['⚪️', 'grey'],
    ['⚫️', 'grey'],
    ['🩶', 'grey'],
    ['🌈', 'rainbow'],
  ];

  for (const [emoji, colorClass] of cases) {
    const obsidianHtml = await render(`==${emoji}文本块==`);
    const shokaHtml = await render(`[文本块]{.${colorClass}}`);
    assert.equal(obsidianHtml, `<p><span class="${colorClass}">文本块</span></p>`);
    assert.equal(obsidianHtml, shokaHtml);
  }
});

test('strips optional horizontal space after the Obsidian color emoji', async () => {
  assert.equal(await render('==🔴 文本块=='), '<p><span class="red">文本块</span></p>');
  assert.equal(await render('==🔵\t  蓝色文本=='), '<p><span class="blue">蓝色文本</span></p>');
});

test('keeps plain marks, unmapped emojis, and bare color emojis as <mark>', async () => {
  assert.equal(await render('==普通高亮=='), '<p><mark>普通高亮</mark></p>');
  assert.equal(await render('==🔥重点=='), '<p><mark>🔥重点</mark></p>');
  assert.equal(await render('==🔴=='), '<p><mark>🔴</mark></p>');
  assert.equal(await render('==🔴 =='), '<p>==🔴 ==</p>');
});

test('handles multiple marks on one line, inner equals, triple equals, and unclosed openers', async () => {
  const multi = await render('==🔴重点== 和 ==普通高亮== 以及 ==🔵补充==');
  assert.equal(multi, '<p><span class="red">重点</span> 和 <mark>普通高亮</mark> 以及 <span class="blue">补充</span></p>');

  assert.equal(await render('==🔴E = mc^2^=='), '<p><span class="red">E = mc<sup>2</sup></span></p>');
  assert.equal(await render('==🔴a = 1=='), '<p><span class="red">a = 1</span></p>');

  const triple = await render('===不算高亮===');
  assert.doesNotMatch(triple, /<(mark|span)/);
  assert.match(triple, /===不算高亮===/);

  const unclosed = await render('==未闭合 ==🔴已闭合==');
  assert.equal(unclosed, '<p>==未闭合 <span class="red">已闭合</span></p>');
});

test('merges and deduplicates trailing attributes while blocking event handlers', async () => {
  assert.equal(await render('==🔴文本=={.extra #note}'), '<p><span id="note" class="red extra">文本</span></p>');
  assert.equal(await render('==🔴文本=={.red}'), '<p><span class="red">文本</span></p>');
  assert.equal(await render('==🔴文本=={onclick=alert(1) data-tag=ok}'), '<p><span class="red" data-tag="ok">文本</span></p>');
});

test('supports cross-sibling inline formatting inside Obsidian colored and plain marks', async () => {
  assert.equal(await render('==🔴**加粗**=='), '<p><span class="red"><strong>加粗</strong></span></p>');
  assert.equal(await render('==🔴*斜体*=='), '<p><span class="red"><em>斜体</em></span></p>');
  assert.equal(await render('==🔴`code`=='), '<p><span class="red"><code>code</code></span></p>');

  const mathHtml = await render('==🔴公式 $x^2$ 文本==');
  assert.match(mathHtml, /^<p><span class="red">公式 <span class="katex">/);
  assert.match(mathHtml, /文本<\/span><\/p>$/);

  assert.equal(await render('==🔴H~2~O=='), '<p><span class="red">H<sub>2</sub>O</span></p>');
  assert.equal(await render('==🔴++下划线++=='), '<p><span class="red"><ins>下划线</ins></span></p>');
  assert.equal(
    await render('==🔴[链接](https://example.com)=='),
    '<p><span class="red"><a href="https://example.com">链接</a></span></p>',
  );
  assert.equal(await render('==普通 **加粗高亮**=='), '<p><mark>普通 <strong>加粗高亮</strong></mark></p>');
  assert.equal(
    await render('==🔴**A**== 和 ==🔵**B**=='),
    '<p><span class="red"><strong>A</strong></span> 和 <span class="blue"><strong>B</strong></span></p>',
  );
});

test('works inside Obsidian callouts, lists, and outer strong emphasis', async () => {
  const callout = await render('> [!note]\n> ==🔴提示==');
  assert.match(callout, /<div class="note-block note-info">/);
  assert.match(callout, /<p><span class="red">提示<\/span><\/p>/);

  const list = await render('- ==🔴列表项==\n- ==🔴选项== {.correct}');
  assert.match(list, /<li><span class="red">列表项<\/span><\/li>/);
  assert.match(list, /<li class="correct"><span class="red">选项<\/span><\/li>/);

  assert.equal(await render('**==🔴粗体红字==**'), '<p><strong><span class="red">粗体红字</span></strong></p>');
});

test('leaves protected contexts (code, math, escaped delimiters) untouched', async () => {
  const inlineCode = await render('`==🔴文本块==`');
  assert.equal(inlineCode, '<p><code>==🔴文本块==</code></p>');

  const codeFence = await render('```markdown\n==🔴文本块==\n```');
  assert.match(codeFence, /==🔴文本块==/);
  assert.doesNotMatch(codeFence, /<span class="red">/);

  const math = await render('$a == b$');
  assert.doesNotMatch(math, /<(mark|span class="red")>/);

  const escaped = await render('\\==🔴文本块==');
  assert.doesNotMatch(escaped, /<span class="red">/);
  assert.doesNotMatch(escaped, /<mark>/);
});

test('escapes HTML entities and special characters inside single-node colored marks', async () => {
  const html = await render('==🔴&lt;script&gt;alert(1)&lt;/script&gt;==');
  assert.equal(html, '<p><span class="red">&#x3C;script>alert(1)&#x3C;/script></span></p>');
  assert.doesNotMatch(html, /<script>/);

  const symbols = await render('==🔴A & B < C==');
  assert.equal(symbols, '<p><span class="red">A &#x26; B &#x3C; C</span></p>');
});

test('remarkIns keeps working for ++text++ and trailing attributes', async () => {
  assert.equal(await render('++下划线++'), '<p><ins>下划线</ins></p>');
  assert.equal(await render('++波浪++{.wavy}'), '<p><ins class="wavy">波浪</ins></p>');
});
