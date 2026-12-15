import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, User } from "lucide-react";
import { neon } from "../lib/neon";

const NAV_LINKS = [
  { label: "Workspace", to: "/workspace" },
  { label: "PR Review", to: "/pr" },
  {label: "Account", to: "/account"},
];

export default function Navbar({
  user,
  onGoogleSignIn,
}) {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [failedAvatarUrl, setFailedAvatarUrl] = useState(null);
  const { data: session } = neon.auth.useSession();
  const currentUser = user ?? session?.user ?? null;
  const profileName =
    currentUser?.name?.trim() || currentUser?.email?.split("@")[0] || "Account";
  const showProfileImage =
    Boolean(currentUser?.image) && currentUser.image !== failedAvatarUrl;
  const signInPath = `/auth/sign-in?redirectTo=${encodeURIComponent(
    `${location.pathname}${location.search}`
  )}`;

  const handleSignOut = async () => {
    try {
      await neon.auth.signOut();
      setMobileOpen(false);
    } catch (error) {
      console.error("Unable to sign out:", error);
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-black/10 bg-[#dfe1e3]/75 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-18 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="flex items-center -space-x-1.5">
              <span className="block h-5 w-7 -skew-x-[28deg] rounded-full bg-gradient-to-tr from-[#ff6b00] to-[#ff9b3d] transition-transform group-hover:-translate-x-0.5" />
              <span className="block h-5 w-7 -skew-x-[28deg] rounded-full bg-[#151618] transition-transform group-hover:translate-x-0.5" />
            </div>
            <span className="text-sm font-semibold tracking-tight text-neutral-900">
              CodeLens
            </span>
          </Link>

          <span className="hidden md:block h-4 w-px bg-black/20" />

          <nav className="hidden md:flex items-center gap-7">
            {NAV_LINKS.map((item) => {
              const isActive = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`text-sm transition-colors ${
                    isActive
                      ? "text-black font-medium"
                      : "text-neutral-700 hover:text-black"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="hidden md:flex items-center">
          {currentUser ? (
            <div className="flex items-center gap-2">
              <Link
                to="/account/settings"
                className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium tracking-wide border border-black/40 text-neutral-900 hover:border-black hover:bg-black/5 transition-colors"
              >
                {showProfileImage ? (
                  <img
                    src={currentUser.image}
                    alt=""
                    aria-hidden="true"
                    className="w-4 h-4 rounded-full object-cover"
                    onError={() => setFailedAvatarUrl(currentUser.image)}
                  />
                ) : (
                  <User className="w-3.5 h-3.5" />
                )}
                <span className="whitespace-nowrap" title={profileName}>
                  {profileName}
                </span>
              </Link>
              <button
                onClick={handleSignOut}
                className="px-3 py-2 text-xs text-neutral-700 hover:text-[#ff6b00] transition-colors cursor-pointer"
              >
                Sign out
              </button>
            </div>
          ) : (
            onGoogleSignIn ? (
              <button
                onClick={onGoogleSignIn}
                className="flex items-center gap-2 px-5 py-2.5 text-xs font-medium tracking-wide bg-[#111214] text-white hover:bg-[#ff6b00] transition-colors cursor-pointer"
              >
                <User className="w-3.5 h-3.5" />
                <span>Sign In / Sign Up</span>
              </button>
            ) : (
              <Link
                to={signInPath}
                className="flex items-center gap-2 px-5 py-2.5 text-xs font-medium tracking-wide bg-[#111214] text-white hover:bg-[#ff6b00] transition-colors"
              >
                <User className="w-3.5 h-3.5" />
                <span>Sign In / Sign Up</span>
              </Link>
            )
          )}
        </div>

        {/* Mobile Toggle */}
        <button
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden p-2 text-neutral-900"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-black/10 bg-[#e4e6e8] px-5 py-4 space-y-4">
          <div className="flex flex-col gap-3">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="text-sm text-neutral-800 hover:text-black"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="pt-3 border-t border-black/10">
            {currentUser ? (
              <div className="space-y-2">
                <Link
                  to="/account/settings"
                  onClick={() => setMobileOpen(false)}
                  className="w-full block text-center px-4 py-2.5 text-xs font-medium border border-black/40 text-neutral-900"
                >
                  {profileName}
                </Link>
                <button
                  onClick={handleSignOut}
                  className="w-full px-4 py-2.5 text-xs text-neutral-700 border border-black/15"
                >
                  Sign out
                </button>
              </div>
            ) : (
              onGoogleSignIn ? (
                <button
                  onClick={() => {
                    setMobileOpen(false);
                    onGoogleSignIn();
                  }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium bg-[#111214] text-white"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>Sign In / Sign Up</span>
                </button>
              ) : (
                <Link
                  to={signInPath}
                  onClick={() => setMobileOpen(false)}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium bg-[#111214] text-white"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>Sign In / Sign Up</span>
                </Link>
              )
            )}
          </div>
        </div>
      )}
    </header>
  );
}
