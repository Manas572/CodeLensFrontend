import React, { useState, useRef, useEffect } from "react";
import {
  GitBranch,
  Send,
  Layers,
  Search,
} from "lucide-react";
import ChatMessage from "./ChatMessage";
import api from "../lib/api";
import { extractApiError } from "../lib/apiError";



const STARTER_PROMPTS = [
  "Walk me through the architecture and main entry points of this repo.",
  "How does database pooling or state management work across modules?",
  "Find the core search or request handler and list all its callers.",
];

export default function ChatWorkspace({
  repo, 
  messages = [],
  isLoading = false,
}) {
  const [input, setInput] = useState("");
  const [retrievalMode, setRetrievalMode] = useState("HYBRID"); 
  const [conversation, setConversation] = useState([]);
  const [requestPending, setRequestPending] = useState(false);
  const [requestError, setRequestError] = useState("");
  const [apiRepoId, setApiRepoId] = useState("");
  const [repoResolving, setRepoResolving] = useState(false);
  const chatMessages = [...messages, ...conversation];
  const busy = isLoading || requestPending || repoResolving;
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages.length, busy]);

  useEffect(() => {
    setConversation([]);
    setRequestError("");
    const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (uuidPattern.test(repo.id || "")) {
      setApiRepoId(repo.id);
      setRepoResolving(false);
      return undefined;
    }

    const controller = new AbortController();
    setApiRepoId("");
    setRepoResolving(true);
    api
      .get("/api/repos", { signal: controller.signal })
      .then(({ data }) => {
        const slug = repo.name?.toLowerCase();
        const match = data?.repos?.find(
          (item) => `${item.owner}/${item.name}`.toLowerCase() === slug
        );
        if (match) setApiRepoId(match.id);
        else setRequestError("This repository is not available from the server.");
        setRepoResolving(false);
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setRequestError(
            extractApiError(error, "Could not resolve this repository.")
          );
          setRepoResolving(false);
        }
      });

    return () => controller.abort();
  }, [repo.id, repo.name]);

  const submitPrompt = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    if (!apiRepoId) {
      if (repoResolving) return;
      setRequestError("This repository is missing its server ID. Please select it again.");
      return;
    }

    const userMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: trimmed,
      mode: retrievalMode,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setConversation((current) => [...current, userMessage]);
    setRequestPending(true);
    setRequestError("");
    setInput("");

    try {
      const { data } = await api.post(
        `/api/repos/${encodeURIComponent(apiRepoId)}/query`,
        { question: trimmed, top_k: 8 }
      );
      setConversation((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: data.answer_markdown,
          mode: retrievalMode,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          sources: (data.citations || []).map((citation) => ({
            symbol: citation.symbol_name,
            file: `${citation.file_path}:${citation.start_line}-${citation.end_line}`,
            nodeType: "Code",
            score: "",
            callers: [],
            githubUrl: citation.github_url,
          })),
        },
      ]);
    } catch (error) {
      setRequestError(
        extractApiError(error, "The repository query failed.")
      );
    } finally {
      setRequestPending(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submitPrompt(input);
    }
  };

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-8 py-6 flex flex-col h-[calc(100vh-4.5rem)]">
      <div className="border border-black/20 bg-[#eceeef]/85 backdrop-blur-sm px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <GitBranch className="w-3.5 h-3.5 text-[#ff6b00] shrink-0" />
              <span className="font-mono-code text-xs sm:text-sm font-medium text-neutral-900 truncate">
                {repo.name}
              </span>
              {repo.isDemo && (
                <span className="px-1.5 py-0.5 border border-[#ff6b00]/40 bg-[#ff6b00]/10 font-mono-code text-[10px] uppercase text-[#ff6b00]">
                  Demo
                </span>
              )}
            </div>
            <p className="font-mono-code text-[10px] text-neutral-500 mt-0.5">
              {repo.chunks ? `${repo.chunks} AST chunks indexed` : "Ready"} ·{" "}
              {repo.stack || "Tree-sitter + pgvector"}
            </p>
          </div>
        </div>

      </div>

      <div className="flex-1 overflow-y-auto py-6 space-y-5 pr-1">
        {chatMessages.length === 0 ? (
          <div className="h-full flex flex-col justify-center max-w-2xl mx-auto space-y-6 py-8">
            <div className="space-y-2">
              <h2 className="text-2xl font-light tracking-tight text-neutral-900">
                Ask anything about{" "}
                <span className="font-mono-code text-xl font-medium">
                  {repo.name}
                </span>
              </h2>
              <p className="text-sm text-neutral-600">
                Answers cite exact AST function boundaries, file lines, and
                cross-file callers pulled via hybrid pgvector + PostgreSQL FTS.
              </p>
            </div>

            <div className="divide-y divide-black/15 border border-black/15 bg-white/60">
              {STARTER_PROMPTS.map((prompt, idx) => (
                <button
                  key={idx}
                  onClick={() => submitPrompt(prompt)}
                  className="w-full text-left px-4 py-3.5 text-sm text-neutral-800 hover:bg-white hover:pl-5 transition-all flex items-center justify-between gap-4 cursor-pointer group"
                >
                  <span>{prompt}</span>
                  <span className="font-mono-code text-[10px] text-neutral-400 group-hover:text-[#ff6b00] shrink-0">
                    0{idx + 1} →
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {chatMessages.map((msg) => (
              <ChatMessage key={msg.id} message={msg} />
            ))}

            {busy && (
              <div className="border border-black/15 bg-white/70 px-5 py-4 flex items-center gap-3 font-mono-code text-xs text-neutral-600">
                <span className="inline-block w-2 h-2 bg-[#ff6b00] animate-pulse" />
                <span>
                  Searching pgvector + FTS chunks and resolving callers...
                </span>
              </div>
            )}
          </>
        )}
        {requestError && (
          <p role="alert" className="border-l-2 border-[#ff6b00] bg-[#ff6b00]/10 px-4 py-3 text-sm text-neutral-800">
            {requestError}
          </p>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="border border-black/35 bg-white/85 backdrop-blur-sm shrink-0">
        <div className="flex items-end gap-2 p-2.5 sm:p-3">
          <textarea
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={`Ask about functions, callers, or architecture in ${repo.name}...`}
            className="flex-1 resize-none bg-transparent px-2 py-1.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none"
          />
          <button
            onClick={() => submitPrompt(input)}
            disabled={!input.trim() || busy || !apiRepoId}
            className="px-4 py-3 bg-[#111214] text-white hover:bg-[#ff6b00] disabled:bg-neutral-300 disabled:text-neutral-500 transition-colors flex items-center gap-2 font-mono-code text-xs uppercase tracking-wider cursor-pointer disabled:cursor-not-allowed shrink-0"
          >
            <span className="hidden sm:inline">Ask</span>
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="px-3.5 py-2 border-t border-black/10 bg-[#eceeef]/70 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setRetrievalMode("HYBRID")}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 font-mono-code text-[10px] uppercase tracking-wider border transition-colors cursor-pointer ${
                retrievalMode === "HYBRID"
                  ? "bg-[#111214] text-white border-[#111214]"
                  : "bg-white/60 text-neutral-700 border-black/15 hover:border-black/40"
              }`}
            >
              <Search className="w-3 h-3" />
              <span>pgvector + FTS</span>
            </button>

            <button
              type="button"
              onClick={() => setRetrievalMode("AST_CALLERS")}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 font-mono-code text-[10px] uppercase tracking-wider border transition-colors cursor-pointer ${
                retrievalMode === "AST_CALLERS"
                  ? "bg-[#111214] text-white border-[#111214]"
                  : "bg-white/60 text-neutral-700 border-black/15 hover:border-black/40"
              }`}
            >
              <Layers className="w-3 h-3" />
              <span>AST + Callers</span>
            </button>
          </div>

          <span className="font-mono-code text-[10px] text-neutral-500 hidden sm:inline">
            ENTER TO SEND · SHIFT+ENTER FOR NEWLINE
          </span>
        </div>
      </div>
    </section>
  );
}
