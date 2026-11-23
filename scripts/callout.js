'use strict';

// Luogu-style callout blocks:
//
//   ::::info[Title]{open}
//   Markdown body
//   ::::
//
// rendered as a collapsible <details class="callout callout-info">.
// `{open}` makes it expanded by default. Only the `info` type is supported
// for now; other types are left untouched. Fenced code blocks are skipped.

const SUPPORTED_TYPES = new Set(['info']);
// Spaces are tolerated around the type and before `[` / `{open}`,
// e.g. `:::: info [Title] {open}`.
const OPEN_RE = /^(\s*)(:{3,})\s*([a-z]+)\s*\[(.*)\]\s*(\{open\})?\s*$/;
const FENCE_RE = /^\s*(`{3,}|~{3,})/;

function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function transform(content) {
  const lines = content.split('\n');
  const out = [];
  const stack = []; // colon counts of currently open callouts
  let fence = null;

  for (const line of lines) {
    const fenceMatch = line.match(FENCE_RE);
    if (fence) {
      if (fenceMatch && fenceMatch[1][0] === fence[0] && fenceMatch[1].length >= fence.length) fence = null;
      out.push(line);
      continue;
    }
    if (fenceMatch) {
      fence = fenceMatch[1];
      out.push(line);
      continue;
    }

    const open = line.match(OPEN_RE);
    if (open && SUPPORTED_TYPES.has(open[3])) {
      const [, indent, colons, type, title, isOpen] = open;
      stack.push(colons.length);
      out.push(
        `${indent}<details class="callout callout-${type}"${isOpen ? ' open' : ''}>`,
        `${indent}<summary>${escapeHtml(title)}</summary>`,
        ''
      );
      continue;
    }

    if (stack.length && line.trim() === ':'.repeat(stack[stack.length - 1])) {
      stack.pop();
      out.push('', '</details>', '');
      continue;
    }

    out.push(line);
  }

  return out.join('\n');
}

hexo.extend.filter.register('before_post_render', function (data) {
  if (!data.content || !data.content.includes(':::')) return data;
  data.content = transform(data.content);
  return data;
});
