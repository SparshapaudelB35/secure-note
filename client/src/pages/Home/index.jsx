/* eslint-disable no-unused-vars */
import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Logo } from "../../components/layout/AppLayout";
import ShareNoteModal from "../../components/notes/ShareNoteModal";
import ConfirmationDialog from "../../components/ui/ConfirmationDialog";
import { Avatar, Badge, Button, EmptyState, Icon } from "../../components/ui";
import { activities, notes, users } from "../../constants/mockData";
import { useAuth } from "../../context/AuthContext";
import { useNotification } from "../../context/NotificationContext";
import { loginSchema, noteSchema, profileSchema, registerSchema } from "../../validations/schemas";

export function HomePage() {
  return (
    <div className="landing">
      <header className="landing-nav">
        <Logo />
        <nav>
          <a href="#features">Features</a>
          <a href="#security">Security</a>
          <a href="#about">About</a>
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
      <main>
        <section className="hero-section">
          <Badge tone="blue">✦ Built for focused learning</Badge>
          <h1>
            Your knowledge,
            <br />
            <em>beautifully protected.</em>
          </h1>
          <p>
            Create, organize, and share study notes in one calm, secure workspace made for students.
          </p>
          <div className="hero-actions">
            <Link className="button button--primary button--lg" to="/register">
              Start taking notes <Icon name="arrow" />
            </Link>
            <Link className="button button--secondary button--lg" to="/login">
              Open demo
            </Link>
          </div>
          <div className="hero-window">
            <div className="hero-window__bar">
              <i />
              <i />
              <i />
              <span>app.securenote.study</span>
            </div>
            <div className="hero-window__body">
              <div className="mini-sidebar">
                <div />
                <span />
                <span />
                <span />
                <span />
              </div>
              <div className="mini-content">
                <p>Good morning, Maya</p>
                <h3>Everything you need to learn, in one place.</h3>
                <div className="mini-stats">
                  <i />
                  <i />
                  <i />
                </div>
                <div className="mini-notes">
                  <i />
                  <i />
                  <i />
                </div>
              </div>
            </div>
          </div>
        </section>
        <section className="feature-section" id="features">
          <p className="eyebrow">Thoughtfully designed</p>
          <h2>A clearer way to study</h2>
          <div className="feature-grid">
            {[
              [
                "⌘",
                "Organize without effort",
                "Group notes by subject, tag what matters, and find anything instantly.",
              ],
              [
                "↗",
                "Collaborate with control",
                "Share with classmates using precise viewer or editor permissions.",
              ],
              [
                "⌕",
                "Find anything fast",
                "Powerful search brings the right page, phrase, or PDF to the surface.",
              ],
              [
                "✓",
                "Stay in the flow",
                "A minimal workspace keeps your attention on learning—not managing tools.",
              ],
            ].map(([icon, title, text]) => (
              <article key={title}>
                <span>{icon}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="security-section" id="security">
          <div>
            <p className="eyebrow">Security by default</p>
            <h2>Your ideas belong to you.</h2>
            <p>
              SecureNote protects your academic work with thoughtful access controls, encrypted
              connections, and a transparent activity history.
            </p>
            <ul>
              <li>Private notes by default</li>
              <li>Granular sharing permissions</li>
              <li>Complete account activity log</li>
            </ul>
          </div>
          <div className="security-visual">
            <span>
              <Icon name="lock" size={40} />
            </span>
            <i />
            <i />
            <i />
          </div>
        </section>
        <section className="cta-section">
          <span>✦</span>
          <h2>Make room for better thinking.</h2>
          <p>Join students building a calmer, more organized study practice.</p>
          <Link className="button button--primary button--lg" to="/register">
            Create your free account <Icon name="arrow" />
          </Link>
        </section>
      </main>
      <footer className="landing-footer">
        <Logo />
        <p>© 2026 SecureNote. Made for better learning.</p>
        <div>
          <a href="#">Privacy</a>
          <a href="#">Terms</a>
        </div>
      </footer>
    </div>
  );
}
