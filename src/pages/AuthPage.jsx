import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";

export default function AuthPage({ mode }) {
  const isSignup = mode === "signup";
  const { user, loading, signIn, signUp } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false);

  if (loading) return <p className="auth-loading">Checking your account…</p>;
  if (user) return <Navigate replace to={user.is_staff ? "/dashboard" : "/"} />;

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    const values = Object.fromEntries(new FormData(event.currentTarget).entries());

    try {
      setSubmitting(true);
      const currentUser = isSignup
        ? await signUp(values)
        : await signIn(values);
      const destination =
        location.state?.from?.pathname ||
        (currentUser.is_staff ? "/dashboard" : "/");
      navigate(destination, { replace: true });
    } catch (requestError) {
      setError(requestError.message || "Unable to complete your request.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="auth-page">
      <div className="auth-panel">
        <span className="eyebrow">{isSignup ? "JOIN VASL" : "WELCOME BACK"}</span>
        <h1>{isSignup ? "Create your account." : "Log in."}</h1>
        <p className="auth-intro">
          {isSignup
            ? "Create an account to stay connected with VASL Designer Lounge."
            : "Sign in to your VASL Designer Lounge account."}
        </p>
        <form className="auth-form" onSubmit={handleSubmit}>
          {isSignup && (
            <label>
              Name
              <input autoComplete="name" maxLength={150} name="name" />
            </label>
          )}
          <label>
            Email address
            <input
              autoComplete="email"
              maxLength={254}
              name="email"
              required
              type="email"
            />
          </label>
          <label>
            Password
            <span className="password-input-wrap">
              <input
                autoComplete={isSignup ? "new-password" : "current-password"}
                minLength={8}
                name="password"
                required
                type={passwordVisible ? "text" : "password"}
              />
              <button
                aria-label={passwordVisible ? "Hide password" : "Show password"}
                aria-pressed={passwordVisible}
                className="password-visibility-toggle"
                onClick={() => setPasswordVisible(!passwordVisible)}
                type="button"
              >
                {passwordVisible ? (
                  <EyeOff aria-hidden="true" size={18} />
                ) : (
                  <Eye aria-hidden="true" size={18} />
                )}
              </button>
            </span>
          </label>
          {isSignup && (
            <label>
              Confirm password
              <span className="password-input-wrap">
                <input
                  autoComplete="new-password"
                  minLength={8}
                  name="password_confirm"
                  required
                  type={confirmPasswordVisible ? "text" : "password"}
                />
                <button
                  aria-label={confirmPasswordVisible ? "Hide confirm password" : "Show confirm password"}
                  aria-pressed={confirmPasswordVisible}
                  className="password-visibility-toggle"
                  onClick={() => setConfirmPasswordVisible(!confirmPasswordVisible)}
                  type="button"
                >
                  {confirmPasswordVisible ? (
                    <EyeOff aria-hidden="true" size={18} />
                  ) : (
                    <Eye aria-hidden="true" size={18} />
                  )}
                </button>
              </span>
            </label>
          )}
          {error && <p className="error-message" role="alert">{error}</p>}
          <button className="button button-dark" disabled={submitting} type="submit">
            {submitting
              ? "Please wait…"
              : isSignup
                ? "Create account"
                : "Log in"}
          </button>
        </form>
        <p className="auth-switch">
          {isSignup ? "Already have an account?" : "New to VASL?"}{" "}
          <Link to={isSignup ? "/login" : "/signup"}>
            {isSignup ? "Log in" : "Create an account"}
          </Link>
        </p>
      </div>
    </section>
  );
}
