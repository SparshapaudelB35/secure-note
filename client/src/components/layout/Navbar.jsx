import { Link } from "react-router-dom";
import { Logo } from "./AppLayout";

export default function Navbar() {
  return (
    <header className="landing-nav">
      <Logo />
      <nav aria-label="Public navigation">
        <Link to="/#features">Features</Link>
        <Link to="/#security">Security</Link>
        <Link to="/#about">About</Link>
      </nav>
      <div>
        <Link className="button button--ghost" to="/login">
          Log in
        </Link>
        <Link className="button button--primary" to="/register">
          Get started
        </Link>
      </div>
    </header>
  );
}
