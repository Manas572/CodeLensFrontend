import React, { useState } from "react";
import {
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  FileCode2,
  CornerDownRight,
} from "lucide-react";

/*
Expected message shape:
{
  id: string,
  role: "user" | "assistant",
  content: string,
  timestamp?: string,
  mode?: "HYBRID" | "AST_CALLERS",
  codeSnippet?: {
    file: string,       // e.g. "src/hybrid_search.py"
    lines: string,      // e.g. "42–68"
    language: string,   // e.g. "python"
    code: string,
  },
  sources?: [
    {
      symbol: string,   // e.g. "HybridRetriever.retrieve_hybrid"
      file: string,     // e.g. "src/hybrid_search.py:42"
      score: string,    // e.g. "96%"
      nodeType: string, // e.g. "Function"
      callers?: string[] // e.g. ["api/routes.py:104"]
    }
  ]
}
*/

export default function ChatMessage({ message }) {
  const [copied, setCopied] = useState(false);
  const [showSources, setShowSources] = useState(false);

  const isUser = message.role === "user";

  const handleCopy = () => {
    if (!message.codeSnippet?.code) return;
    navigator.clipboard.writeText(message.codeSnippet.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="max-w-2xl w-full sm:w-auto border border-black/25 bg-[#111214] text-white px-5 py-4 space-y-2">
          <div className="flex items-center justify-between gap-6 font-mono-code text-[10px] uppercase tracking-wider text-neutral-400">
            <span className="text-[#ff6b00]">QUERY</span>
            {message.timestamp && <span>{message.timestamp}</span>}
          </div>
          <p className="text-sm leading-relaxed whitespace-pre-wrap">
            {message.content}
          </p>
        </div>
      </div>
    );
  }

  const sources = message.sources || [];

  return (
    <article className="border border-black/15 bg-white/80 backdrop-blur-sm">
      {/* Assistant Telemetry Header */}
      <div className="px-5 py-2.5 border-b border-black/10 bg-[#eceeef]/70 flex flex-wrap items-center justify-between gap-2 font-mono-code text-[10px] uppercase tracking-wider text-neutral-600">
        <div className="flex items-center gap-2">
          <span className="inline-block w-2 h-2 bg-[#ff6b00]" />
          <span className="text-neutral-900 font-medium">CODELENS</span>
          {sources.length > 0 && (
            <>
              <span className="text-neutral-400">/</span>
              <span>GROUNDED ON {sources.length} AST CHUNKS</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-3">
          {message.mode && (
            <span className="px-1.5 py-0.5 border border-black/15 bg-white text-neutral-700">
              {message.mode}
            </span>
          )}
          {message.timestamp && <span>{message.timestamp}</span>}
        </div>
      </div>

      {/* Main Answer Body */}
      <div className="p-5 sm:p-6 space-y-5">
        <div className="text-sm text-neutral-800 leading-relaxed whitespace-pre-wrap">
          {message.content}
        </div>

        {/* Optional Syntax / Monospace Code Block */}
        {message.codeSnippet && (
          <div className="border border-black/15 bg-[#e9ebed]/80">
            <div className="px-4 py-2 border-b border-black/10 bg-white/60 flex items-center justify-between font-mono-code text-[11px]">
              <div className="flex items-center gap-2 text-neutral-800">
                <FileCode2 className="w-3.5 h-3.5 text-[#ff6b00]" />
                <span className="font-medium">{message.codeSnippet.file}</span>
                {message.codeSnippet.lines && (
                  <span className="text-neutral-500">
                    L{message.codeSnippet.lines}
                  </span>
                )}
              </div>

              <button
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 text-[11px] text-neutral-600 hover:text-black transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#ff6b00]" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>

            <pre className="p-4 overflow-x-auto font-mono-code text-xs leading-relaxed text-neutral-900">
              <code>{message.codeSnippet.code}</code>
            </pre>
          </div>
        )}

        {/* Inline File Citation Pills + Expandable Retrieved AST Drawer */}
        {sources.length > 0 && (
          <div className="pt-3 border-t border-black/10 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {sources.map((src, idx) => (
                  <button
                    key={`${src.file}-${idx}`}
                    onClick={() => setShowSources(true)}
                    className="px-2 py-1 border border-black/15 bg-[#f4f5f6] hover:border-black/40 font-mono-code text-[11px] text-neutral-800 transition-colors cursor-pointer"
                  >
                    {src.file}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setShowSources((prev) => !prev)}
                className="inline-flex items-center gap-1 font-mono-code text-[11px] uppercase tracking-wider text-neutral-600 hover:text-black transition-colors cursor-pointer"
              >
                <span>
                  {showSources ? "Hide Context" : "Inspect AST & Callers"}
                </span>
                {showSources ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>
            </div>

            {showSources && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                {sources.map((src, idx) => (
                  <div
                    key={`${src.symbol}-${idx}`}
                    className="p-3 border border-black/15 bg-[#f5f6f7] space-y-1.5 font-mono-code text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-neutral-900 truncate">
                        {src.symbol}
                      </span>
                      {src.score && (
                        <span className="text-[10px] text-[#ff6b00] shrink-0">
                          {src.score}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-neutral-500">
                      <span>{src.file}</span>
                    </div>

                    {src.callers && src.callers.length > 0 && (
                      <div className="pt-1.5 border-t border-black/10 flex items-start gap-1.5 text-[11px] text-neutral-700">
                        <CornerDownRight className="w-3.5 h-3.5 text-[#ff6b00] shrink-0 mt-0.5" />
                        <span className="break-all">
                          Callers: {src.callers.join(", ")}
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
