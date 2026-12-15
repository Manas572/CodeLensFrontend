import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, Trash2 } from "lucide-react";
import Footer from "../Components/Footer";
import Navbar from "../Components/Navbar";
import api from "../lib/api";
import { neon } from "../lib/neon";

export default function Account() {
  const location = useLocation();
  const navigate = useNavigate();
  const { data: session, isPending } = neon.auth.useSession();
  const user = session?.user;
  const [repos, setRepos] = useState([]);
  const [reposLoading, setReposLoading] = useState(true);
  const [reposError, setReposError] = useState("");
  const [deletingRepoId, setDeletingRepoId] = useState(null);
  const [slotsMax, setSlotsMax] = useState(5);

  useEffect(() => {
    if (!isPending && !user) {
      const redirectTo = `${location.pathname}${location.search}`;
      navigate(`/auth/sign-in?redirectTo=${encodeURIComponent(redirectTo)}`, {
        replace: true,
      });
    }
  }, [isPending, location.pathname, location.search, navigate, user]);

  useEffect(() => {
    if (isPending || !user) return undefined;

    const controller = new AbortController();
    api
      .get("/api/repos", { signal: controller.signal })
      .then(({ data }) => {
        if (controller.signal.aborted) return;
        const ownedRepos = Array.isArray(data?.repos)
          ? data.repos.filter((repo) => repo.is_owner)
          : [];
        setRepos(ownedRepos);
        if (Number.isFinite(data?.slots_max)) setSlotsMax(data.slots_max);
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setReposError(
            error.response?.data?.detail || "Could not load your repositories."
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setReposLoading(false);
      });

    return () => controller.abort();
  }, [isPending, user?.id]);

  const handleSignOut = async () => {
    const result = await neon.auth.signOut();
    if (result.error) return;
    navigate("/", { replace: true });
  };

  const handleDeleteRepo = async (repo) => {
    setReposError("");
    setDeletingRepoId(repo.id);
    try {
      await api.delete(`/api/repos/${encodeURIComponent(repo.id)}`);
      setRepos((currentRepos) =>
        currentRepos.filter((currentRepo) => currentRepo.id !== repo.id)
      );
    } catch (error) {
      setReposError(
        error.response?.data?.detail ||
          `Could not remove ${repo.owner}/${repo.name}. Please try again.`
      );
    } finally {
      setDeletingRepoId(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-7xl w-full mx-auto px-5 sm:px-8 py-10 sm:py-14">
        <section className="max-w-4xl mx-auto">
          <div className="pb-4 mb-6 border-b border-black/15 flex items-end justify-between gap-4">
            <p className="font-mono-code text-[11px] uppercase tracking-widest text-[#ff6b00]">
              Account // Settings
            </p>
            <Link to="/workspace" className="inline-flex items-center gap-2 px-4 py-2 bg-[#111214] text-white font-mono-code text-[11px] uppercase tracking-wider hover:bg-[#ff6b00] transition-colors">
              Index repository <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {isPending || !user ? (
            <p className="font-mono-code text-[11px] uppercase tracking-widest text-neutral-500">
              Checking account session...
            </p>
          ) : (
            <div className="border border-black/20 bg-[#f1f2f4]/85 backdrop-blur-sm">
              <div className="px-5 py-4 border-b border-black/10 bg-white/60">
                <h1 className="text-xl font-medium text-neutral-900">Profile</h1>
              </div>
              <dl className="p-5 sm:p-6 space-y-4 text-sm">
                <div>
                  <dt className="font-mono-code text-[11px] uppercase tracking-wider text-neutral-500">Name</dt>
                  <dd className="mt-1 text-neutral-900">{user.name || "Not set"}</dd>
                </div>
                <div>
                  <dt className="font-mono-code text-[11px] uppercase tracking-wider text-neutral-500">Email</dt>
                  <dd className="mt-1 text-neutral-900">{user.email}</dd>
                </div>
                <button onClick={handleSignOut} className="mt-2 px-5 py-3 bg-[#111214] text-white font-mono-code text-xs uppercase tracking-wider hover:bg-[#ff6b00] transition-colors">
                  Sign out
                </button>
              </dl>
            </div>
          )}

          {!isPending && user && (
            <section className="mt-10">
              <div className="pb-3 mb-2 border-b border-black/20 flex items-baseline justify-between gap-4">
                <h2 className="text-xl font-light text-neutral-900">Your repositories</h2>
                <span className="font-mono-code text-[11px] uppercase tracking-wider text-neutral-500">
                  {repos.length}/{slotsMax} slots used
                </span>
              </div>

              {reposError && <p role="alert" className="py-3 text-sm text-red-800">{reposError}</p>}
              {reposLoading ? (
                <p className="py-6 text-sm text-neutral-600">Loading repositories…</p>
              ) : repos.length === 0 ? (
                <div className="py-7 px-5 border border-black/15 bg-white/45">
                  <p className="text-sm text-neutral-700">You haven’t indexed any repositories yet.</p>
                  <Link to="/workspace" className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-neutral-900 underline underline-offset-4 hover:text-[#ff6b00]">
                    Index your first repository <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ) : (
                <div className="divide-y divide-black/15 border-b border-black/15">
                  {repos.map((repo) => (
                    <div key={repo.id} className="py-4 px-3 flex flex-wrap items-center justify-between gap-4">
                      <div className="min-w-0">
                        <p className="font-mono-code text-sm font-medium text-neutral-900 break-all">
                          {repo.owner}/{repo.name}
                        </p>
                        <p className="mt-1 font-mono-code text-[11px] text-neutral-500">
                          {repo.status} · {repo.processed_files}/{repo.total_files} files · {repo.default_branch}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={Boolean(deletingRepoId)}
                        onClick={() => handleDeleteRepo(repo)}
                        className="inline-flex items-center gap-2 px-3 py-2 border border-black/25 text-xs text-neutral-800 hover:border-red-700 hover:text-red-800 disabled:opacity-50 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        {deletingRepoId === repo.id ? "Removing…" : "Remove"}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}
