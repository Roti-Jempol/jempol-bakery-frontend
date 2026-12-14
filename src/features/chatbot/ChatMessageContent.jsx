import { Fragment } from 'react';

const INLINE_TOKEN_RE =
  /(\*\*[^*\n]+?\*\*|__[^_\n]+?__|`[^`\n]+?`|\[[^\]\n]+\]\(https?:\/\/[^\s)]+\)|\*[^*\n]+?\*)/g;

/**
 * Render inline Markdown (**bold**, *italic*, `code`, [label](url)) ke elemen React aman tanpa HTML mentah.
 */
function renderInline(text) {
  if (!text) return null;

  const parts = [];
  let lastIndex = 0;
  let match;
  let keyCounter = 0;

  INLINE_TOKEN_RE.lastIndex = 0;
  while ((match = INLINE_TOKEN_RE.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(
        <Fragment key={`t-${keyCounter++}`}>
          {text.slice(lastIndex, match.index)}
        </Fragment>
      );
    }

    const token = match[0];
    if (
      (token.startsWith('**') && token.endsWith('**')) ||
      (token.startsWith('__') && token.endsWith('__'))
    ) {
      parts.push(
        <strong
          key={`b-${keyCounter++}`}
          className="font-extrabold text-brown-darker"
        >
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      parts.push(
        <code
          key={`c-${keyCounter++}`}
          className="rounded bg-cream-card/90 px-1.5 py-0.5 text-[13.5px] font-bold text-brown-darker"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('[')) {
      const linkMatch = /^\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)$/.exec(token);
      if (linkMatch) {
        parts.push(
          <a
            key={`a-${keyCounter++}`}
            href={linkMatch[2]}
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-brown-darker underline underline-offset-2 hover:text-brown-dark"
          >
            {linkMatch[1]}
          </a>
        );
      } else {
        parts.push(<Fragment key={`t-${keyCounter++}`}>{token}</Fragment>);
      }
    } else if (token.startsWith('*') && token.endsWith('*')) {
      parts.push(
        <em key={`i-${keyCounter++}`} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    } else {
      parts.push(<Fragment key={`t-${keyCounter++}`}>{token}</Fragment>);
    }

    lastIndex = INLINE_TOKEN_RE.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(
      <Fragment key={`t-${keyCounter++}`}>{text.slice(lastIndex)}</Fragment>
    );
  }

  return parts;
}

function parseBlocks(rawText) {
  const normalized = String(rawText || '')
    .replace(/\\n/g, '\n')
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  if (!normalized) return [];

  const lines = normalized.split('\n');
  const blocks = [];
  let currentParagraph = [];
  let currentList = null;

  const flushParagraph = () => {
    if (currentParagraph.length > 0) {
      blocks.push({ type: 'paragraph', lines: currentParagraph });
      currentParagraph = [];
    }
  };

  const flushList = () => {
    if (currentList && currentList.items.length > 0) {
      blocks.push(currentList);
      currentList = null;
    }
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();

    if (!trimmed) {
      flushParagraph();
      flushList();
      continue;
    }

    const headingMatch = /^#{1,3}\s+(.+)$/.exec(trimmed);
    if (headingMatch) {
      flushParagraph();
      flushList();
      blocks.push({ type: 'heading', text: headingMatch[1] });
      continue;
    }

    const ulMatch = /^[*\-•]\s+(.+)$/.exec(trimmed);
    if (ulMatch) {
      flushParagraph();
      if (!currentList || currentList.type !== 'ul') {
        flushList();
        currentList = { type: 'ul', items: [] };
      }
      currentList.items.push(ulMatch[1]);
      continue;
    }

    const olMatch = /^\d+[.)]\s+(.+)$/.exec(trimmed);
    if (olMatch) {
      flushParagraph();
      if (!currentList || currentList.type !== 'ol') {
        flushList();
        currentList = { type: 'ol', items: [] };
      }
      currentList.items.push(olMatch[1]);
      continue;
    }

    if (currentList) {
      if (/^\s{2,}\S/.test(rawLine) && currentList.items.length > 0) {
        currentList.items[currentList.items.length - 1] += ` ${trimmed}`;
        continue;
      }
      flushList();
    }
    currentParagraph.push(trimmed);
  }

  flushParagraph();
  flushList();

  return blocks;
}

/**
 * Merender teks jawaban chatbot API (Markdown ringan: heading, bullet/numbered list, bold)
 * secara rapi dan aman dalam komponen React.
 */
export default function ChatMessageContent({ text }) {
  const blocks = parseBlocks(text);

  if (blocks.length === 0) return null;

  return (
    <div className="flex flex-col gap-2.5 break-words text-[14.5px] leading-[1.55] text-brown-dark sm:text-[15px]">
      {blocks.map((block, idx) => {
        if (block.type === 'heading') {
          return (
            <p
              key={`h-${idx}`}
              className="text-[15px] font-extrabold text-brown-darker sm:text-[15.5px]"
            >
              {renderInline(block.text)}
            </p>
          );
        }

        if (block.type === 'ul') {
          return (
            <ul
              key={`ul-${idx}`}
              className="flex list-disc flex-col gap-1.5 pl-[18px] marker:text-brown-medium"
            >
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx} className="pl-0.5">
                  {renderInline(item)}
                </li>
              ))}
            </ul>
          );
        }

        if (block.type === 'ol') {
          return (
            <ol
              key={`ol-${idx}`}
              className="flex list-decimal flex-col gap-1.5 pl-5 marker:font-bold marker:text-brown-darker"
            >
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx} className="pl-0.5">
                  {renderInline(item)}
                </li>
              ))}
            </ol>
          );
        }

        return (
          <p key={`p-${idx}`}>
            {block.lines.map((line, lineIdx) => (
              <Fragment key={lineIdx}>
                {lineIdx > 0 && <br />}
                {renderInline(line)}
              </Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}
