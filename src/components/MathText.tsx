import React, { useMemo } from 'react';
import katex from 'katex';
import 'katex/contrib/mhchem';

interface MathTextProps {
  text: string;
  className?: string;
  display?: boolean;
}

type Segment = {
  type: 'text' | 'inline-math' | 'display-math';
  content: string;
};

/**
 * Splits text containing $$...$$, \[...\], $...$, or \(...\) into typed segments.
 * Handles escaped \$ safely so currency or literal dollars don't break math rendering.
 */
function parseMathSegments(input: string): Segment[] {
  if (!input) return [];
  const segments: Segment[] = [];
  let i = 0;
  let buffer = '';

  const flushText = () => {
    if (buffer) {
      segments.push({ type: 'text', content: buffer });
      buffer = '';
    }
  };

  while (i < input.length) {
    // Escaped dollar
    if (input[i] === '\\' && input[i + 1] === '$') {
      buffer += '$';
      i += 2;
      continue;
    }

    // Display math $$...$$
    if (input[i] === '$' && input[i + 1] === '$') {
      const end = input.indexOf('$$', i + 2);
      if (end !== -1) {
        flushText();
        segments.push({
          type: 'display-math',
          content: input.slice(i + 2, end).trim(),
        });
        i = end + 2;
        continue;
      }
    }

    // Display math \[...\]
    if (input[i] === '\\' && input[i + 1] === '[') {
      const end = input.indexOf('\\]', i + 2);
      if (end !== -1) {
        flushText();
        segments.push({
          type: 'display-math',
          content: input.slice(i + 2, end).trim(),
        });
        i = end + 2;
        continue;
      }
    }

    // Inline math \(...\)
    if (input[i] === '\\' && input[i + 1] === '(') {
      const end = input.indexOf('\\)', i + 2);
      if (end !== -1) {
        flushText();
        segments.push({
          type: 'inline-math',
          content: input.slice(i + 2, end).trim(),
        });
        i = end + 2;
        continue;
      }
    }

    // Inline math $...$
    if (input[i] === '$') {
      let end = i + 1;
      while (end < input.length) {
        if (input[end] === '\\' && input[end + 1] === '$') {
          end += 2;
          continue;
        }
        if (input[end] === '$') break;
        end++;
      }
      if (end < input.length && end > i + 1) {
        flushText();
        segments.push({
          type: 'inline-math',
          content: input.slice(i + 1, end).trim(),
        });
        i = end + 1;
        continue;
      }
    }

    buffer += input[i];
    i++;
  }

  flushText();
  return segments;
}

function renderKatex(latex: string, displayMode: boolean): string {
  try {
    return katex.renderToString(latex, {
      displayMode,
      throwOnError: false,
      strict: 'ignore',
      trust: false,
      output: 'html',
    });
  } catch {
    return latex;
  }
}

export const MathText: React.FC<MathTextProps> = ({
  text,
  className = '',
  display = false,
}) => {
  const rendered = useMemo(() => {
    if (display) {
      return (
        <span
          className="block overflow-x-auto"
          dangerouslySetInnerHTML={{ __html: renderKatex(text, true) }}
        />
      );
    }

    const segments = parseMathSegments(text);
    return segments.map((seg, idx) => {
      if (seg.type === 'text') {
        // Support simple **bold** and line breaks inside text segments
        const lines = seg.content.split('\n');
        return (
          <React.Fragment key={idx}>
            {lines.map((line, li) => (
              <React.Fragment key={li}>
                {li > 0 && <br />}
                {renderInlineFormatting(line)}
              </React.Fragment>
            ))}
          </React.Fragment>
        );
      }

      if (seg.type === 'display-math') {
        return (
          <span
            key={idx}
            className="block my-1.5 overflow-x-auto"
            dangerouslySetInnerHTML={{ __html: renderKatex(seg.content, true) }}
          />
        );
      }

      return (
        <span
          key={idx}
          dangerouslySetInnerHTML={{ __html: renderKatex(seg.content, false) }}
        />
      );
    });
  }, [text, display]);

  return <span className={className}>{rendered}</span>;
};

function renderInlineFormatting(line: string): React.ReactNode {
  const parts = line.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={i} className="font-semibold text-slate-50">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

export const PureMath: React.FC<{
  latex: string;
  display?: boolean;
  className?: string;
}> = ({ latex, display = false, className = '' }) => {
  const html = useMemo(() => renderKatex(latex, display), [latex, display]);
  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};
