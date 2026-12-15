import { useEffect, useState } from "react";
import {
  ArrowRight,
  GitPullRequest,
  Layers,
  Loader2,
} from "lucide-react";

const PR_URL_PATTERN =
  /^https?:\/\/(?:www\.)?github\.com\/([\w.-]+)\/([\w.-]+)\/pull\/(\d+)\/?$/i;

function normalizeRepoContext(value = "") {
  return value
    .trim()
    .replace(/^https?:\/\/(?:www\.)?github\.com\//i, "")
    .replace(/\.git\/?$/i, "")
    .replace(/\/+$/, "")
    .toLowerCase();
}

export default function PrInputBox({
  user = null,
  repos = [],
  reposLoading = false,
  reposError = "",
  initialRepoFilter = "",
  initialPrNumber = "",
  isAnalyzing = false,
  progressMessage = "",
  onAnalyzePr = () => {},
}) {
  const [prUrl, setPrUrl] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const prMatch = initialRepoFilter.match(PR_URL_PATTERN);
    if (prMatch) {
      setPrUrl(initialRepoFilter);
      return;
    }

    const repoContext = normalizeRepoContext(initialRepoFilter);
    const matchingRepo = repos.find(
      (repo) =>
        String(repo.id).toLowerCase() === repoContext ||
        `${repo.owner}/${repo.name}`.toLowerCase() === repoContext
    );
    const prNumber = String(initialPrNumber).match(/^\d+$/)?.[0];

    if (matchingRepo && prNumber) {
      setPrUrl(
        `https://github.com/${matchingRepo.owner}/${matchingRepo.name}/pull/${prNumber}`
      );
    } else if (prNumber && repoContext && !/^[0-9a-f-]{36}$/i.test(repoContext)) {
      setPrUrl(`https://github.com/${repoContext}/pull/${prNumber}`);
    }
  }, [initialRepoFilter, initialPrNumber, repos]);

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");

    const trimmed = prUrl.trim();
    if (!trimmed) {
      setError("Paste a GitHub Pull Request URL.");
      return;
    }

    const match = trimmed.match(PR_URL_PATTERN);
    if (!match) {
      setError("Format must look like https://github.com/owner/repo/pull/14");
      return;
    }

    const [, owner, name, number] = match;
    const repo = repos.find(
      (item) =>
        item.owner.toLowerCase() === owner.toLowerCase() &&
        item.name.toLowerCase() === name.toLowerCase()
    );

    onAnalyzePr({
      repo: repo || null,
      owner,
      name,
      prNumber: Number(number),
      prUrl: trimmed,
    });
  };

  return (
    <section className="max-w-4xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-black/15 font-mono-code text-[11px] uppercase tracking-widest text-neutral-600">
        <div className="flex items-center gap-2.5">
          <span className="inline-block w-2 h-2 bg-[#ff6b00]" />
          <span>CONTEXT-AWARE PULL REQUEST ANALYSIS</span>
        </div>
        <span className="flex items-center gap-1.5 text-neutral-800">
          <Layers className="w-3.5 h-3.5 text-[#ff6b00]" />
          AST DIFF + INDEXED REPOSITORY CONTEXT
        </span>
      </div>

      <div className="mt-8 border border-black/20 bg-[#f1f2f4]/85 backdrop-blur-sm">
        <div className="p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-light tracking-tight text-neutral-900">
              Analyze a GitHub Pull Request
            </h1>
            <p className="text-sm text-neutral-600 max-w-2xl leading-relaxed">
              Paste a PR link. CodeLens indexes the repository when needed,
              then reviews the diff with its code context and returns focused
              findings.
            </p>
            {initialRepoFilter && (
              <p className="font-mono-code text-[11px] text-[#ff6b00]">
                ACTIVE REPO CONTEXT: {initialRepoFilter}
              </p>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="flex flex-col sm:flex-row border border-black/45 bg-white focus-within:border-black transition-colors">
              <div className="flex flex-1 items-center">
                <div className="flex items-center pl-4 text-neutral-400">
                  <GitPullRequest className="w-4 h-4 shrink-0" />
                </div>
                <input
                  type="text"
                  value={prUrl}
                  onChange={(event) => {
                    setPrUrl(event.target.value);
                    if (error) setError("");
                  }}
                  disabled={isAnalyzing || reposLoading}
                  placeholder="https://github.com/owner/repo/pull/14"
                  aria-label="GitHub pull request URL"
                  className="flex-1 px-3 py-4 bg-transparent font-mono-code text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none disabled:opacity-60"
                />
              </div>
              <button
                type="submit"
                disabled={isAnalyzing || reposLoading}
                className="px-6 py-4 bg-[#111214] text-white font-mono-code text-xs uppercase tracking-wider hover:bg-[#ff6b00] disabled:bg-neutral-400 transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed shrink-0"
              >
                {isAnalyzing || reposLoading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>
                      {isAnalyzing
                        ? progressMessage || "Preparing review..."
                        : "Loading repos..."}
                    </span>
                  </>
                ) : (
                  <>
                    <span>Review PR</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>

            {error && (
              <p role="alert" className="px-3 py-2 border-l-2 border-[#ff6b00] bg-[#ff6b00]/10 font-mono-code text-xs text-neutral-900">
                {error}
              </p>
            )}
            {reposError && (
              <p role="alert" className="px-3 py-2 border-l-2 border-[#ff6b00] bg-[#ff6b00]/10 font-mono-code text-xs text-neutral-900">
                {reposError}
              </p>
            )}
            {!user && !reposLoading && repos.length > 0 && (
              <p className="font-mono-code text-[10px] text-neutral-500">
                Public cached reviews are available without signing in. New reviews require Google sign-in.
              </p>
            )}
          </form>

        </div>

        <div className="px-6 sm:px-8 py-3 border-t border-black/15 bg-white/50 flex flex-wrap items-center justify-between gap-2 font-mono-code text-[10px] uppercase tracking-wider text-neutral-500">
          <span>PIPELINE: GITHUB DIFF → INDEXED CONTEXT → GROUNDED REVIEW</span>
          <span className="text-neutral-800">PUBLIC GITHUB PRS · INDEX ON DEMAND</span>
        </div>
      </div>
    </section>
  );
}
