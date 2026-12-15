import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  GitBranch,
  GitPullRequest,
  CornerDownRight,
} from "lucide-react";
import { motion, AnimatePresence, MotionConfig } from "motion/react";
import { neon } from "../lib/neon";
import api from "../lib/api";

const PIPELINE_MODES = [
  { id: "ast", num: "01", label: "AST SPLIT" },
  { id: "hybrid", num: "02", label: "HYBRID RRF" },
  { id: "pr", num: "03", label: "PR IMPACT" },
];

// Crisp architectural easing (fast start, precise deceleration)
const EASE_OUT_EXPO = [0.22, 1, 0.36, 1];

export default function Hero({ user, onGoogleSignIn }) {
  const navigate = useNavigate();
  const [activeMode, setActiveMode] = useState("ast");
  const [repoInput, setRepoInput] = useState("");
  const [repos, setRepos] = useState([]);
  const [reposLoading, setReposLoading] = useState(true);
  const [reposError, setReposError] = useState("");
  const { data: session } = neon.auth.useSession();
  const currentUser = user ?? session?.user ?? null;

  useEffect(() => {
    const controller = new AbortController();

    api
      .get("/api/repos", { signal: controller.signal })
      .then(({ data }) => setRepos(Array.isArray(data?.repos) ? data.repos : []))
      .catch((error) => {
        if (!controller.signal.aborted) {
          setReposError(
            error.response?.data?.detail || "Repositories could not be loaded."
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setReposLoading(false);
      });

    return () => controller.abort();
  }, []);

  const startSignIn = (redirectTo) => {
    if (onGoogleSignIn) {
      onGoogleSignIn();
      return;
    }

    navigate(`/auth/sign-in?redirectTo=${encodeURIComponent(redirectTo)}`);
  };

  const handleIndexSubmit = (e) => {
    e.preventDefault();
    const cleaned = repoInput.trim();
    if (!currentUser) {
      const target = cleaned
        ? `/workspace?repo=${encodeURIComponent(cleaned)}`
        : "/workspace";
      startSignIn(target);
      return;
    }
    if (cleaned) {
      navigate(`/workspace?repo=${encodeURIComponent(cleaned)}`);
    } else {
      navigate("/workspace");
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <main>
        <section className="max-w-7xl mx-auto px-5 sm:px-8 pt-6 pb-24">
          {/* Full-Width Swiss Poster Wordmark */}
          <div className="relative pt-4 pb-6 border-b border-black/15 select-none overflow-hidden">
            <div className="flex items-baseline justify-between">
              <motion.h1
                initial={{ y: "105%", opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
                className="font-display uppercase leading-[0.84] tracking-[-0.015em] text-transparent bg-clip-text bg-gradient-to-b from-[#111214] via-[#222428] to-[#565a62]"
                style={{ fontSize: "clamp(4.4rem, 15.8vw, 14.2rem)" }}
              >
                CODELENS
              </motion.h1>
            </div>
          </div>

          {/* Architectural 12-Col Split with Hard Hairline Divider */}
          <div className="grid grid-cols-1 lg:grid-cols-12 border-b border-black/15">
            {/* LEFT COLUMN: Editorial Thesis + Command Input */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.15, ease: EASE_OUT_EXPO }}
              className="lg:col-span-5 py-10 lg:pr-10 lg:border-r border-black/15 flex flex-col justify-between gap-10"
            >
              <div className="space-y-6">
                <p className="text-2xl sm:text-[26px] font-light tracking-tight text-neutral-900 leading-[1.22]">
                  Read any repository like a compiler — not a bag of text chunks.
                </p>

                <p className="text-sm text-neutral-600 leading-relaxed max-w-md">
                  CodeLens parses source files along real{" "}
                  <span className="text-neutral-900 font-medium">
                    Tree-sitter function &amp; class boundaries
                  </span>
                  , fusing pgvector embeddings with PostgreSQL full-text search to
                  pull cross-file definitions and callers for Q&amp;A and PR
                  reviews.
                </p>
              </div>

              {/* Direct Industrial Repo Input Bar */}
              <div className="space-y-4">
                <form
                  onSubmit={handleIndexSubmit}
                  className="flex flex-col sm:flex-row border border-black/45 bg-white/60 focus-within:border-black transition-colors"
                >
                  <input
                    type="text"
                    value={repoInput}
                    onChange={(e) => setRepoInput(e.target.value)}
                    placeholder="https://github.com/owner/repo"
                    className="flex-1 px-4 py-3.5 bg-transparent font-mono-code text-xs text-neutral-900 placeholder:text-neutral-500 focus:outline-none"
                  />
                  <motion.button
                    type="submit"
                    whileTap={{ scale: 0.98 }}
                    className="px-6 py-3.5 bg-[#111214] text-white text-xs font-mono-code uppercase tracking-wider hover:bg-[#ff6b00] transition-colors flex items-center justify-center gap-2 cursor-pointer shrink-0"
                  >
                    <span>{currentUser ? "Index Repo" : "Sign In & Index"}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </motion.button>
                </form>

                {/* Subtle Orange-Bar Link & Quota Readout */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                  <a
                    href="#demos"
                    className="inline-flex items-center gap-2 pl-3 border-l-2 border-[#ff6b00] text-xs font-medium text-neutral-800 hover:text-black transition-colors group"
                  >
                    <span>Browse available repositories</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </a>

                  <span className="font-mono-code text-[11px] text-neutral-600">
                    QUOTA: <strong className="text-neutral-900">5 REPOS</strong> /
                    GOOGLE ACC
                  </span>
                </div>
              </div>
            </motion.div>

            {/* RIGHT COLUMN: Interactive Engineering Blueprint Instrument */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.25, ease: EASE_OUT_EXPO }}
              className="lg:col-span-7 py-10 lg:pl-10 flex flex-col justify-between gap-6"
            >
              {/* Tactile Mode Switcher Tabs with Sliding Pill */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex border border-black/25 bg-white/40 relative">
                  {PIPELINE_MODES.map((mode) => {
                    const active = activeMode === mode.id;
                    return (
                      <button
                        key={mode.id}
                        onClick={() => setActiveMode(mode.id)}
                        className={`relative px-4 py-2 font-mono-code text-[11px] tracking-wider transition-colors cursor-pointer flex items-center gap-2 ${
                          active
                            ? "text-white"
                            : "text-neutral-700 hover:bg-black/5"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="active-pipeline-tab"
                            transition={{
                              type: "spring",
                              stiffness: 520,
                              damping: 38,
                            }}
                            className="absolute inset-0 bg-[#111214]"
                          />
                        )}
                        <span
                          className={`relative z-10 transition-colors ${
                            active ? "text-[#ff6b00]" : "text-neutral-400"
                          }`}
                        >
                          {mode.num}
                        </span>
                        <span className="relative z-10">{mode.label}</span>
                      </button>
                    );
                  })}
                </div>

                <span className="font-mono-code text-[11px] text-neutral-500 flex items-center gap-1.5">
                  <GitBranch className="w-3.5 h-3.5 text-[#ff6b00]" />
                  {repos[0]
                    ? `${repos[0].owner}/${repos[0].name}`
                    : reposLoading
                      ? "Loading repositories"
                      : "No repository loaded"}
                </span>
              </div>

              {/* Interactive Blueprint Viewport */}
              <div className="border border-black/20 bg-[#eceeef]/90 min-h-[290px] flex flex-col justify-between overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeMode}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
                    className="flex-1"
                  >
                    {activeMode === "ast" && <AstBlueprintView />}
                    {activeMode === "hybrid" && <HybridRrfView />}
                    {activeMode === "pr" && <PrImpactView />}
                  </motion.div>
                </AnimatePresence>

                {/* Bottom Instrument Status Line */}
                <div className="px-5 py-2.5 border-t border-black/15 bg-white/50 flex items-center justify-between font-mono-code text-[10px] uppercase tracking-wider text-neutral-600">
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={activeMode}
                      initial={{ opacity: 0, x: -4 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 4 }}
                      transition={{ duration: 0.18 }}
                    >
                      {activeMode === "ast" &&
                        "PARSER: TREE-SITTER PYTHON · SLIDING-WINDOW FALLBACK READY"}
                      {activeMode === "hybrid" &&
                        "POOL: ASYNCPG (NEON) · RRF K=60 · CROSS-FILE GRAPH"}
                      {activeMode === "pr" &&
                        "DIFF SCOPE: 2 FILES · 3 DOWNSTREAM CALLERS RESOLVED"}
                    </motion.span>
                  </AnimatePresence>
                  <span className="text-[#ff6b00] font-medium flex items-center gap-1.5 shrink-0">
                    <motion.span
                      animate={{ opacity: [1, 0.25, 1] }}
                      transition={{
                        duration: 1.8,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                      className="inline-block w-1.5 h-1.5 rounded-full bg-[#ff6b00]"
                    />
                    LIVE SPEC
                  </span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* BOTTOM SECTION: Swiss Numbered Index Ledger */}
          <div id="demos" className="pt-14">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
              className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-black/25"
            >
              <div>
                <p className="font-mono-code text-[11px] uppercase tracking-widest text-[#ff6b00]">
                  Repository Library
                </p>
                <h2 className="mt-1 text-2xl sm:text-3xl font-light tracking-tight text-neutral-900">
                  Available Repositories
                </h2>
              </div>
              <p className="font-mono-code text-[11px] uppercase tracking-wider text-neutral-600">
                REPOSITORIES AVAILABLE FOR Q&amp;A + PR REVIEW
              </p>
            </motion.div>

            <div className="divide-y divide-black/15 border-b border-black/15">
              {reposLoading ? (
                <motion.p
                  animate={{ opacity: [0.4, 1, 0.4] }}
                  transition={{ duration: 1.4, repeat: Infinity }}
                  className="py-8 text-sm text-neutral-600 font-mono-code"
                >
                  Loading repositories…
                </motion.p>
              ) : reposError ? (
                <p role="alert" className="py-8 text-sm text-neutral-700">
                  {reposError}
                </p>
              ) : repos.length === 0 ? (
                <p className="py-8 text-sm text-neutral-600">
                  No repositories are available yet.
                </p>
              ) : (
                repos.map((repo, index) => (
                  <motion.button
                    key={repo.id}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: 0.4,
                      delay: index * 0.06,
                      ease: EASE_OUT_EXPO,
                    }}
                    whileTap={{ scale: 0.995 }}
                    onClick={() =>
                      navigate(
                        `/workspace?repo=${encodeURIComponent(
                          `https://github.com/${repo.owner}/${repo.name}`
                        )}`
                      )
                    }
                    className="group w-full text-left py-6 px-2 sm:px-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-center hover:bg-white/60 transition-colors cursor-pointer relative"
                  >
                    {/* Left orange hover bar */}
                    <span className="hidden md:block absolute left-0 top-0 bottom-0 w-1 bg-[#ff6b00] scale-y-0 group-hover:scale-y-100 transition-transform origin-top" />

                    {/* Index + Name */}
                    <div className="md:col-span-4 flex items-baseline gap-4">
                      <span className="font-mono-code text-xs text-neutral-400 group-hover:text-[#ff6b00] transition-colors">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <div>
                        <p className="font-mono-code text-sm font-medium text-neutral-900">
                          {repo.owner}/{repo.name}
                        </p>
                        <p className="font-mono-code text-[11px] text-neutral-500 mt-0.5">
                          {repo.default_branch || "Default branch unavailable"}
                        </p>
                      </div>
                    </div>

                    {/* Summary */}
                    <div className="md:col-span-5">
                      <p className="text-sm text-neutral-700 leading-relaxed">
                        {repo.is_demo
                          ? "Pre-indexed demo repository"
                          : "Your indexed repository"}
                      </p>
                    </div>

                    {/* Metadata + Launch Arrow */}
                    <div className="md:col-span-3 flex items-center justify-between md:justify-end gap-5">
                      <div className="md:text-right font-mono-code text-[11px]">
                        <p className="text-neutral-900">
                          {repo.processed_files}/{repo.total_files} files
                        </p>
                        <p className="text-neutral-500">{repo.status}</p>
                      </div>

                      <span className="w-9 h-9 border border-black/25 flex items-center justify-center text-neutral-800 group-hover:bg-[#111214] group-hover:text-white group-hover:border-[#111214] transition-colors shrink-0">
                        <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    </div>
                  </motion.button>
                ))
              )}
            </div>
          </div>
        </section>
      </main>
    </MotionConfig>
  );
}

/* -------------------------------------------------------------------------- */
/* Interactive Right-Pane Blueprint Subviews                                  */
/* -------------------------------------------------------------------------- */

function AstBlueprintView() {
  return (
    <div className="p-5 sm:p-6 space-y-4">
      <div className="flex items-center justify-between font-mono-code text-[11px] text-neutral-600">
        <span>FILE: src/parsers.py</span>
        <motion.span
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, delay: 0.1, ease: EASE_OUT_EXPO }}
          className="px-2 py-0.5 border border-[#ff6b00]/40 text-[#ff6b00] bg-[#ff6b00]/5"
        >
          FUNCTION BOUNDARY LOCKED
        </motion.span>
      </div>

      {/* Visual comparison: Naive Split vs Tree-sitter Bracket */}
      <motion.div
        initial={{ opacity: 0, x: -8 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.35, delay: 0.08, ease: EASE_OUT_EXPO }}
        className="relative pl-4 border-l-2 border-[#ff6b00] bg-white/75 border-y border-r border-black/10 p-4 font-mono-code text-xs leading-relaxed text-neutral-800"
      >
        <div className="flex items-center justify-between text-[10px] text-neutral-500 mb-2">
          <span>NODE: function_definition · lines 42–68</span>
          <span>TOKENS: 186</span>
        </div>
        <pre className="overflow-x-auto">
          <code>{`def extract_ast_chunks(tree, source_bytes: bytes):
    chunks = []
    for node in walk_semantic_nodes(tree.root_node):
        if node.type in ("function_definition", "class_definition"):
            chunks.append(slice_node_with_signature(node, source_bytes))
    return chunks or sliding_window_fallback(source_bytes)`}</code>
        </pre>
      </motion.div>

      {/* Discarded naive chunk indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, delay: 0.22 }}
        className="flex items-center justify-between px-3 py-2 border border-dashed border-black/20 font-mono-code text-[11px] text-neutral-500"
      >
        <span className="line-through">
          Naive 500-char split (cuts mid-function at line 51)
        </span>
        <span className="text-neutral-800">REJECTED</span>
      </motion.div>
    </div>
  );
}

function HybridRrfView() {
  const rows = [
    {
      symbol: "hybrid_retrieve()",
      file: "hybrid_search.py:42",
      vec: 94,
      fts: 88,
      rrf: "0.0324",
    },
    {
      symbol: "build_ts_query()",
      file: "hybrid_search.py:19",
      vec: 71,
      fts: 96,
      rrf: "0.0298",
    },
    {
      symbol: "acquire_pool()",
      file: "db/pool.py:14",
      vec: 82,
      fts: 64,
      rrf: "0.0241",
    },
  ];

  return (
    <div className="p-5 sm:p-6 space-y-4">
      <div className="flex items-center justify-between font-mono-code text-[11px] text-neutral-600">
        <span>HYBRID FUSION MATRIX</span>
        <span>PGVECTOR (COSINE) + POSTGRES FTS</span>
      </div>

      <div className="space-y-3">
        {rows.map((r, idx) => (
          <motion.div
            key={r.symbol}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.3,
              delay: idx * 0.07,
              ease: EASE_OUT_EXPO,
            }}
            className="p-3 bg-white/75 border border-black/10 space-y-2"
          >
            <div className="flex items-center justify-between font-mono-code text-xs">
              <div>
                <span className="font-medium text-neutral-900">{r.symbol}</span>
                <span className="text-neutral-500 ml-2 text-[11px]">
                  {r.file}
                </span>
              </div>
              <span className="text-[#ff6b00] font-medium">RRF {r.rrf}</span>
            </div>

            <div className="grid grid-cols-2 gap-4 font-mono-code text-[10px] text-neutral-600">
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span>pgvector</span>
                  <span>{r.vec}%</span>
                </div>
                <div className="h-1.5 bg-black/10 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${r.vec}%` }}
                    transition={{
                      duration: 0.65,
                      delay: 0.1 + idx * 0.08,
                      ease: EASE_OUT_EXPO,
                    }}
                    className="h-full bg-[#111214]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between">
                  <span>FTS ts_rank</span>
                  <span>{r.fts}%</span>
                </div>
                <div className="h-1.5 bg-black/10 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${r.fts}%` }}
                    transition={{
                      duration: 0.65,
                      delay: 0.16 + idx * 0.08,
                      ease: EASE_OUT_EXPO,
                    }}
                    className="h-full bg-[#ff6b00]"
                  />
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function PrImpactView() {
  return (
    <div className="p-5 sm:p-6 space-y-4">
      <div className="flex items-center justify-between font-mono-code text-[11px] text-neutral-600">
        <span className="flex items-center gap-1.5 text-neutral-900 font-medium">
          <GitPullRequest className="w-3.5 h-3.5 text-[#ff6b00]" />
          PR #14 · refactor asyncpg pool signature
        </span>
        <span>+12 / -4</span>
      </div>

      {/* Minimal Diff Hunk */}
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
        className="border border-black/15 bg-white/80 font-mono-code text-xs overflow-x-auto"
      >
        <div className="px-3 py-1.5 bg-red-500/10 text-red-900 border-b border-black/5">
          - async def hybrid_retrieve(pool, query: str):
        </div>
        <div className="px-3 py-1.5 bg-emerald-600/10 text-emerald-950">
          + async def hybrid_retrieve(pool, repo_id: str, query: str):
        </div>
      </motion.div>

      {/* Cross-File Caller Impact Trace */}
      <div className="space-y-2">
        <p className="font-mono-code text-[10px] uppercase tracking-wider text-neutral-500">
          Affected Cross-File Callers Detected
        </p>
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.32, delay: 0.12, ease: EASE_OUT_EXPO }}
          className="p-3 bg-white/75 border-l-2 border-[#ff6b00] border-y border-r border-black/10 flex items-center justify-between font-mono-code text-xs"
        >
          <span className="flex items-center gap-2 text-neutral-900">
            <CornerDownRight className="w-3.5 h-3.5 text-[#ff6b00]" />
            api/routes/chat.py:104
          </span>
          <span className="text-[11px] text-[#ff6b00]">MISSING repo_id ARG</span>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.32, delay: 0.2, ease: EASE_OUT_EXPO }}
          className="p-3 bg-white/55 border border-black/10 flex items-center justify-between font-mono-code text-xs text-neutral-700"
        >
          <span className="flex items-center gap-2">
            <CornerDownRight className="w-3.5 h-3.5 text-neutral-400" />
            services/pr_analyzer.py:57
          </span>
          <span className="text-[11px] text-neutral-500">UPDATED IN DIFF</span>
        </motion.div>
      </div>
    </div>
  );
}