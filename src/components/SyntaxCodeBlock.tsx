import React, { useState } from 'react';

interface SyntaxCodeBlockProps {
  language: string;
  filename?: string;
  rawCode: string;
}

function highlightLine(line: string): React.ReactNode {
  const commentIndex = line.indexOf('//');
  const sqlCommentIndex = line.indexOf('--');

  if (commentIndex !== -1 && !line.includes('http://')) {
    const before = line.slice(0, commentIndex);
    const comment = line.slice(commentIndex);
    return (
      <>
        {highlightCodeSegment(before)}
        <span className="text-[#6C7086]">{comment}</span>
      </>
    );
  }

  if (sqlCommentIndex !== -1) {
    const before = line.slice(0, sqlCommentIndex);
    const comment = line.slice(sqlCommentIndex);
    return (
      <>
        {highlightCodeSegment(before)}
        <span className="text-[#6C7086]">{comment}</span>
      </>
    );
  }

  return highlightCodeSegment(line);
}

function highlightCodeSegment(segment: string): React.ReactNode {
  if (!segment) return null;

  const tokenRegex =
    /(#\[[^\]]+\]|#(?:include|define|ifdef|ifndef|endif|pragma)\b|#[a-zA-Z_]+|"[^"]*"|`[^`]*`|\b(?:use|pub|struct|impl|fn|let|mut|const|constexpr|static_assert|static|extern|noexcept|template|typename|class|public|private|if|else|return|self|func|for|while|range|nullptr|true|false|SELECT|UPDATE|SET|WHERE|AND|RETURNING|int|void|bool|float|double)\b|\b(?:std|atomic|array|size_t|uint8_t|uint16_t|uint32_t|uint64_t|int32_t|int64_t|TickType_t|TelemetryFrame|SpscRingBuffer|memory_order_relaxed|memory_order_acquire|memory_order_release|xTaskCreatePinnedToCore|xTaskGetTickCount|vTaskDelayUntil|vTaskDelay|pdMS_TO_TICKS|esp_timer_get_time|Option|Result|AtomicUsize|Ordering|DisruptorRing|PipelineError|usize|u8|Some|Ok|Err|Acquire|Relaxed|Release|time|grpc|keepalive)\b|\b\d+(?:\.\d+)?\b)/g;

  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(segment)) !== null) {
    if (match.index > lastIndex) {
      parts.push(segment.slice(lastIndex, match.index));
    }

    const token = match[0];
    let className = 'text-slate-200';

    if (token.startsWith('#')) {
      className = 'text-[#F38BA8]';
    } else if (token.startsWith('"') || token.startsWith('`')) {
      className = 'text-[#A6E3A1]';
    } else if (
      /^(use|pub|struct|impl|fn|let|mut|const|constexpr|static_assert|static|extern|noexcept|template|typename|class|public|private|if|else|return|self|func|for|while|range|nullptr|true|false|SELECT|UPDATE|SET|WHERE|AND|RETURNING|int|void|bool|float|double)$/.test(
        token
      )
    ) {
      className = 'text-[#CBA6F7]';
    } else if (
      /^(std|atomic|array|size_t|uint8_t|uint16_t|uint32_t|uint64_t|int32_t|int64_t|TickType_t|TelemetryFrame|SpscRingBuffer|memory_order_relaxed|memory_order_acquire|memory_order_release|xTaskCreatePinnedToCore|xTaskGetTickCount|vTaskDelayUntil|vTaskDelay|pdMS_TO_TICKS|esp_timer_get_time|Option|Result|AtomicUsize|Ordering|DisruptorRing|PipelineError|usize|u8|Some|Ok|Err|Acquire|Relaxed|Release|time|grpc|keepalive)$/.test(
        token
      )
    ) {
      className = 'text-[#89B4FA]';
    } else if (/^\d/.test(token)) {
      className = 'text-[#FAB387]';
    }

    parts.push(
      <span key={`${match.index}-${token}`} className={className}>
        {token}
      </span>
    );
    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < segment.length) {
    parts.push(segment.slice(lastIndex));
  }

  return parts;
}

export const SyntaxCodeBlock: React.FC<SyntaxCodeBlockProps> = ({
  language,
  filename,
  rawCode,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(rawCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const lines = rawCode.split('\n');

  return (
    <div className="my-6 rounded-xl overflow-hidden bg-[#1E1E2E] shadow-md border border-[#2A2B3D] text-slate-100">
      <div className="flex items-center justify-between px-4 py-2.5 bg-[#181825] border-b border-[#2A2B3D]">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#F38BA8]/80" aria-hidden="true" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#F9E2AF]/80" aria-hidden="true" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#A6E3A1]/80" aria-hidden="true" />
          <span className="ml-2 font-mono text-xs text-slate-400">
            {filename ? `${language} (${filename})` : language}
          </span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded font-mono text-xs text-slate-300 hover:text-white hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          <span className="material-symbols-outlined text-[14px]">
            {copied ? 'check' : 'content_copy'}
          </span>
          <span>{copied ? 'Copied!' : 'Copy'}</span>
        </button>
      </div>
      <pre className="p-4 overflow-x-auto font-mono text-sm leading-relaxed text-slate-200">
        <code>
          {lines.map((line, index) => (
            <React.Fragment key={index}>
              {highlightLine(line)}
              {index < lines.length - 1 ? '\n' : null}
            </React.Fragment>
          ))}
        </code>
      </pre>
    </div>
  );
};
