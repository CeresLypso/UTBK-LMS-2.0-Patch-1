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

    const flushList = (key: string) => {
      if (listItems.length > 0) {
        if (isOrderedList) {
          elements.push(
            <ol key={key} className="my-2 ml-5 list-decimal space-y-1.5 text-slate-800 dark:text-slate-200 text-sm leading-relaxed">
              {listItems}
            </ol>
          );
        } else {
          elements.push(
            <ul key={key} className="my-2 ml-5 list-disc space-y-1.5 text-slate-800 dark:text-slate-200 text-sm leading-relaxed">
              {listItems}
            </ul>
          );
        }
        listItems = [];
      }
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
            <strong key={match.index} className="font-semibold text-slate-900 dark:text-white">
              {renderInline(token.slice(2, -2))}
            </strong>
          );
        } else if (token.startsWith('*') && token.endsWith('*')) {
          parts.push(
            <em key={match.index} className="italic text-slate-800 dark:text-slate-200">
              {renderInline(token.slice(1, -1))}
            </em>
          );
        } else if (token.startsWith('`') && token.endsWith('`')) {
          parts.push(
            <code
              key={match.index}
              className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 font-mono text-xs border border-slate-200 dark:border-slate-700"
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
      if (trimmed.startsWith('$$') && trimmed.endsWith('$$') && trimmed.length > 4) {
        flushList(`list-before-math-${index}`);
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
        elements.push(
          <h4 key={`h4-${index}`} className="text-sm font-bold text-slate-900 dark:text-white mt-3 mb-1.5">
            {renderInline(trimmed.replace('#### ', ''))}
          </h4>
        );
        return;
      }
      if (trimmed.startsWith('### ')) {
        flushList(`list-before-h3-${index}`);
        elements.push(
          <h3 key={`h3-${index}`} className="text-base font-bold text-slate-900 dark:text-white mt-4 mb-2 flex items-center gap-1.5">
            {renderInline(trimmed.replace('### ', ''))}
          </h3>
        );
        return;
      }
      if (trimmed.startsWith('## ')) {
        flushList(`list-before-h2-${index}`);
        elements.push(
          <h2 key={`h2-${index}`} className="text-lg font-bold text-slate-900 dark:text-white mt-5 mb-2 pb-1 border-b border-slate-200 dark:border-slate-800">
            {renderInline(trimmed.replace('## ', ''))}
          </h2>
        );
        return;
      }
      if (trimmed.startsWith('# ')) {
        flushList(`list-before-h1-${index}`);
        elements.push(
          <h1 key={`h1-${index}`} className="text-xl font-extrabold text-slate-900 dark:text-white mt-5 mb-3">
            {renderInline(trimmed.replace('# ', ''))}
          </h1>
        );
        return;
      }

      // Horizontal rule
      if (trimmed === '---' || trimmed === '***') {
        flushList(`list-before-hr-${index}`);
        elements.push(<hr key={`hr-${index}`} className="my-3 border-slate-200 dark:border-slate-800" />);
        return;
      }

      // Blockquote
      if (trimmed.startsWith('> ')) {
        flushList(`list-before-quote-${index}`);
        elements.push(
          <blockquote
            key={`quote-${index}`}
            className="my-2.5 pl-3.5 py-1.5 border-l-4 border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/40 rounded-r text-slate-750 dark:text-slate-200 italic text-sm"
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

      // Normal paragraph or empty line
      flushList(`list-before-p-${index}`);
      if (trimmed === '') {
        // empty spacing
        return;
      }

      elements.push(
        <p key={`p-${index}`} className="my-2 text-slate-800 dark:text-slate-100 text-sm leading-relaxed">
          {renderInline(line)}
        </p>
      );
    });

    flushList('list-end');

    return elements;
  }, [content]);

  return <div className={`math-markdown-content leading-relaxed space-y-1 ${className}`}>{renderedContent}</div>;
};

export default MathRenderer;
