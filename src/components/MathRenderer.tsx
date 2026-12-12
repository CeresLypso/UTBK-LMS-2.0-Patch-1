"use client";

import React, { useMemo } from "react";
import katex from "katex";

interface MathRendererProps {
  content: string;
  className?: string;
  inline?: boolean;
}

/**
 * Safely parses and renders a string that may contain LaTeX math expressions:
 * - Block math wrapped in `$$...$$`
 * - Inline math wrapped in `$...$`
 * - Regular text with preserved formatting and line breaks
 */
export const MathRenderer: React.FC<MathRendererProps> = ({
  content,
  className = "",
  inline = false,
}) => {
  const renderedElements = useMemo(() => {
    if (!content) return [];

    // Regex to split by block math $$...$$ first, then inline math $...$
    // Using a tokenizing parser to avoid nested regex corruption
    const tokens: { type: "text" | "block-math" | "inline-math"; value: string }[] = [];
    
    let cursor = 0;
    const len = content.length;

    while (cursor < len) {
      // Check for block math $$
      if (content.slice(cursor, cursor + 2) === "$$") {
        const nextIndex = content.indexOf("$$", cursor + 2);
        if (nextIndex !== -1) {
          const formula = content.slice(cursor + 2, nextIndex);
          tokens.push({ type: "block-math", value: formula });
          cursor = nextIndex + 2;
          continue;
        }
      }

      // Check for inline math $
      if (content[cursor] === "$" && content[cursor + 1] !== "$") {
        const nextIndex = content.indexOf("$", cursor + 1);
        // Make sure it doesn't match accidental escaped or empty $
        if (nextIndex !== -1 && nextIndex > cursor + 1 && content[nextIndex - 1] !== "\\") {
          const formula = content.slice(cursor + 1, nextIndex);
          tokens.push({ type: "inline-math", value: formula });
          cursor = nextIndex + 1;
          continue;
        }
      }

      // Plain text chunk until next $
      const nextDollar = content.indexOf("$", cursor);
      if (nextDollar === -1) {
        tokens.push({ type: "text", value: content.slice(cursor) });
        break;
      } else {
        tokens.push({ type: "text", value: content.slice(cursor, nextDollar) });
        cursor = nextDollar;
      }
    }

    return tokens.map((token, idx) => {
      if (token.type === "block-math") {
        try {
          const html = katex.renderToString(token.value, {
            displayMode: true,
            throwOnError: false,
          });
          return (
            <div
              key={idx}
              className="my-3 overflow-x-auto py-1 text-center"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        } catch {
          return (
            <div key={idx} className="my-2 p-2 bg-red-50 text-red-600 font-mono text-sm rounded">
              {token.value}
            </div>
          );
        }
      }

      if (token.type === "inline-math") {
        try {
          const html = katex.renderToString(token.value, {
            displayMode: false,
            throwOnError: false,
          });
          return (
            <span
              key={idx}
              className="inline-block px-0.5 align-middle"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        } catch {
          return (
            <code key={idx} className="text-red-500 font-mono px-1">
              ${token.value}$
            </code>
          );
        }
      }

      // Render regular text preserving line breaks
      return (
        <span key={idx} className="whitespace-pre-wrap leading-relaxed">
          {token.value}
        </span>
      );
    });
  }, [content]);

  if (inline) {
    return <span className={`math-content text-slate-900 dark:text-white ${className}`}>{renderedElements}</span>;
  }

  return <div className={`math-content text-slate-900 dark:text-white ${className}`}>{renderedElements}</div>;
};

export default MathRenderer;
