# Secure Note

Secure Note is organized as a full-stack application with a React frontend and
a Node.js backend.

## Project structure

```text
secure-note/
├── client/              # React frontend
├── server/              # Node.js backend
├── docs/                # Diagrams, screenshots, and API documentation
├── docker/              # Docker configuration
├── .gitignore
├── README.md
└── docker-compose.yml
```

## Secure development

- Start the reproducible environment with `docker compose up --build`.
- Security CI is defined in `.github/workflows/security-ci.yml`.
- Internal testing is documented in `docs/penetration-test-report.md`.
- GitHub evidence guidance is in `docs/secure-development-evidence.md`.
