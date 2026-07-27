import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Logo } from "../../components/layout/AppLayout";
import { Button } from "../../components/ui";
import { useNotification } from "../../context/NotificationContext";
import { authService } from "../../services/auth.service";
import { Field } from "../PagePrimitives";

export default function VerifyMfaPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { notify } = useNotification();
  const [email, setEmail] = useState(
    location.state?.email || window.sessionStorage.getItem("pending-verification-email") || "",
  );
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const verify = async (event) => {
    event.preventDefault();
    if (!/^\d{6}$/.test(code)) {
      setError("Enter the 6-digit verification code");
      return;
    }
    if (!email.trim()) {
      setError("Enter the email address used during registration");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      await authService.verifyMfa({ email: email.trim(), code });
      notify("Email verified successfully", {
        description: "Your account is active. You can now sign in.",
      });
      window.sessionStorage.removeItem("pending-verification-email");
      navigate("/login", {
        replace: true,
        state: { accountCreated: true },
      });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  };

  const resend = async () => {
    if (!email.trim()) {
      setError("Enter the email address used during registration");
      return;
    }
    try {
      setError("");
      window.sessionStorage.setItem("pending-verification-email", email.trim());
      const response = await authService.resendMfa(email.trim());
      setMessage(response.message);
      notify("Verification code sent", {
        description: "Check your email for the new six-digit code.",
      });
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <div className="auth-page auth-page--verification">
      <div className="auth-brand">
        <Logo />
        <div>
          <p className="eyebrow">Account verification</p>
          <h1>One secure step left.</h1>
          <p>We sent a short-lived verification code to your email address.</p>
        </div>
      </div>
      <main className="auth-form-wrap">
        <form className="auth-form" onSubmit={verify} noValidate>
          <p className="eyebrow">Email verification</p>
          <h2>Enter your 6-digit code</h2>
          <p>Enter the email address used to create your account and the code we sent.</p>
          {error && (
            <p className="field__error" role="alert">
              {error}
            </p>
          )}
          {message && (
            <p className="auth-success" role="status">
              {message}
            </p>
          )}
          <Field label="Registration email">
            <input
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              type="email"
              autoComplete="email"
              placeholder="student@university.edu"
            />
          </Field>
          <Field label="Verification code">
            <input
              value={code}
              onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="000000"
              autoFocus
            />
          </Field>
          <Button type="submit" disabled={submitting || code.length !== 6}>
            {submitting ? "Verifying…" : "Verify account"}
          </Button>
          <button type="button" className="social-button" onClick={resend}>
            Send a new code
          </button>
          <p>
            <Link to="/register">Use a different email address</Link>
          </p>
        </form>
      </main>
    </div>
  );
}
