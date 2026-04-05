# LensDB

A local-first database schema intelligence tool. Connect your databases, compare schemas across environments, and understand your codebase's database layer — all from a single interface.

## What it is

LensDB runs as a menubar agent on your machine. Visit `app.lensdb.dev` in any browser — it detects your local agent automatically and connects to it. Your credentials never leave your machine.

## Surfaces

- `app.lensdb.dev` — primary interface, works in any browser, detects local agent automatically
- **Desktop agent** — Tauri menubar app, runs the local Axum server, stores config and credentials locally
- **VSCode extension** — webview that connects to your local agent, same UI
- **Shared links** — `app.lensdb.dev/s/{hash}`, read-only snapshots served from cloud, no agent required

## Architecture

- **Agent** — Tauri v2 menubar app with a local Axum server. Binds to a dynamic OS-assigned port, writes `~/.lensdb/agent.lock`. Handles all DB connections, config, and query execution.
- **Cloud** — minimal Axum server for auth, agent presence/port registration, and shareable snapshots. Never sees your credentials or query results.
- **Frontend** — React/TypeScript. Single codebase, runtime config resolver detects surface on load and connects to the right API base.

## Dev setup

### Prerequisites

- Rust (stable) — `curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh`
- pnpm — `npm install -g pnpm`
- Task — `brew install go-task`
- cargo-watch — `cargo install cargo-watch`
- Tauri CLI v2 — `cargo install tauri-cli --version "^2"`

### Install

```bash
pnpm install
```

### Run

```bash
task dev
```

Agent binds to a dynamic port — check `~/.lensdb/agent.lock` to see which one.
Cloud API: `http://localhost:8080`
Frontend (dev): `http://localhost:5173`

## Tasks

| Command | Description |
|---|---|
| `task dev` | Start agent and cloud concurrently |
| `task build` | Build entire workspace |
| `task check` | Cargo check |
| `task lint` | Clippy + tsc |
| `task fmt` | Format Rust and TypeScript |
| `task test` | Run all tests |

## Project structure

```
apps/
  agent/        # Tauri v2 menubar app + local Axum server + React frontend
  cloud/        # Axum cloud server (auth, port registry, sharing)
packages/
  core-schema/  # schema types and diff logic
  ingest/       # config file parsers (sqlc, prisma, alembic)
  db-introspect/# live schema introspection per dialect
  shared-types/ # message types shared across agent and cloud
```

## License

MIT
