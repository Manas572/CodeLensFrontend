import {
  ArrowLeft,
  ArrowUpRight,
  FileCode2,
  GitPullRequest,
  Loader2,
  RefreshCw,
} from "lucide-react";

const SEVERITY_STYLES = {
  high: "border-[#ff6b00]/40 bg-[#ff6b00]/10 text-[#ff6b00]",
  medium: "border-black/20 bg-[#eceeef] text-neutral-700",
  low: "border-black/15 bg-white/70 text-neutral-500",
};

export default function PrReviewReport({
  report,
  onBack = () => {},
  onRefresh = () => {},
  canRefresh = false,
  isRefreshing = false,
}) {
  const comments = report.comments ?? [];
  const stats = [
    { label: "RESULT", value: report.cached ? "CACHED REVIEW" : "NEW REVIEW" },
    {
      label: "FILES REVIEWED",
      value: report.cached ? "—" : report.files_reviewed ?? 0,
    },
    { label: "FINDINGS", value: comments.length },
    { label: "PR NUMBER", value: `#${report.pr_number}` },
  ];

  return (
    <section className="max-w-5xl mx-auto px-5 sm:px-8 py-8 sm:py-12">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-black/15 font-mono-code text-[11px] uppercase tracking-widest text-neutral-600">
        <div className="flex items-center gap-2.5">
          <span className="inline-block w-2 h-2 bg-[#ff6b00]" />
          <span>CONTEXT-AWARE PR REVIEW</span>
        </div>
        <div className="flex items-center gap-4">
          {canRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              className="inline-flex items-center gap-1.5 text-neutral-700 hover:text-[#ff6b00] transition-colors cursor-pointer disabled:cursor-wait disabled:opacity-60"
            >
              {isRefreshing ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <RefreshCw className="w-3.5 h-3.5" />
              )}
              <span>{isRefreshing ? "Reviewing..." : "Run fresh review"}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-neutral-700 hover:text-[#ff6b00] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All Pull Requests</span>
          </button>
        </div>
      </div>

      <div className="mt-6 border border-black/20 bg-[#f1f2f4]/85 backdrop-blur-sm">
        <div className="p-5 sm:p-7 space-y-3">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono-code text-xs text-neutral-600">
            <GitPullRequest className="w-3.5 h-3.5 text-[#ff6b00]" />
            <span>{report.repo}</span>
            <span className="text-[#ff6b00]">#{report.pr_number}</span>
            {report.isDemo && (
              <span className="ml-1 px-1.5 py-0.5 border border-[#ff6b00]/35 bg-[#ff6b00]/10 text-[10px] uppercase text-[#ff6b00]">
                Demo repository
              </span>
            )}
            {report.prUrl && (
              <a
                href={report.prUrl}
                target="_blank"
                rel="noreferrer"
                className="ml-auto inline-flex items-center gap-1 text-neutral-600 hover:text-[#ff6b00]"
              >
                Open on GitHub <ArrowUpRight className="w-3 h-3" />
              </a>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-light tracking-tight text-neutral-900">
            Pull request review
          </h1>
          {report.cached && (
            <p className="font-mono-code text-[10px] uppercase tracking-wider text-neutral-500">
              Showing the latest cached review
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-black/15 divide-x divide-y lg:divide-y-0 divide-black/10">
          {stats.map((stat) => (
            <div key={stat.label} className="px-4 py-3 sm:px-5">
              <p className="font-mono-code text-[10px] uppercase tracking-wider text-neutral-500">
                {stat.label}
              </p>
              <p className="mt-1 font-mono-code text-xs sm:text-sm text-neutral-900">
                {stat.value}
              </p>
            </div>
          ))}
        </div>
      </div>

      {report.summary && (
        <section className="mt-8 border-l-2 border-[#ff6b00] bg-white/65 px-5 py-4">
          <p className="font-mono-code text-[10px] uppercase tracking-widest text-[#ff6b00]">
            Review Summary
          </p>
          <p className="mt-2 text-sm leading-relaxed text-neutral-800 whitespace-pre-wrap">
            {report.summary}
          </p>
        </section>
      )}

      <section className="mt-10">
        <div className="flex items-end justify-between gap-3 pb-3 border-b border-black/20">
          <div>
            <p className="font-mono-code text-[11px] uppercase tracking-widest text-[#ff6b00]">
              Review Findings
            </p>
            <h2 className="mt-1 text-xl font-light text-neutral-900">
              {comments.length} finding{comments.length === 1 ? "" : "s"}
            </h2>
          </div>
        </div>

        {comments.length === 0 ? (
          <p className="py-6 text-sm text-neutral-600">
            No actionable findings were returned for this pull request.
          </p>
        ) : (
          <div className="divide-y divide-black/15 border-b border-black/15">
            {comments.map((comment, index) => {
              const severity = String(comment.severity || "low").toLowerCase();
              return (
                <article
                  key={`${comment.file_path}-${comment.title}-${index}`}
                  className="py-5 sm:px-2 space-y-3"
                >
                  <div className="flex flex-wrap items-center gap-2 font-mono-code text-[10px] uppercase tracking-wider">
                    <span
                      className={`px-1.5 py-1 border ${
                        SEVERITY_STYLES[severity] || SEVERITY_STYLES.low
                      }`}
                    >
                      {severity}
                    </span>
                    <span className="ml-auto inline-flex items-center gap-1.5 text-neutral-600 normal-case tracking-normal">
                      <FileCode2 className="w-3.5 h-3.5 text-[#ff6b00]" />
                      {comment.file_path}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-medium text-neutral-900">
                      {comment.title}
                    </h3>
                    {comment.explanation && (
                      <p className="mt-2 text-sm leading-relaxed text-neutral-700 whitespace-pre-wrap">
                        {comment.explanation}
                      </p>
                    )}
                  </div>

                  {comment.suggested_fix && (
                    <pre className="overflow-x-auto border border-black/10 bg-[#e9ebed]/80 p-4 font-mono-code text-[11px] leading-relaxed text-neutral-800">
                      <code>{comment.suggested_fix}</code>
                    </pre>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </section>
  );
}
