import { useEffect, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import ChatWorkspace from "../Components/ChatbotUi";
import Navbar from "../Components/Navbar";
import RepoInputBox from "../Components/RepoInputBox";
import api from "../lib/api";
import { neon } from "../lib/neon";

const DEMO_REPOS = [
  {
    id: "demo-codelens",
    name: "Manas572/codelens",
    stack: "FastAPI · Tree-sitter · pgvector",
    chunks: 148,
    isDemo: true,
  },
  {
    id: "demo-django",
    name: "Manas572/basicdjangoproj",
    stack: "Django · Python · PostgreSQL",
    chunks: 94,
    isDemo: true,
  },
  {
    id: "demo-react",
    name: "demo/react-query-mini",
    stack: "React · TypeScript",
    chunks: 112,
    isDemo: true,
  },
];

const REPO_UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const Workspace = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { data: session, isPending } = neon.auth.useSession();
  const user = session?.user ?? null;
  const [savedRepos, setSavedRepos] = useState([]);
  const [savedReposLoading, setSavedReposLoading] = useState(false);
  const [savedReposError, setSavedReposError] = useState("");
  const [selectedRepo, setSelectedRepo] = useState(() => {
    const demoId = searchParams.get("demo");
    return DEMO_REPOS.find((repo) => repo.id === demoId) ?? null;
  });

  useEffect(() => {
    if (isPending) return undefined;
    if (!user) {
      setSavedRepos([]);
      setSavedReposLoading(false);
      setSavedReposError("");
      return undefined;
    }

    const controller = new AbortController();
    setSavedReposLoading(true);
    setSavedReposError("");

    api
      .get("/api/repos", { signal: controller.signal })
      .then(({ data }) => {
        if (controller.signal.aborted) return;
        const ownedRepos = Array.isArray(data?.repos)
          ? data.repos.filter((repo) => repo.is_owner)
          : [];
        setSavedRepos(ownedRepos);
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setSavedReposError(
            error.response?.data?.detail || "Could not load your repositories."
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setSavedReposLoading(false);
      });

    return () => controller.abort();
  }, [isPending, user?.id]);

  useEffect(() => {
    const demoId = searchParams.get("demo");
    if (demoId) {
      const demoRepo = DEMO_REPOS.find((repo) => repo.id === demoId) ?? null;
      setSelectedRepo(demoRepo);
      if (!demoRepo && REPO_UUID_PATTERN.test(demoId)) {
        setSearchParams({ repo: demoId }, { replace: true });
      }
      return undefined;
    }

    const repoId = searchParams.get("repo");
    if (!repoId) {
      setSelectedRepo(null);
      return undefined;
    }

    const isRepoId = REPO_UUID_PATTERN.test(repoId);
    if (selectedRepo?.id === repoId || !isRepoId) return undefined;

    const controller = new AbortController();
    api
      .get(`/api/repos/${encodeURIComponent(repoId)}/status`, {
        signal: controller.signal,
      })
      .then(({ data }) => {
        if (controller.signal.aborted || data.status !== "ready") return;
        setSelectedRepo({
          ...data,
          name: `${data.owner}/${data.name}`,
          stack: `${data.total_files} files · ${data.default_branch}`,
          isDemo: data.is_demo,
        });
      })
      .catch(() => {
        // Keep the repository picker visible if this URL no longer resolves.
      });

    return () => controller.abort();
  }, [searchParams, selectedRepo?.id, setSearchParams]);

  const handleSelectRepo = (repo) => {
    setSelectedRepo(repo);
    const isStaticDemo = repo.isDemo && !REPO_UUID_PATTERN.test(repo.id || "");
    setSearchParams(
      isStaticDemo ? { demo: repo.id } : { repo: repo.id || repo.name },
      { replace: true }
    );
  };

  const handleGoogleSignIn = () => {
    const redirectTo = `${location.pathname}${location.search}`;
    navigate(`/auth/sign-in?redirectTo=${encodeURIComponent(redirectTo)}`);
  };

  return (
    <MotionConfig reducedMotion="user">
      <Navbar />
      <AnimatePresence mode="wait">
        {selectedRepo ? (
          <motion.main
            key="chat"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
          >
            <ChatWorkspace
              repo={selectedRepo}
            />
          </motion.main>
        ) : (
          <motion.main
            key="repo-picker"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
          >
            <RepoInputBox
              user={user}
              savedRepos={savedRepos}
              savedReposLoading={savedReposLoading}
              savedReposError={savedReposError}
              initialUrl={searchParams.get("repo") ?? ""}
              onSelectRepo={handleSelectRepo}
              onGoogleSignIn={handleGoogleSignIn}
            />
          </motion.main>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
};

export default Workspace;
