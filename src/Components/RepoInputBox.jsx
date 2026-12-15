import React, { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  GitBranch,
  Loader2,
} from "lucide-react";
import api from "../lib/api";
import { extractApiError } from "../lib/apiError";


export default function RepoInputBox({
  user = null,
  savedRepos = [], 
  savedReposLoading = false,
  savedReposError = "",
  isIndexing = false,
  initialUrl = "",
  onIndexRepo = () => {}, 
  onSelectRepo = () => {}, 
  onGoogleSignIn = () => {},
}) {
  const [repoUrl, setRepoUrl] = useState(initialUrl);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const statusPollController = useRef(null);

  useEffect(
    () => () => statusPollController.current?.abort(),
    []
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const trimmed = repoUrl.trim();
    if (!trimmed) {
      setError("Paste a valid public GitHub repository URL.");
      return;
    }
    const strictRepoPattern =
      /^https?:\/\/(www\.)?github\.com\/[\w.-]+\/[\w.-]+?(\.git)?\/?$/i;

    if (!strictRepoPattern.test(trimmed)) {
      if (/^https?:\/\/(www\.)?github\.com\/[\w.-]+\/[\w.-]+\/.+/i.test(trimmed)) {
        setError(
          "Use the repository root URL (https://github.com/owner/repo), not a PR, issue, or file link."
        );
      } else {
        setError("Format must look like https://github.com/owner/repo");
      }
      return;
    }

    if (!/^https?:\/\/(www\.)?github\.com\/[\w.-]+\/[\w.-]+/i.test(trimmed)) {
      setError("Format must look like https://github.com/owner/repo");
      return;
    }

    if (!user) {
      onGoogleSignIn();
      return;
    }

    setSubmitting(true);
    try {
      const controller = new AbortController();
      statusPollController.current?.abort();
      statusPollController.current = controller;

      const { data: indexResult } = await api.post(
        "/api/repos/index",
        { repo: trimmed },
        { signal: controller.signal }
      );
      if (!indexResult.repo_id) {
        throw new Error("The server did not return a repository ID.");
      }

      let readyRepo = null;
      while (!controller.signal.aborted) {
        const { data: status } = await api.get(
          `/api/repos/${encodeURIComponent(indexResult.repo_id)}/status`,
          { signal: controller.signal }
        );

        if (status.status === "ready") {
          readyRepo = status;
          break;
        }
        if (status.status === "failed") {
          throw new Error(
            "Indexing failed while processing repository files. Submit the repository URL again to retry."
          );
        }
        if (status.status !== "indexing") {
          throw new Error(`Repository indexing stopped with status: ${status.status}`);
        }

        setSuccess(
          `Indexing ${status.processed_files}/${status.total_files} files… Chat will open when ready.`
        );
        await new Promise((resolve) => setTimeout(resolve, 5000));
      }

      if (!readyRepo || controller.signal.aborted) return;

      setSuccess(`Repository is ready. ${readyRepo.total_files} files indexed. Opening chat…`);
      onIndexRepo(trimmed, indexResult);
      onSelectRepo({
        ...readyRepo,
        name: `${readyRepo.owner}/${readyRepo.name}`,
        stack: `${readyRepo.total_files} files · ${readyRepo.default_branch}`,
        isDemo: readyRepo.is_demo,
      });
    } catch (requestError) {
      if (requestError.code === "ERR_CANCELED") return;
      setError(
        extractApiError(
          requestError,
          "Repository indexing failed. Please try again."
        )
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="max-w-4xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
      <div className="flex flex-wrap items-center gap-2 pb-4 border-b border-black/15 font-mono-code text-[11px] uppercase tracking-widest text-neutral-600">
        <div className="flex items-center gap-2.5">
          <span className="inline-block w-2 h-2 bg-[#ff6b00]" />
          <span>SELECT OR INDEX REPOSITORY</span>
        </div>
      </div>

      <div className="mt-8 border border-black/20 bg-[#f1f2f4]/85 backdrop-blur-sm">
        <div className="p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-light tracking-tight text-neutral-900">
              Connect a GitHub Repository
            </h1>
            <p className="text-sm text-neutral-600 max-w-2xl leading-relaxed">
              Paste a public repository URL to parse files along{" "}
              <span className="text-neutral-900 font-medium">
                Tree-sitter AST boundaries
              </span>{" "}
              and index embeddings into pgvector for grounded Q&amp;A.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="flex flex-col sm:flex-row border border-black/45 bg-white focus-within:border-black transition-colors">
              <div className="flex items-center pl-4 text-neutral-400">
                <GitBranch className="w-4 h-4 shrink-0" />
              </div>
              <input
                type="text"
                value={repoUrl}
                onChange={(e) => {
                  setRepoUrl(e.target.value);
                  if (error) setError("");
                }}
                disabled={isIndexing || submitting}
                placeholder="https://github.com/Manas572/codelens"
                className="flex-1 px-3 py-4 bg-transparent font-mono-code text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={isIndexing || submitting}
                className="px-6 py-4 bg-[#111214] text-white font-mono-code text-xs uppercase tracking-wider hover:bg-[#ff6b00] disabled:bg-neutral-400 transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed shrink-0"
              >
                {isIndexing || submitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Indexing AST...</span>
                  </>
                ) : (
                  <>
                    <span>{user ? "Index & Chat" : "Sign In to Index"}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>

            {error && (
              <div className="flex items-center justify-between px-3 py-2 border-l-2 border-[#ff6b00] bg-[#ff6b00]/10 font-mono-code text-xs text-neutral-900">
                <span>{error}</span>
              </div>
            )}
            {success && (
              <p role="status" className="px-3 py-2 border-l-2 border-emerald-700 bg-emerald-700/10 font-mono-code text-xs text-neutral-900">
                {success}
              </p>
            )}
          </form>
        </div>

        <div className="px-6 sm:px-8 py-3 border-t border-black/15 bg-white/50 flex flex-wrap items-center justify-between gap-2 font-mono-code text-[10px] uppercase tracking-wider text-neutral-500">
          <span>PIPELINE: GITHUB FETCH → TREE-SITTER AST → PGVECTOR + FTS</span>
          <span className="text-neutral-800">PUBLIC REPOS ONLY</span>
        </div>
      </div>

      {user && (
        <div className="mt-10">
          <div className="flex items-baseline justify-between gap-4 pb-3 border-b border-black/15">
            <p className="font-mono-code text-[11px] uppercase tracking-widest text-neutral-500">
              Your Indexed Repositories
            </p>
            <span className="font-mono-code text-[10px] uppercase tracking-wider text-neutral-500">
              {savedRepos.length} saved
            </span>
          </div>

          {savedReposError && (
            <p role="alert" className="py-3 text-sm text-red-800">
              {savedReposError}
            </p>
          )}
          {savedReposLoading ? (
            <p className="py-6 text-sm text-neutral-600">Loading repositories…</p>
          ) : savedRepos.length === 0 ? (
            <p className="py-6 text-sm text-neutral-600">
              You haven’t indexed any repositories yet.
            </p>
          ) : (
            <div className="divide-y divide-black/15 border-b border-black/15">
              {savedRepos.map((repo) => (
                <button
                  key={repo.id}
                  type="button"
                  disabled={repo.status !== "ready"}
                  onClick={() =>
                    onSelectRepo({
                      ...repo,
                      name: `${repo.owner}/${repo.name}`,
                      stack: `${repo.total_files} files · ${repo.default_branch}`,
                      isDemo: repo.is_demo,
                    })
                  }
                  className="group w-full text-left py-4 px-3 flex items-center justify-between gap-4 hover:bg-white/60 transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <div className="min-w-0">
                    <p className="font-mono-code text-sm font-medium text-neutral-900 break-all">
                      {repo.owner}/{repo.name}
                    </p>
                    <p className="font-mono-code text-[11px] text-neutral-500 mt-0.5">
                      {repo.status} · {repo.processed_files}/{repo.total_files} files · {repo.default_branch}
                    </p>
                  </div>
                  <span className="w-8 h-8 border border-black/20 flex items-center justify-center group-hover:bg-[#111214] group-hover:text-white transition-colors shrink-0">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
