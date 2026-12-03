// Legal pages text (spec 015): paragraphs live in messages/legal/*.json with {placeholders}
// filled from src/config/salon.ts, plus a tiny markup: [label](href), **bold**, "- " list items.

export type Inline = { kind: 'text'; text: string } | { kind: 'bold'; text: string } | { kind: 'link'; text: string; href: string };
export type Block = { kind: 'p'; inline: Inline[] } | { kind: 'ul'; items: Inline[][] };

/** Replaces {key}; a paragraph that needs a value we do not have is dropped (never shows "{rccm}" or "null"). */
export function fill(text: string, values: Record<string, string | null | undefined>): string | null {
  let missing = false;
  const out = text.replace(/\{(\w+)\}/g, (_, k: string) => {
    const v = values[k];
    if (v === null || v === undefined || v === '') { missing = true; return ''; }
    return v;
  });
  return missing ? null : out;
}

export function parseInline(text: string): Inline[] {
  const out: Inline[] = [];
  const re = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*/g;
  let last = 0;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    if (m.index > last) out.push({ kind: 'text', text: text.slice(last, m.index) });
    out.push(m[1] !== undefined ? { kind: 'link', text: m[1], href: m[2] } : { kind: 'bold', text: m[3] });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ kind: 'text', text: text.slice(last) });
  return out;
}

/** Paragraph strings → blocks; consecutive "- " lines become one list. */
export function toBlocks(paragraphs: string[], values: Record<string, string | null | undefined>): Block[] {
  const blocks: Block[] = [];
  for (const raw of paragraphs) {
    const text = fill(raw, values);
    if (text === null) continue;
    if (text.startsWith('- ')) {
      const item = parseInline(text.slice(2));
      const prev = blocks[blocks.length - 1];
      if (prev?.kind === 'ul') prev.items.push(item);
      else blocks.push({ kind: 'ul', items: [item] });
    } else {
      blocks.push({ kind: 'p', inline: parseInline(text) });
    }
  }
  return blocks;
}

/** Only site-relative paths, mailto:, tel: and https: links are rendered as links. */
export function safeHref(href: string): string | null {
  return /^(\/(?!\/)|mailto:|tel:|https:\/\/)/.test(href) ? href : null;
}
