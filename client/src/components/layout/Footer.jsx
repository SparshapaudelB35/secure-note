import { Logo } from "./AppLayout";

export default function Footer() {
  return (
    <footer className="landing-footer">
      <Logo />
      <p>© 2026 SecureNote. Made for better learning.</p>
      <div>
        <a href="/privacy">Privacy</a>
        <a href="/terms">Terms</a>
      </div>
    </footer>
  );
}
