import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { neon } from "../lib/neon";
import Footer from "../Components/Footer";
import Navbar from "../Components/Navbar";

export default function Auth() {
  const { pathname = "sign-in" } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const isSignUp = pathname === "sign-up";
  const isVerificationPage = pathname === "verify-email";
  const [name, setName] = useState("");
  const [email, setEmail] = useState(
    () =>
      location.state?.email ||
      sessionStorage.getItem("codelens-pending-verification-email") ||
      ""
  );
  const [password, setPassword] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(location.state?.error || "");
  const [notice, setNotice] = useState(location.state?.notice || "");

  const redirectTo = new URLSearchParams(location.search).get("redirectTo") || "/";

  const handleSubmit = async (event) => {
    event.preventDefault();
    setPending(true);
    setError("");
    setNotice("");

    try {
      if (isVerificationPage) {
        const result = await neon.auth.emailOtp.verifyEmail({
          email: email.trim(),
          otp: verificationCode.trim(),
        });
        if (result.error) throw result.error;
        const sessionResult = await neon.auth.getSession();
        if (sessionResult.error) throw sessionResult.error;
        sessionStorage.removeItem("codelens-pending-verification-email");
        if (!sessionResult.data?.session) {
          const verifiedNotice = "Email verified. Sign in with your password to continue.";
          setNotice(verifiedNotice);
          navigate(
            `/auth/sign-in?redirectTo=${encodeURIComponent(redirectTo)}`,
            { replace: true, state: { email: email.trim(), notice: verifiedNotice } }
          );
          return;
        }
        navigate(redirectTo, { replace: true });
        return;
      }

      if (isSignUp) {
        const result = await neon.auth.signUp.email({
          name: name.trim(),
          email: email.trim(),
          password,
        });
        if (result.error) throw result.error;
        sessionStorage.setItem("codelens-pending-verification-email", email.trim());
        let sendError = "";
        try {
          const otpResult = await neon.auth.emailOtp.sendVerificationOtp({
            email: email.trim(),
            type: "email-verification",
          });
          if (otpResult.error) throw otpResult.error;
        } catch (otpError) {
          sendError = otpError?.message || "We could not send the verification code. Use Resend code to try again.";
        }
        navigate(
          `/auth/verify-email?redirectTo=${encodeURIComponent(redirectTo)}`,
          {
            replace: true,
            state: {
              email: email.trim(),
              error: sendError,
              notice: sendError ? "" : `A verification code was sent to ${email.trim()}.`,
            },
          }
        );
        if (sendError) setError(sendError);
        else setNotice(`A verification code was sent to ${email.trim()}.`);
        return;
      }

      const result = await neon.auth.signIn.email({
        email: email.trim(),
        password,
      });
      if (result.error) throw result.error;
      navigate(redirectTo, { replace: true });
    } catch (authError) {
      setError(authError?.message || "Authentication failed. Please try again.");
    } finally {
      setPending(false);
    }
  };

  const handleResendCode = async () => {
    setPending(true);
    setError("");
    setNotice("");
    try {
      const result = await neon.auth.emailOtp.sendVerificationOtp({
        email: email.trim(),
        type: "email-verification",
      });
      if (result.error) throw result.error;
      setNotice(`A new verification code was sent to ${email.trim()}.`);
    } catch (authError) {
      setError(authError?.message || "Could not resend the verification code.");
    } finally {
      setPending(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setPending(true);
    setError("");
    try {
      const result = await neon.auth.signIn.social({
        provider: "google",
        callbackURL: redirectTo,
      });
      if (result.error) throw result.error;
    } catch (authError) {
      setError(authError?.message || "Google sign-in could not be started.");
      setPending(false);
    }
  };

  const returnToSignup = () => {
    setVerificationCode("");
    setError("");
    setNotice("");
    navigate(
      `/auth/sign-up?redirectTo=${encodeURIComponent(redirectTo)}`,
      { state: { email: email.trim() } }
    );
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-7xl w-full mx-auto px-5 sm:px-8 py-10 sm:py-14">
        <section className="max-w-md mx-auto">
          <p className="pb-3 mb-5 border-b border-black/15 font-mono-code text-[11px] uppercase tracking-widest text-[#ff6b00]">
            CodeLens // Account Access
          </p>
          <div className="border border-black/20 bg-[#f1f2f4]/85 backdrop-blur-sm">
            <div className="px-5 py-4 border-b border-black/10 bg-white/60">
              <h1 className="text-xl font-medium text-neutral-900">
                {isVerificationPage
                  ? "Verify your email"
                  : isSignUp
                    ? "Create your account"
                    : "Sign in to CodeLens"}
              </h1>
              <p className="mt-1 text-sm text-neutral-600">
                {isVerificationPage
                  ? `Enter the six-digit code sent to ${email}.`
                  : isSignUp
                    ? "Start indexing and reviewing repositories."
                    : "Continue to your repositories and reviews."}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4">
              {!isVerificationPage && isSignUp && (
                <label className="block space-y-1.5">
                  <span className="font-mono-code text-[11px] uppercase tracking-wider text-neutral-600">
                    Name
                  </span>
                  <input
                    required
                    autoComplete="name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    className="w-full border border-black/25 bg-white/70 px-3 py-2.5 text-sm text-neutral-900 focus:outline-none focus:border-black"
                  />
                </label>
              )}

              {isVerificationPage ? (
                <div className="space-y-1.5">
                  <span className="font-mono-code text-[11px] uppercase tracking-wider text-neutral-600">
                    Email
                  </span>
                  <p className="w-full border border-black/15 bg-[#eceeef]/70 px-3 py-2.5 text-sm text-neutral-700">
                    {email}
                  </p>
                </div>
              ) : (
                <label className="block space-y-1.5">
                  <span className="font-mono-code text-[11px] uppercase tracking-wider text-neutral-600">
                    Email
                  </span>
                  <input
                    required
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className="w-full border border-black/25 bg-white/70 px-3 py-2.5 text-sm text-neutral-900 focus:outline-none focus:border-black"
                  />
                </label>
              )}

              {isVerificationPage ? (
                <label className="block space-y-1.5">
                  <span className="font-mono-code text-[11px] uppercase tracking-wider text-neutral-600">
                    Verification code
                  </span>
                  <input
                    required
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    pattern="[0-9]{6}"
                    minLength={6}
                    maxLength={6}
                    value={verificationCode}
                    onChange={(event) => {
                      setVerificationCode(event.target.value.replace(/\D/g, "").slice(0, 6));
                      setError("");
                    }}
                    aria-label="Six-digit email verification code"
                    className="w-full border border-black/25 bg-white/70 px-3 py-3 text-center font-mono-code text-xl tracking-[0.5em] text-neutral-900 focus:outline-none focus:border-black"
                  />
                </label>
              ) : (
                <label className="block space-y-1.5">
                  <span className="font-mono-code text-[11px] uppercase tracking-wider text-neutral-600">
                    Password
                  </span>
                  <input
                    required
                    type="password"
                    autoComplete={isSignUp ? "new-password" : "current-password"}
                    minLength={isSignUp ? 8 : undefined}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className="w-full border border-black/25 bg-white/70 px-3 py-2.5 text-sm text-neutral-900 focus:outline-none focus:border-black"
                  />
                </label>
              )}

              {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
              {notice && <p role="status" className="text-sm text-emerald-800">{notice}</p>}

              <button
                disabled={pending}
                className="w-full px-5 py-3 bg-[#111214] text-white font-mono-code text-xs uppercase tracking-wider hover:bg-[#ff6b00] disabled:opacity-60 transition-colors"
              >
                {pending
                  ? "Please wait…"
                  : isVerificationPage
                    ? "Verify email"
                    : isSignUp
                      ? "Create account"
                      : "Sign in"}
              </button>

              {isVerificationPage ? (
                <div className="flex items-center justify-between gap-3 text-sm">
                  <button
                    type="button"
                    disabled={pending}
                    onClick={returnToSignup}
                    className="text-neutral-600 underline underline-offset-4 hover:text-neutral-900 disabled:opacity-60"
                  >
                    Change email
                  </button>
                  <button
                    type="button"
                    disabled={pending}
                    onClick={handleResendCode}
                    className="font-medium text-neutral-900 underline underline-offset-4 disabled:opacity-60"
                  >
                    Resend code
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-3 text-[11px] font-mono-code uppercase tracking-wider text-neutral-500">
                    <span className="h-px flex-1 bg-black/15" />or<span className="h-px flex-1 bg-black/15" />
                  </div>
                  <button
                    type="button"
                    disabled={pending}
                    onClick={handleGoogleSignIn}
                    className="w-full px-5 py-3 border border-black/30 bg-white/60 text-neutral-900 font-mono-code text-xs uppercase tracking-wider hover:bg-white disabled:opacity-60 transition-colors"
                  >
                    Continue with Google
                  </button>
                </>
              )}

              {!isVerificationPage && (
                <p className="text-sm text-center text-neutral-600">
                  {isSignUp ? "Already have an account? " : "New to CodeLens? "}
                  <Link
                    className="font-medium text-neutral-900 underline underline-offset-4"
                    to={`/auth/${isSignUp ? "sign-in" : "sign-up"}${location.search}`}
                  >
                    {isSignUp ? "Sign in" : "Create an account"}
                  </Link>
                </p>
              )}
            </form>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
