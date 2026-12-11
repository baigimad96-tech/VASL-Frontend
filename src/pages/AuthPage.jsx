import React, { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";

export default function AuthPage({ mode }) {
  const isSignup = mode === "signup";
  const { user, loading, signIn, signUp } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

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
            <input
              autoComplete={isSignup ? "new-password" : "current-password"}
              minLength={8}
              name="password"
              required
              type="password"
            />
          </label>
          {isSignup && (
            <label>
              Confirm password
              <input
                autoComplete="new-password"
                minLength={8}
                name="password_confirm"
                required
                type="password"
              />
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
