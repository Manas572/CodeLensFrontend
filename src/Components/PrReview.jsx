import { useEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";
import PrInputBox from "./PrInputBox";
import PrReviewReport from "./PrReviewReport";
import { neon } from "../lib/neon";
import api from "../lib/api";
import { extractApiError } from "../lib/apiError";

const pause = (milliseconds, signal) =>
  new Promise((resolve) => {
    const finish = () => {
      clearTimeout(timeoutId);
      signal.removeEventListener("abort", finish);
      resolve();
    };
    const timeoutId = setTimeout(finish, milliseconds);
    signal.addEventListener("abort", finish, { once: true });
  });

export const PrReview = ({ user, repoCount = 0, onGoogleSignIn }) => {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { data: session, isPending } = neon.auth.useSession();
  const currentUser = user ?? session?.user ?? null;
  const [repos, setRepos] = useState([]);
  const [reposLoading, setReposLoading] = useState(true);
  const [reposError, setReposError] = useState("");
  const [activeReport, setActiveReport] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [requestError, setRequestError] = useState("");
  const [requestStatus, setRequestStatus] = useState("");
  const requestController = useRef(null);

  useEffect(
    () => () => requestController.current?.abort(),
    []
  );

  useEffect(() => {
    if (isPending) return undefined;
    const controller = new AbortController();
    setReposLoading(true);
    setReposError("");
    api
      .get("/api/repos", { signal: controller.signal })
      .then(({ data }) => {
        if (controller.signal.aborted) return;
        setRepos(Array.isArray(data?.repos) ? data.repos : []);
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setReposError(extractApiError(error, "Could not load your repositories."));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setReposLoading(false);
      });

    return () => controller.abort();
  }, [isPending, currentUser?.id]);

  const handleGoogleSignIn = (returnTo) => {
    if (onGoogleSignIn) {
      onGoogleSignIn(returnTo);
      return;
    }

    const redirectTo = returnTo || `${location.pathname}${location.search}`;
    navigate(`/auth/sign-in?redirectTo=${encodeURIComponent(redirectTo)}`);
  };

  const waitForRepoReady = async (repoId, signal, repoSlug) => {
    const deadline = Date.now() + 15 * 60 * 1000;

    while (!signal.aborted && Date.now() < deadline) {
      const { data: status } = await api.get(
        `/api/repos/${encodeURIComponent(repoId)}/status`,
        { signal }
      );

      if (status.status === "ready") return status;
      if (status.status === "failed") {
        throw new Error(
          `Indexing ${repoSlug} failed. Retry the review to start indexing again.`
        );
      }
      if (status.status !== "indexing") {
        throw new Error(`Repository indexing stopped with status: ${status.status}`);
      }

      setRequestStatus(
        `Indexing ${repoSlug} · ${status.processed_files}/${status.total_files} files`
      );
      await pause(4000, signal);
    }

    if (!signal.aborted) {
      throw new Error(`Indexing ${repoSlug} is taking too long. Retry the review shortly.`);
    }
    return null;
  };

  const handleAnalyzePr = async (
    { repo: initialRepo, owner, name, prNumber, prUrl },
    forceRefresh = false
  ) => {
    if (isAnalyzing) return;

    if (!initialRepo && !currentUser) {
      const returnTo = `/pr?repo=${encodeURIComponent(`${owner}/${name}`)}&pr=${prNumber}`;
      handleGoogleSignIn(returnTo);
      return;
    }

    requestController.current?.abort();
    const controller = new AbortController();
    requestController.current = controller;
    setIsAnalyzing(true);
    setRequestError("");
    setRequestStatus("Preparing review...");

    try {
      let repo = initialRepo;
      const repoSlug = `${owner}/${name}`;

      if (!repo || (repo.status !== "ready" && repo.status !== "indexing")) {
        if (!currentUser) {
          const returnTo = `/pr?repo=${encodeURIComponent(repoSlug)}&pr=${prNumber}`;
          handleGoogleSignIn(returnTo);
          return;
        }

        setRequestStatus(`Indexing ${repoSlug}...`);
        const { data: indexResult } = await api.post(
          "/api/repos/index",
          { repo: repoSlug ,allow_empty:true},
          { signal: controller.signal }
        );
        if (!indexResult.repo_id) {
          throw new Error("The server did not return a repository ID for indexing.");
        }
        repo = await waitForRepoReady(indexResult.repo_id, controller.signal, repoSlug);
        if (!repo) return;
      } else if (repo.status === "indexing") {
        setRequestStatus(`Waiting for ${repoSlug} to finish indexing...`);
        repo = await waitForRepoReady(repo.id, controller.signal, repoSlug);
        if (!repo) return;
      }

      setRequestStatus("Reviewing PR diff and preparing findings...");
      const { data } = await api.post(
        `/api/repos/${encodeURIComponent(repo.id)}/review-pr`,
        { pr_number: prNumber, force_refresh: forceRefresh },
        { signal: controller.signal }
      );

      setRepos((currentRepos) => {
        const existingIndex = currentRepos.findIndex((item) => item.id === repo.id);
        if (existingIndex < 0) return [repo, ...currentRepos];
        return currentRepos.map((item) => (item.id === repo.id ? repo : item));
      });

      setActiveReport({
        ...data,
        repoId: repo.id,
        repo: `${repo.owner}/${repo.name}`,
        repoDetails: repo,
        prUrl,
        isDemo: Boolean(repo.is_demo),
      });
    } catch (error) {
      if (controller.signal.aborted || error.code === "ERR_CANCELED") return;
      if (error.response?.status === 401 && !currentUser) {
        const returnTo = `/pr?repo=${encodeURIComponent(`${owner}/${name}`)}&pr=${prNumber}`;
        handleGoogleSignIn(returnTo);
        return;
      }

      setRequestError(extractApiError(error, "The pull request review failed."));
    } finally {
      if (!controller.signal.aborted) {
        setIsAnalyzing(false);
        setRequestStatus("");
      }
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col">
        <Navbar
          user={currentUser}
          repoCount={repoCount}
          onGoogleSignIn={() => handleGoogleSignIn()}
        />

        <main className="flex-1">
          <AnimatePresence mode="wait">
            {activeReport ? (
              <motion.div
                key="report"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: "easeOut" }}
              >
                <PrReviewReport
                  report={activeReport}
                  onBack={() => setActiveReport(null)}
                  canRefresh={Boolean(currentUser)}
                  isRefreshing={isAnalyzing}
                  onRefresh={() =>
                    handleAnalyzePr(
                      {
                        repo: activeReport.repoDetails,
                        owner: activeReport.repoDetails.owner,
                        name: activeReport.repoDetails.name,
                        prNumber: activeReport.pr_number,
                        prUrl: activeReport.prUrl,
                      },
                      true
                    )
                  }
                />
              </motion.div>
            ) : (
              <motion.div
                key="pr-input"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: "easeOut" }}
              >
                <PrInputBox
                  user={currentUser}
                  repos={repos}
                  reposLoading={reposLoading || isPending}
                  reposError={reposError}
                  initialRepoFilter={searchParams.get("repo") || ""}
                  initialPrNumber={searchParams.get("pr") || ""}
                  isAnalyzing={isAnalyzing}
                  progressMessage={requestStatus}
                  onAnalyzePr={handleAnalyzePr}
                />
                {requestError && (
                  <p role="alert" className="max-w-4xl mx-auto -mt-8 mb-10 px-4 py-3 border-l-2 border-[#ff6b00] bg-[#ff6b00]/10 text-sm text-neutral-800">
                    {requestError}
                  </p>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <Footer />
      </div>
    </MotionConfig>
  );
};
