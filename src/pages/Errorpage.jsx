import React from "react";
import { AlertTriangle, RotateCcw, Home } from "lucide-react";

export default function ErrorPage({
  code = "ERR",
  title = "Something went wrong",
  message = "An unexpected error interrupted this view. Try reloading or return to the repository selector.",
  onRetry,
  onGoHome,
}) {
  const handleHome = () => {
    if (onGoHome) onGoHome();
    else window.location.assign("/");
  };

  return (
    <section className="max-w-3xl mx-auto px-5 sm:px-8 py-16 sm:py-24">
      <div className="flex items-center gap-2.5 pb-4 border-b border-black/15 font-mono-code text-[11px] uppercase tracking-widest text-neutral-600">
        <span className="inline-block w-2 h-2 bg-[#ff6b00]" />
        <span>SYSTEM FAULT · {code}</span>
      </div>

      <div className="mt-8 border border-black/20 bg-[#f1f2f4]/85 backdrop-blur-sm">
        <div className="p-6 sm:p-8 space-y-5">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[#ff6b00] shrink-0 mt-1" />
            <div className="space-y-2 min-w-0">
              <h1 className="text-2xl sm:text-3xl font-light tracking-tight text-neutral-900">
                {title}
              </h1>
              <p className="text-sm text-neutral-600 leading-relaxed break-words">
                {message}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="px-5 py-3 bg-[#111214] text-white font-mono-code text-xs uppercase tracking-wider hover:bg-[#ff6b00] transition-colors inline-flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Try Again</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleHome}
              className="px-5 py-3 border border-black/30 bg-white text-neutral-900 font-mono-code text-xs uppercase tracking-wider hover:border-black transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Back to Repos</span>
            </button>
          </div>
        </div>

        <div className="px-6 sm:px-8 py-3 border-t border-black/15 bg-white/50 font-mono-code text-[10px] uppercase tracking-wider text-neutral-500">
          STATUS: RECOVERY READY
        </div>
      </div>
    </section>
  );
}