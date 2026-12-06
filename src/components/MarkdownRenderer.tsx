import React from 'react';
import { Link } from 'react-router-dom';

function renderInline(text: string): React.ReactNode[] {
  const tokens: React.ReactNode[] = [];
  const regex = /(\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(text.slice(lastIndex, match.index));
    }

    if (match[2] && match[3]) {
      const label = match[2];
      const href = match[3];
      if (href.startsWith('/')) {
        tokens.push(
          <Link
            key={`lnk-${keyIdx++}`}
            to={href}
            className="font-semibold text-brand-700 underline decoration-emerald-300 underline-offset-2 hover:text-brand-900"
          >
            {label}
          </Link>,
        );
      } else {
        tokens.push(
          <a
            key={`ext-${keyIdx++}`}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-brand-700 underline decoration-emerald-300 underline-offset-2 hover:text-brand-900"
          >
            {label}
          </a>,
        );
      }
    } else if (match[4]) {
      tokens.push(
        <strong key={`b-${keyIdx++}`} className="font-bold text-slate-900">
          {match[4]}
        </strong>,
      );
    } else if (match[5]) {
      tokens.push(
        <em key={`i-${keyIdx++}`} className="italic text-slate-700">
          {match[5]}
        </em>,
      );
    } else if (match[6]) {
      tokens.push(
        <code
          key={`c-${keyIdx++}`}
          className="rounded-md bg-slate-100 border border-slate-200 px-1.5 py-0.5 text-[0.9em] font-mono text-slate-800"
        >
          {match[6]}
        </code>,
      );
    }

    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    tokens.push(text.slice(lastIndex));
  }

  return tokens;
}

export function MarkdownRenderer({ markdown }: { markdown: string }) {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const blocks: React.ReactNode[] = [];
  let i = 0;
  let blockKey = 0;

  while (i < lines.length) {
    const line = lines[i].trim();
    if (!line) {
      i += 1;
      continue;
    }

    if (line.startsWith('## ')) {
      blocks.push(
        <h2
          key={`h2-${blockKey++}`}
          className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-8 mb-3 tracking-tight"
        >
          {renderInline(line.slice(3))}
        </h2>,
      );
      i += 1;
      continue;
    }

    if (line.startsWith('### ')) {
      blocks.push(
        <h3
          key={`h3-${blockKey++}`}
          className="text-lg font-bold text-slate-900 mt-6 mb-2"
        >
          {renderInline(line.slice(4))}
        </h3>,
      );
      i += 1;
      continue;
    }

    if (line.startsWith('- ') || line.startsWith('* ')) {
      const items: string[] = [];
      while (i < lines.length && (lines[i].trim().startsWith('- ') || lines[i].trim().startsWith('* '))) {
        items.push(lines[i].trim().slice(2));
        i += 1;
      }
      blocks.push(
        <ul key={`ul-${blockKey++}`} className="list-disc pl-6 space-y-2 my-4 text-slate-700 leading-relaxed">
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ul>,
      );
      continue;
    }

    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i += 1;
      }
      blocks.push(
        <ol key={`ol-${blockKey++}`} className="list-decimal pl-6 space-y-2 my-4 text-slate-700 leading-relaxed">
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ol>,
      );
      continue;
    }

    const paragraphLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('## ') &&
      !lines[i].trim().startsWith('### ') &&
      !lines[i].trim().startsWith('- ') &&
      !lines[i].trim().startsWith('* ') &&
      !/^\d+\.\s+/.test(lines[i].trim())
    ) {
      paragraphLines.push(lines[i].trim());
      i += 1;
    }

    blocks.push(
      <p key={`p-${blockKey++}`} className="my-4 text-base text-slate-700 leading-relaxed">
        {renderInline(paragraphLines.join(' '))}
      </p>,
    );
  }

  return <div className="prose-splitbux">{blocks}</div>;
}
