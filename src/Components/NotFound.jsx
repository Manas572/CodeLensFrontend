import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  Home,
  Search,
  GitPullRequest,
} from "lucide-react";
import Navbar from "../Components/Navbar";
import Footer from "../Components/Footer";

const QUICK_ROUTES = [
  {
    index: "01",
    label: "Workspace",
    desc: "Index a GitHub repo or open codebase Q&A",
    to: "/workspace",
    icon: "search",
  },
  {
    index: "02",
    label: "PR Review",
    desc: "Run AST diff & cross-file caller analysis",
    to: "/pr",
    icon: "pr",
  },
];

export default function NotFound({
  showLayout = true,
  user = null,
  repoCount = 0,
  onGoogleSignIn = () => {},
}) {
  const location = useLocation();
  const navigate = useNavigate();

  const content = (
    <section className="max-w-4xl mx-auto px-5 sm:px-8 py-12 sm:py-20 w-full">
      {/* Top Telemetry Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-black/15 font-mono-code text-[11px] uppercase tracking-widest text-neutral-600">
        <div className="flex items-center gap-2.5">
          <span className="inline-block w-2 h-2 bg-[#ff6b00]" />
          <span>SYS // ROUTE RESOLUTION FAILED</span>
        </div>
        <span className="text-neutral-800">HTTP 404</span>
      </div>

      {/* Massive Condensed Editorial Wordmark */}
      <div className="pt-5 pb-6 border-b border-black/15 select-none flex items-baseline justify-between gap-4">
        <h1
          className="font-display uppercase leading-[0.86] tracking-[-0.015em] text-transparent bg-clip-text bg-gradient-to-b from-[#111214] via-[#222428] to-[#565a62]"
          style={{ fontSize: "clamp(3.6rem, 11.5vw, 8.5rem)" }}
        >
          404 NOT FOUND
        </h1>
        <span className="hidden sm:block font-mono-code text-xs text-neutral-600 self-start pt-2">
          UNRESOLVED PATH
        </span>
      </div>

      {/* Main Architectural Card */}
      <div className="mt-8 border border-black/20 border-l-4 border-l-[#ff6b00] bg-[#f1f2f4]/85 backdrop-blur-sm">
        <div className="px-5 sm:px-6 py-3 border-b border-black/10 bg-white/60 flex flex-wrap items-center justify-between gap-2 font-mono-code text-[11px]">
          <span className="text-neutral-500 uppercase tracking-wider">
            Requested Path
          </span>
          <span className="text-neutral-900 font-medium break-all">
            {location.pathname}
          </span>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <p className="text-xl sm:text-2xl font-light tracking-tight text-neutral-900 leading-snug">
              This route does not exist in CodeLens.
            </p>
            <p className="text-sm text-neutral-600 leading-relaxed max-w-xl">
              The URL may have been mistyped, moved, or point to a repository
              session that is no longer available.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              to="/"
              className="px-6 py-3.5 bg-[#111214] text-white font-mono-code text-xs uppercase tracking-wider hover:bg-[#ff6b00] transition-colors inline-flex items-center gap-2"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Return Home</span>
            </Link>

            <button
              onClick={() => navigate(-1)}
              className="px-5 py-3.5 border border-black/40 bg-white/60 text-neutral-900 font-mono-code text-xs uppercase tracking-wider hover:border-black hover:bg-white transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Go Back</span>
            </button>
          </div>
        </div>

        {/* Valid Routes Ledger */}
        <div className="border-t border-black/15 divide-y divide-black/10 bg-white/45">
          {QUICK_ROUTES.map((route) => (
            <Link
              key={route.to}
              to={route.to}
              className="group px-5 sm:px-6 py-4 flex items-center justify-between gap-4 hover:bg-white/80 transition-colors"
            >
              <div className="flex items-center gap-4 min-w-0">
                <span className="font-mono-code text-[11px] text-neutral-400 group-hover:text-[#ff6b00] transition-colors">
                  {route.index}
                </span>
                <div className="min-w-0">
                  <p className="font-mono-code text-xs font-medium text-neutral-900 flex items-center gap-2">
                    {route.icon === "search" && (
                      <Search className="w-3.5 h-3.5 text-[#ff6b00]" />
                    )}
                    {route.icon === "pr" && (
                      <GitPullRequest className="w-3.5 h-3.5 text-[#ff6b00]" />
                    )}
                    <span>{route.label}</span>
                  </p>
                  <p className="text-xs text-neutral-600 mt-0.5 truncate">
                    {route.desc}
                  </p>
                </div>
              </div>

              <ArrowUpRight className="w-4 h-4 text-neutral-400 group-hover:text-black group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );

  if (!showLayout) {
    return content;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        user={user}
        repoCount={repoCount}
        onGoogleSignIn={onGoogleSignIn}
      />
      <main className="flex-1 flex items-center">{content}</main>
      <Footer />
    </div>
  );
}