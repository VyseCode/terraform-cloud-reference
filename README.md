# Terraform Cloud Reference

A local, original-styled reference console for Terraform Cloud concepts: organizations, projects, workspaces, run queues, plan/apply details, resource state, versioned variables, policy checks, and audit events. This is a standalone demo—not HashiCorp Terraform Cloud and not a production infrastructure tool.

## Safety boundary

- **Local simulation only.** Plans use deterministic in-app fixtures. The app never invokes Terraform, providers, shells, cloud APIs, or external accounts.
- Approving a plan changes only local MongoDB resource records and marks the run as approved/simulated. It does not apply real infrastructure.
- No real infrastructure targets, credentials, or secret values are supported. Seed variables contain masked placeholders only; variable values are not accepted by APIs.
- Resource provider labels use simulation.local; plan output is explicitly marked as simulated.
- Keep the server bound to 127.0.0.1. This app has no authentication and is intended for local reference use.

## Requirements

- Node.js 20.9+ (Node 22 recommended)
- Local MongoDB

## Setup

    cp .env.example .env.local
    npm install
    npm run seed
    npm run dev

Open http://127.0.0.1:4034. The default MongoDB URI is mongodb://127.0.0.1:27017/terraform_cloud_ref. Seed may be run repeatedly; it uses insert-only upserts and never clears collections.

## Scripts

- npm run dev — local development server at 127.0.0.1:4034
- npm run build / npm start — production build and loopback server
- npm run lint / npm run typecheck / npm test — quality checks and deterministic plan unit tests
- npm run seed — insert demonstration organization, projects, workspaces, runs, resources, and audit events

## Workflows

- Create and edit workspaces; browse projects and organization overview.
- Inspect versioned demo variables with masked placeholder values only.
- Create deterministic simulated plans; inspect safe output and before/after panes.
- Approve, reject, or cancel pending simulated runs. Approval updates only the app's local resource records.
- Inspect workspace state, search run history, edit demonstration policy statuses, and search audit events.

## Architecture

Next.js App Router with React and TypeScript; Tailwind CSS 4 for the utility CSS pipeline plus original component styling; thin route handlers with Zod validation; a modular Mongoose data layer for organizations, projects, workspaces, runs, resources, and audit events.
