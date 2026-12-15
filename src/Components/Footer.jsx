import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Globe } from "lucide-react";

const NAV_LINKS = [
  { label: "Home", to: "/" },
  { label: "Workspace", to: "/workspace" },
  { label: "PR Review", to: "/pr" },
  { label: "Account", to: "/account" },
];

const EXTERNAL_LINKS = [
  {
    label: "Portfolio",
    handle: "portfolio-two-zeta.vercel.app",
    href: "https://portfolio-two-zeta-nh4yycy6wc.vercel.app/",
    icon: "globe",
  },
  {
    label: "GitHub",
    handle: "@Manas572",
    href: "https://github.com/Manas572",
    icon: "github",
  },
  {
    label: "LinkedIn",
    handle: "manas-kumar",
    href: "https://www.linkedin.com/in/manas-kumar-512523326/",
    icon: "linkedin",
  },
];

export default function Footer() {
  return (
    <footer className=" border-t border-black/15 bg-[#d9dbdd]/75 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 border-b border-black/15">
          <div className="md:col-span-5 py-10 md:pr-10 md:border-r border-black/15 flex flex-col justify-between gap-8">
            <div className="space-y-4">
              <Link to="/" className="inline-flex items-center gap-2.5 group">
                <div className="flex items-center -space-x-1.5">
                  <span className="block h-5 w-7 -skew-x-[28deg] rounded-full bg-gradient-to-tr from-[#ff6b00] to-[#ff9b3d] transition-transform group-hover:-translate-x-0.5" />
                  <span className="block h-5 w-7 -skew-x-[28deg] rounded-full bg-[#151618] transition-transform group-hover:translate-x-0.5" />
                </div>
                <span className="text-base font-semibold tracking-tight text-neutral-900">
                  CodeLens
                </span>
              </Link>

              <p className="text-sm text-neutral-600 leading-relaxed max-w-sm">
                Asynchronous GitHub repository RAG and Tree-sitter AST code
                intelligence for grounded Q&amp;A and context-aware PR reviews.
              </p>
            </div>

            <div className="flex flex-wrap gap-2 font-mono-code text-[10px] uppercase tracking-wider text-neutral-700">
              {["FastAPI", "asyncpg", "pgvector", "Tree-sitter", "React"].map(
                (tech) => (
                  <span
                    key={tech}
                    className="px-2 py-1 border border-black/15 bg-white/45"
                  >
                    {tech}
                  </span>
                )
              )}
            </div>
          </div>
          <div className="md:col-span-3 py-10 md:px-8 border-t md:border-t-0 md:border-r border-black/15 space-y-5">
            <p className="font-mono-code text-[11px] uppercase tracking-widest text-neutral-500">
            </p>

            <ul className="space-y-2.5">
              {NAV_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="group inline-flex items-center gap-2 text-sm text-neutral-800 hover:text-black transition-colors"
                  >
                    <span className="w-0 h-0.5 bg-[#ff6b00] group-hover:w-2.5 transition-all" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="md:col-span-4 py-10 md:pl-8 border-t md:border-t-0 border-black/15 space-y-5">
            <p className="font-mono-code text-[11px] uppercase tracking-widest text-neutral-500">
            </p>

            <div className="divide-y divide-black/10 border-y border-black/10">
              {EXTERNAL_LINKS.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-center justify-between py-3 hover:bg-white/50 px-2 -mx-2 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-neutral-700 group-hover:text-[#ff6b00] transition-colors">
                      {item.icon === "globe" && (
                        <Globe className="w-4 h-4 stroke-[1.75]" />
                      )}
                      {item.icon === "github" && (
                        <GithubIcon className="w-4 h-4" />
                      )}
                      {item.icon === "linkedin" && (
                        <LinkedinIcon className="w-4 h-4" />
                      )}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-neutral-900 leading-none">
                        {item.label}
                      </p>
                      <p className="font-mono-code text-[11px] text-neutral-500 mt-1">
                        {item.handle}
                      </p>
                    </div>
                  </div>

                  <ArrowUpRight className="w-4 h-4 text-neutral-400 group-hover:text-black group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

function GithubIcon({ className = "w-4 h-4" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

function LinkedinIcon({ className = "w-4 h-4" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}