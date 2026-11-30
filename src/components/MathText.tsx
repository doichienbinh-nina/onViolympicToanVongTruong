import React, { useMemo } from 'react';
import katex from 'katex';

interface MathTextProps {
  text: string;
  className?: string;
}

interface Segment {
  kind: 'text' | 'inline-math' | 'block-math';
  value: string;
}

function tokenizeMath(input: string): Segment[] {
  const segments: Segment[] = [];
  // Matches $$...$$ (display) or $...$ (inline)
  const regex = /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      segments.push({
        kind: 'text',
        value: input.slice(lastIndex, match.index),
      });
    }
    const token = match[0];
    if (token.startsWith('$$') && token.endsWith('$$')) {
      segments.push({
        kind: 'block-math',
        value: token.slice(2, -2).trim(),
      });
    } else {
      segments.push({
        kind: 'inline-math',
        value: token.slice(1, -1).trim(),
      });
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < input.length) {
    segments.push({
      kind: 'text',
      value: input.slice(lastIndex),
    });
  }

  return segments;
}

export const MathText: React.FC<MathTextProps> = ({ text, className = '' }) => {
  const rendered = useMemo(() => {
    const lines = text.split('\n');
    return lines.map((line, lineIdx) => {
      const tokens = tokenizeMath(line);
      return (
        <React.Fragment key={lineIdx}>
          {lineIdx > 0 && <br />}
          {tokens.map((seg, idx) => {
            if (seg.kind === 'text') {
              return <span key={idx}>{seg.value}</span>;
            }
            try {
              const html = katex.renderToString(seg.value, {
                displayMode: seg.kind === 'block-math',
                throwOnError: false,
                strict: false,
                trust: false,
              });
              if (seg.kind === 'block-math') {
                return (
                  <span
                    key={idx}
                    className="block my-2 overflow-x-auto"
                    dangerouslySetInnerHTML={{ __html: html }}
                  />
                );
              }
              return (
                <span
                  key={idx}
                  className="inline-block align-baseline mx-0.5"
                  dangerouslySetInnerHTML={{ __html: html }}
                />
              );
            } catch {
              return (
                <code key={idx} className="font-mono text-sm">
                  {seg.value}
                </code>
              );
            }
          })}
        </React.Fragment>
      );
    });
  }, [text]);

  return <span className={className}>{rendered}</span>;
};
