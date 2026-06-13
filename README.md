# EasySLR Article Review Workspace

A complete product slice for importing PubMed-style article exports into project-scoped review workspaces. The app supports organizations, projects, memberships, Excel import preview, validation, duplicate handling, article search/filter/sort, review decisions, labels, priorities, notes, and CSV export.

## Stack

- Next.js App Router, React, TypeScript
- Tailwind CSS
- Prisma with PostgreSQL
- NextAuth credentials authentication
- Vitest for import validation tests

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Create environment variables:

```bash
cp .env.example .env
```

Set `DATABASE_URL` to a PostgreSQL database. A local Docker database is fine:

```bash
docker run --name easyslr-postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=easyslr -p 5432:5432 -d postgres:16
```

3. Generate Prisma client and run migrations:

```bash
npm run prisma:generate
npm run prisma:migrate
```

4. Seed demo data:

```bash
npm run prisma:seed
```

5. Start the app:

```bash
npm run dev
```

Open `http://localhost:3000`.

Demo credentials:

- Email: `demo@easyslr.local`
- Password: `password123`

## How To Use

1. Sign in with the demo account.
2. Open the seeded `Digital Health Interventions` project.
3. Use `Import Excel` to upload `sample_article_import.xlsx` or another workbook with PubMed-style columns.
4. Preview the import. Invalid rows and duplicate rows inside the file are shown before saving.
5. Import valid rows. Invalid rows remain skipped and visible in the preview.
6. Review articles in the table with decisions, priority, labels, and notes.
7. Use search, filters, label chips, and sorting to organize the screening queue.
8. Export the reviewed article set as CSV.

## Domain Model

- `Organization` contains `Project`.
- `User` belongs to organizations through `OrganizationMembership`.
- `User` belongs to projects through `ProjectMembership`.
- `Project` contains `Article`.
- `Article` stores PubMed-style fields and review workflow fields.
- `ReviewEvent` records decision changes for auditability.
- `ImportBatch` records high-level import outcomes.

Project access is enforced on the server in `src/lib/access.ts`. Pages, import API, export API, and review mutations all verify that the signed-in user is a member of the project.

## Import Validation Choices

The import flow accepts Excel files with columns such as `PMID`, `Title`, `Authors`, `Citation`, `First Author`, `Journal/Book`, `Publication Year`, `Create Date`, `PMCID`, `NIHMS ID`, and `DOI`.

Validation rules:

- `Title` is required because a reviewer cannot screen a record without a meaningful article identity.
- `Publication Year` must be numeric when supplied.
- Future years beyond next year are rejected to catch accidental spreadsheet corruption.
- `Create Date` must parse as a date when supplied.
- DOI values are normalized by removing a leading `DOI:` prefix and lowercasing.
- Duplicate rows inside the same uploaded file are skipped during commit.
- Existing project duplicates are skipped on commit using project-scoped unique constraints for PMID and DOI.
- Rows with no PMID or DOI are allowed with a warning; duplicate detection falls back to title within the file.

This approach keeps the import practical: incomplete but reviewable records can enter the project, while rows likely to damage data quality are reported and skipped.

## Review Workflow

The workflow is intentionally simple and useful for systematic review screening:

- `UNREVIEWED`: newly imported or not yet screened.
- `INCLUDE`: likely relevant and should continue.
- `MAYBE`: uncertain record needing another pass.
- `EXCLUDE`: not relevant.

Reviewers can also set `LOW`, `NORMAL`, or `HIGH` priority, add comma-separated labels, and write reviewer notes. Decision changes create `ReviewEvent` records so the project can later expose audit history.

## Architecture Notes

- UI routes live under `src/app/(workspace)`.
- Auth configuration is in `src/lib/auth.ts`.
- Project authorization helpers are in `src/lib/access.ts`.
- Import parsing and validation are in `src/lib/import`.
- Server actions handle review updates.
- API routes handle file import and CSV export.

The backend is typed with TypeScript, Prisma generated types, and Zod validation on mutation inputs.

## Tests

Run:

```bash
npm run test
```

The included tests cover import normalization, invalid-row detection, and duplicate detection inside a workbook.

Other useful checks:

```bash
npm run typecheck
npm run build
```

## Deployment Status

This submission is prepared for local evaluation. It is not currently deployed.

For AWS deployment, I would use SST with:

- RDS PostgreSQL or Aurora Serverless v2 for persistence.
- AWS Secrets Manager or SST secrets for `DATABASE_URL` and `NEXTAUTH_SECRET`.
- A migration step in CI/CD before app release.
- CloudWatch logs and alarms on API error rates.
- Conservative database sizing for interview/demo cost control.

## Assumptions And Tradeoffs

- Credentials auth is used for a self-contained assignment. A production EasySLR app would likely use organization SSO or magic-link auth.
- The seeded app creates one demo user, organization, and project.
- Project creation/member management is modeled in the database but not exposed in the UI because the assignment centers on import and review.
- Import commit skips existing project duplicates instead of updating existing articles. That avoids silent overwrites during screening.
- Labels are stored as a Postgres string array for speed of implementation. A larger product would likely normalize labels for color, ownership, and analytics.
- The table is server-rendered and limited to 100 rows per view. Pagination or virtualization would be the next step for large imports.

## What I Would Improve Next

- Add project and member management screens.
- Add pagination or virtualized rows for large imports.
- Add row-level import update/skip choices instead of only commit-or-fix.
- Add Playwright tests for the full import and review flow.
- Expose review event history in the article detail view.
