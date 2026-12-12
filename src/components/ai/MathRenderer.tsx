'use client';

import React, { useMemo } from 'react';
import katex from 'katex';

interface MathRendererProps {
  content: string;
  className?: string;
}

/**
 * Renders text containing Markdown formatting and KaTeX mathematical notation.
 * Supports:
 * - Display math: $$formula$$ or \[formula\]
 * - Inline math: $formula$ or \(formula\)
 * - Headings: #, ##, ###, ####
 * - Blockquotes: >
 * - Lists: - item, 1. item
 * - Bold: **text**
 * - Italic: *text*
 * - Code: `code` and ```code block```
 */
export const MathRenderer: React.FC<MathRendererProps> = ({ content, className = '' }) => {
  const renderedContent = useMemo(() => {
    if (!content) return null;

    // Helper to render KaTeX formula safely
    const renderKatex = (tex: string, displayMode: boolean) => {
      try {
        return katex.renderToString(tex.trim(), {
          displayMode,
          throwOnError: false,
          strict: false,
        });
      } catch (err) {
        console.error('KaTeX render error:', err);
        return `<code class="text-rose-500 font-mono text-xs">${tex}</code>`;
      }
    };

    // Split text into lines/blocks
    const lines = content.split('\n');
    const elements: React.ReactNode[] = [];
    let inCodeBlock = false;
    let codeBlockContent: string[] = [];
    let listItems: React.ReactNode[] = [];
    let isOrderedList = false;
    let tableRows: Array<{ cells: string[]; isSeparator: boolean; isHeader: boolean }> = [];

    const flushList = (key: string) => {
      if (listItems.length > 0) {
        if (isOrderedList) {
          elements.push(
            <ol key={key} className="my-2 ml-5 list-decimal space-y-1.5 text-inherit leading-relaxed">
              {listItems}
            </ol>
          );
        } else {
          elements.push(
            <ul key={key} className="my-2 ml-5 list-disc space-y-1.5 text-inherit leading-relaxed">
              {listItems}
            </ul>
          );
        }
        listItems = [];
      }
    };

    const flushTable = (key: string) => {
      if (tableRows.length === 0) return;
      const headerRow = tableRows[0];
      const bodyRows = tableRows.slice(1);
      elements.push(
        <div key={key} className="my-3 overflow-x-auto">
          <table className="w-full text-xs sm:text-sm border-collapse text-inherit">
            {headerRow && (
              <thead>
                <tr>
                  {headerRow.cells.map((cell, i) => (
                    <th
                      key={`th-${i}`}
                      className="border border-slate-300/60 dark:border-white/20 bg-slate-900/5 dark:bg-white/10 px-2.5 py-1.5 text-left font-bold text-inherit"
                    >
                      {renderInline(cell)}
                    </th>
                  ))}
                </tr>
              </thead>
            )}
            <tbody>
              {bodyRows.map((row, r) => (
                <tr key={`tr-${r}`} className={r % 2 === 1 ? 'bg-slate-900/[0.04] dark:bg-white/[0.06]' : ''}>
                  {row.cells.map((cell, i) => (
                    <td
                      key={`td-${i}`}
                      className="border border-slate-300/60 dark:border-white/20 px-2.5 py-1.5 text-inherit align-top"
                    >
                      {renderInline(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      tableRows = [];
    };

    // Helper to format inline elements (inline math, bold, italic, inline code)
    const renderInline = (text: string): React.ReactNode[] => {
      const parts: React.ReactNode[] = [];
      // Regex for inline math ($...$), bold (**...**), italic (*...*), and code (`...`)
      // Match display math ($$...$$) first if present inline, then inline math ($...$)
      const tokenRegex = /(\$\$[\s\S]+?\$\$|\$[^\$\n]+?\$|\*\*[^*]+?\*\*|\*[^*]+?\*|`[^`]+?`)/g;
      let lastIndex = 0;
      let match: RegExpExecArray | null;

      while ((match = tokenRegex.exec(text)) !== null) {
        if (match.index > lastIndex) {
          parts.push(text.slice(lastIndex, match.index));
        }

        const token = match[0];
        if (token.startsWith('$$') && token.endsWith('$$')) {
          const math = token.slice(2, -2);
          const html = renderKatex(math, true);
          parts.push(
            <span
              key={match.index}
              className="block my-2 overflow-x-auto text-center"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        } else if (token.startsWith('$') && token.endsWith('$')) {
          const math = token.slice(1, -1);
          const html = renderKatex(math, false);
          parts.push(
            <span
              key={match.index}
              className="inline-math mx-0.5"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        } else if (token.startsWith('**') && token.endsWith('**')) {
          parts.push(
            <strong key={match.index} className="font-bold text-inherit">
              {renderInline(token.slice(2, -2))}
            </strong>
          );
        } else if (token.startsWith('*') && token.endsWith('*')) {
          parts.push(
            <em key={match.index} className="italic text-inherit">
              {renderInline(token.slice(1, -1))}
            </em>
          );
        } else if (token.startsWith('`') && token.endsWith('`')) {
          parts.push(
            <code
              key={match.index}
              className="px-1.5 py-0.5 rounded bg-slate-900/10 dark:bg-white/10 text-inherit font-mono text-xs border border-slate-900/10 dark:border-white/20"
            >
              {token.slice(1, -1)}
            </code>
          );
        }

        lastIndex = match.index + token.length;
      }

      if (lastIndex < text.length) {
        parts.push(text.slice(lastIndex));
      }

      return parts;
    };

    lines.forEach((line, index) => {
      const trimmed = line.trim();

      // Check code block fence
      if (trimmed.startsWith('```')) {
        flushList(`list-before-code-${index}`);
        flushTable(`table-before-code-${index}`);
        if (inCodeBlock) {
          elements.push(
            <pre
              key={`code-${index}`}
              className="my-3 p-3 rounded-lg bg-slate-900 text-slate-100 text-xs font-mono overflow-x-auto shadow-inner"
            >
              <code>{codeBlockContent.join('\n')}</code>
            </pre>
          );
          codeBlockContent = [];
          inCodeBlock = false;
        } else {
          inCodeBlock = true;
        }
        return;
      }

      if (inCodeBlock) {
        codeBlockContent.push(line);
        return;
      }

      // Check display math block $$...$$ on its own line
      if (trimmed.startsWith('$') && trimmed.endsWith('$') && trimmed.length > 4) {
        flushList(`list-before-math-${index}`);
        flushTable(`table-before-math-${index}`);
        const math = trimmed.slice(2, -2);
        const html = renderKatex(math, true);
        elements.push(
          <div
            key={`math-${index}`}
            className="my-2.5 p-2 bg-slate-50/80 rounded-lg border border-slate-200/60 overflow-x-auto text-center"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        );
        return;
      }

      // Headings
      if (trimmed.startsWith('#### ')) {
        flushList(`list-before-h4-${index}`);
        flushTable(`table-before-h4-${index}`);
        elements.push(
          <h4 key={`h4-${index}`} className="text-sm font-bold text-inherit mt-3 mb-1.5">
            {renderInline(trimmed.replace('#### ', ''))}
          </h4>
        );
        return;
      }
      if (trimmed.startsWith('### ')) {
        flushList(`list-before-h3-${index}`);
        flushTable(`table-before-h3-${index}`);
        elements.push(
          <h3 key={`h3-${index}`} className="text-base font-bold text-inherit mt-4 mb-2 flex items-center gap-1.5">
            {renderInline(trimmed.replace('### ', ''))}
          </h3>
        );
        return;
      }
      if (trimmed.startsWith('## ')) {
        flushList(`list-before-h2-${index}`);
        flushTable(`table-before-h2-${index}`);
        elements.push(
          <h2 key={`h2-${index}`} className="text-lg font-bold text-inherit mt-5 mb-2 pb-1 border-b border-slate-200/60 dark:border-white/20">
            {renderInline(trimmed.replace('## ', ''))}
          </h2>
        );
        return;
      }
      if (trimmed.startsWith('# ')) {
        flushList(`list-before-h1-${index}`);
        flushTable(`table-before-h1-${index}`);
        elements.push(
          <h1 key={`h1-${index}`} className="text-xl font-extrabold text-inherit mt-5 mb-3">
            {renderInline(trimmed.replace('# ', ''))}
          </h1>
        );
        return;
      }

      // Horizontal rule
      if (trimmed === '---' || trimmed === '***') {
        flushList(`list-before-hr-${index}`);
        flushTable(`table-before-hr-${index}`);
        elements.push(<hr key={`hr-${index}`} className="my-3 border-slate-200 dark:border-slate-800" />);
        return;
      }

      // Blockquote
      if (trimmed.startsWith('> ')) {
        flushList(`list-before-quote-${index}`);
        flushTable(`table-before-quote-${index}`);
        elements.push(
          <blockquote
            key={`quote-${index}`}
            className="my-2.5 pl-3.5 py-1.5 border-l-4 border-indigo-500 bg-slate-900/5 dark:bg-white/10 rounded-r text-inherit italic text-sm"
          >
            {renderInline(trimmed.replace(/^>\s*/, ''))}
          </blockquote>
        );
        return;
      }

      // Unordered list item (- or *)
      const bulletMatch = trimmed.match(/^[-*]\s+(.*)$/);
      if (bulletMatch) {
        if (isOrderedList && listItems.length > 0) {
          flushList(`switch-to-unordered-${index}`);
        }
        isOrderedList = false;
        listItems.push(
          <li key={`bullet-${index}`}>
            {renderInline(bulletMatch[1])}
          </li>
        );
        return;
      }

      // Ordered list item (1. 2. etc)
      const numMatch = trimmed.match(/^(\d+)\.\s+(.*)$/);
      if (numMatch) {
        if (!isOrderedList && listItems.length > 0) {
          flushList(`switch-to-ordered-${index}`);
        }
        isOrderedList = true;
        listItems.push(
          <li key={`num-${index}`}>
            {renderInline(numMatch[2])}
          </li>
        );
        return;
      }

      // Markdown table row: | cell | cell |  (or |:---|---:| separator handled via lookahead)
      const isTableLine = trimmed.startsWith('|') && trimmed.endsWith('|') && trimmed.length > 2;
      const nextTrimmed = lines[index + 1]?.trim() ?? '';
      const nextIsSeparator = /^\|?[\s:|-]+\|[\s:|-]*$/.test(nextTrimmed) && nextTrimmed.includes('-');
      if (isTableLine && (nextIsSeparator || tableRows.length > 0)) {
        if (tableRows.length === 0 && !nextIsSeparator) {
          // stray pipe line, treat as paragraph
        } else {
          flushList(`list-before-table-${index}`);
          const cells = trimmed
            .replace(/^\|/, '')
            .replace(/\|$/, '')
            .split('|')
            .map((c) => c.trim());
          const isSeparator = cells.every((c) => /^:?-{2,}:?$/.test(c) || c === '');
          if (isSeparator && tableRows.length > 0) {
            return;
          }
          tableRows.push({ cells, isSeparator, isHeader: tableRows.length === 0 && nextIsSeparator });
          const nextIsTable = (lines[index + 1]?.trim() ?? '').startsWith('|');
          if (!nextIsTable) {
            flushTable(`table-${index}`);
          }
          return;
        }
      }

      // Normal paragraph or empty line
      flushTable(`table-before-p-${index}`);
      flushList(`list-before-p-${index}`);
      if (trimmed === '') {
        // empty spacing
        return;
      }

      elements.push(
        <p key={`p-${index}`} className="my-2 text-inherit leading-relaxed">
          {renderInline(line)}
        </p>
      );
    });

    flushList('list-end');
    flushTable('table-end');

    return elements;
  }, [content]);

  return <div className={`math-markdown-content leading-relaxed space-y-1 ${className}`}>{renderedContent}</div>;
};

export default MathRenderer;
