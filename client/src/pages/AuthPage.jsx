/* eslint-disable no-unused-vars */
import { useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { Logo } from "../components/layout/AppLayout";
import Navbar from "../components/layout/Navbar";
import ShareNoteModal from "../components/notes/ShareNoteModal";
import ConfirmationDialog from "../components/ui/ConfirmationDialog";
import { Avatar, Badge, Button, EmptyState, Icon } from "../components/ui";
import { activities, notes, users } from "../constants/mockData";
import { useAuth } from "../context/AuthContext";
import { useNotification } from "../context/NotificationContext";
import { loginSchema, noteSchema, profileSchema, registerSchema } from "../validations/schemas";
import { zodFormResolver } from "../validations/zodFormResolver";
import { Field } from "./PagePrimitives";
export default function AuthPage({ register = false }) {
  const schema = register ? registerSchema : loginSchema;
  const { login, register: createAccount, requestPasswordless, verifyPasswordless } = useAuth();
  const { notify } = useNotification();
  const navigate = useNavigate();
  const location = useLocation();
  const [show, setShow] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [passwordless, setPasswordless] = useState(false);
  const [signInCode, setSignInCode] = useState("");
  const [codeRequested, setCodeRequested] = useState(false);
  const {
    register: bind,
    handleSubmit,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodFormResolver(schema),
    defaultValues: register
      ? { name: "", email: "", password: "", confirmPassword: "", terms: false }
      : { email: "", password: "", remember: true },
  });
  const password = useWatch({ control, name: "password" }) || "";
  const passwordRequirements = [
    ["At least 12 characters", password.length >= 12],
    ["One uppercase letter", /[A-Z]/.test(password)],
    ["One lowercase letter", /[a-z]/.test(password)],
    ["One number", /\d/.test(password)],
    ["One special symbol", /[^A-Za-z0-9]/.test(password)],
  ];
  const submit = async (data) => {
    try {
      setSubmitError("");
      if (register) {
        const result = await createAccount(data);
        notify("Account created", {
          description: "A verification code was sent to your email.",
        });
        window.sessionStorage.setItem("pending-verification-email", result.email);
        navigate("/verify-email", {
          replace: true,
          state: { email: result.email },
        });
      } else if (passwordless && !codeRequested) {
        await requestPasswordless(data.email);
        setCodeRequested(true);
        notify("Sign-in code requested", {
          description: "Check your email for a six-digit code.",
        });
      } else if (passwordless) {
        const authenticatedUser = await verifyPasswordless({
          email: data.email,
          code: signInCode,
        });
        notify(`Welcome back, ${authenticatedUser.fullName}`);
        navigate(authenticatedUser.role === "ADMIN" ? "/admin" : "/dashboard", {
          replace: true,
        });
      } else {
        const authenticatedUser = await login(data);
        notify(`Welcome back, ${authenticatedUser.fullName}`, {
          description: "You signed in successfully.",
        });
        navigate(authenticatedUser.role === "ADMIN" ? "/admin" : "/dashboard", {
          replace: true,
        });
      }
    } catch (error) {
      setSubmitError(error.message);
    }
  };
  return (
    <div className="auth-shell">
      <Navbar />
      <div className="auth-page">
        <div className="auth-brand">
          <Logo />
          <div>
            <Badge tone="blue">Secure workspace</Badge>
            <h1>{register ? "Build your knowledge base." : "Welcome back."}</h1>
            <p>
              {register
                ? "Join a focused community of students organizing their best work."
                : "Your notes are right where you left them—organized, private, and ready."}
            </p>
            {submitError && (
              <p className="field__error" role="alert">
                {submitError}
              </p>
            )}
            {!register && location.state?.accountCreated && (
              <p className="auth-success" role="status">
                Account created successfully. Sign in to continue.
              </p>
            )}
          </div>
        </div>
        <main className="auth-form-wrap">
          <div className="auth-mobile-logo">
            <Logo />
          </div>
          <form className="auth-form" onSubmit={handleSubmit(submit)} noValidate>
            <p className="eyebrow">{register ? "Get started" : "Sign in"}</p>
            <h2>{register ? "Create your account" : "Continue to SecureNote"}</h2>
            <p>
              {register ? "Already have an account?" : "New to SecureNote?"}{" "}
              <Link to={register ? "/login" : "/register"}>
                {register ? "Sign in" : "Create an account"}
              </Link>
            </p>
            {register && (
              <Field label="Full name" error={errors.name}>
                <input
                  {...bind("name")}
                  placeholder="Enter your full academic name"
                  autoComplete="name"
                />
              </Field>
            )}
            <Field label="Email address" error={errors.email}>
              <input
                {...bind("email")}
                type="email"
                placeholder="student@university.edu"
                autoComplete="email"
              />
            </Field>
            {!passwordless && (
              <Field label="Password" error={errors.password}>
                <div className="password-input">
                  <input
                    {...bind("password")}
                    type={show ? "text" : "password"}
                    placeholder={
                      register ? "Create a strong academic password" : "Enter your password"
                    }
                    autoComplete={register ? "new-password" : "current-password"}
                  />
                  <button
                    type="button"
                    onClick={() => setShow(!show)}
                    aria-label={show ? "Hide password" : "Show password"}
                  >
                    {show ? "Hide" : "Show"}
                  </button>
                </div>
              </Field>
            )}
            {!register && passwordless && codeRequested && (
              <Field label="Six-digit sign-in code">
                <input
                  value={signInCode}
                  onChange={(event) =>
                    setSignInCode(event.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  inputMode="numeric"
                  placeholder="Enter the code from your email"
                  autoComplete="one-time-code"
                  required
                />
              </Field>
            )}
            {register && (
              <>
                <div className="password-requirements" aria-live="polite">
                  <p>Your password must include:</p>
                  <ul>
                    {passwordRequirements.map(([label, fulfilled]) => (
                      <li className={fulfilled ? "fulfilled" : ""} key={label}>
                        <span aria-hidden="true">{fulfilled ? "✓" : "○"}</span>
                        {label}
                      </li>
                    ))}
                  </ul>
                </div>
                <Field label="Confirm password" error={errors.confirmPassword}>
                  <input
                    {...bind("confirmPassword")}
                    type="password"
                    placeholder="Confirm your secure password"
                    autoComplete="new-password"
                  />
                </Field>
              </>
            )}
            <div className="form-row">
              <label className="check">
                <input type="checkbox" {...bind(register ? "terms" : "remember")} />
                {register ? (
                  <span>
                    I agree to the <a href="#">Terms</a> and <a href="#">Privacy Policy</a>
                  </span>
                ) : (
                  <span>Remember me</span>
                )}
              </label>
              {!register && <Link to="/verify-email">Verify pending account</Link>}
            </div>
            {errors.terms && <small className="field__error">{errors.terms.message}</small>}
            <Button type="submit" disabled={isSubmitting}>
              {register
                ? "Create account"
                : passwordless && !codeRequested
                  ? "Email me a sign-in code"
                  : "Sign in securely"}{" "}
              <Icon name="arrow" />
            </Button>
            {!register && (
              <button
                type="button"
                className="social-button"
                onClick={() => {
                  setPasswordless((current) => {
                    setValue("password", current ? "" : "passwordless");
                    return !current;
                  });
                  setCodeRequested(false);
                  setSignInCode("");
                  setSubmitError("");
                }}
              >
                {passwordless ? "Use my password instead" : "Sign in without a password"}
              </button>
            )}
          </form>
        </main>
      </div>
    </div>
  );
}
