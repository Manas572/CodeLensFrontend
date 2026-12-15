import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertTriangle, RefreshCw, ArrowLeft, Home } from "lucide-react";
import Navbar from "../Components/Navbar";
import Footer from "../Components/Footer";

export default function ServerError({
  msg = "",
  onRetry = null,
  showLayout = true, // Set false if rendering inside a page that already has Navbar/Footer
  user = null,
  repoCount = 0,
  onGoogleSignIn = () => {},
}) {
  const navigate = useNavigate();

  const errorMessage =
    typeof msg === "string" && msg.trim().length > 0
      ? msg.trim()
      : "Something went wrong.";

  const handleRetry = () => {
    if (typeof onRetry === "function") {
      onRetry();
    } else {
      window.location.reload();
    }
  };

  const content = (
    <section className="max-w-4xl mx-auto px-5 sm:px-8 py-12 sm:py-20 w-full">
      {/* Top Telemetry Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-black/15 font-mono-code text-[11px] uppercase tracking-widest text-neutral-600">
        <div className="flex items-center gap-2.5">
          <span className="inline-block w-2 h-2 bg-[#ff6b00]" />
          <span>SYS // RUNTIME FAULT</span>
        </div>
        <span className="text-neutral-800">REQUEST INTERRUPTED</span>
      </div>

      {/* Condensed Editorial Heading */}
      <div className="pt-5 pb-6 border-b border-black/15 select-none">
        <h1
          className="font-display uppercase leading-[0.86] tracking-[-0.015em] text-transparent bg-clip-text bg-gradient-to-b from-[#111214] via-[#222428] to-[#565a62]"
          style={{ fontSize: "clamp(3.2rem, 10vw, 7.5rem)" }}
        >
          SERVER ERROR
        </h1>
      </div>

      {/* Architectural Diagnostic Card */}
      <div className="mt-8 border border-black/20 border-l-4 border-l-[#ff6b00] bg-[#f1f2f4]/85 backdrop-blur-sm">
        <div className="px-5 sm:px-6 py-3 border-b border-black/10 bg-white/60 flex items-center justify-between font-mono-code text-[11px] uppercase tracking-wider">
          <span className="inline-flex items-center gap-2 text-[#ff6b00] font-medium">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Error Output</span>
          </span>
          <span className="text-neutral-500">CODELENS ENGINE</span>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <p className="font-mono-code text-xs uppercase tracking-wider text-neutral-500">
              Diagnostic Message
            </p>
            <p className="text-lg sm:text-xl font-light text-neutral-900 leading-relaxed break-words">
              {errorMessage}
            </p>
          </div>

          {/* Sharp Industrial Action Buttons */}
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              onClick={handleRetry}
              className="px-6 py-3.5 bg-[#111214] text-white font-mono-code text-xs uppercase tracking-wider hover:bg-[#ff6b00] transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>

            <button
              onClick={() => navigate(-1)}
              className="px-5 py-3.5 border border-black/40 bg-white/60 text-neutral-900 font-mono-code text-xs uppercase tracking-wider hover:border-black hover:bg-white transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Go Back</span>
            </button>

            <Link
              to="/"
              className="px-5 py-3.5 border border-black/20 text-neutral-700 font-mono-code text-xs uppercase tracking-wider hover:border-black/50 hover:text-black transition-colors inline-flex items-center gap-2"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </Link>
          </div>
        </div>

        {/* Bottom Status Line */}
        <div className="px-5 sm:px-6 py-3 border-t border-black/15 bg-white/50 flex flex-wrap items-center justify-between gap-2 font-mono-code text-[10px] uppercase tracking-wider text-neutral-500">
          <span>
            IF THIS PERSISTS, THE BACKEND MAY BE WAKING UP FROM COLD START
          </span>
          <a
            href="https://github.com/Manas572/codelens/issues"
            target="_blank"
            rel="noreferrer"
            className="text-neutral-800 hover:text-[#ff6b00] transition-colors"
          >
            REPORT ISSUE ↗
          </a>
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