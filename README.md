# FridayBrief

FridayBrief helps freelance developers tell their clients what they did this week. It collects the week's GitHub commits and turns them into a report draft. The developer edits and approves the report, and the client opens it with a link, without an account.

| You commit | Your client reads |
| --- | --- |
| `fix payment timeout` | We fixed the problem where payments were interrupted. |

![The dashboard: this week's commits beside a report draft](docs/screenshots/dashboard.webp)

> **Status:** the app runs locally and is not online yet. For now a draft starts from the commit titles and the developer rewrites them. Turning them into plain sentences with AI is the next big step, see [Status](#status).

## How it works

1. **Add a client** and choose the language they read: English, German, French, Italian or Albanian.
2. **Link their GitHub repositories.** One client can have several. They must belong to your own GitHub account, and only your own commits are read. You choose which ones go into reports.
3. **Get the draft.** Press a button, or choose a day and hour for automatic drafts.
4. **Edit and approve.** The commits stay beside the text while you write.
5. **Send it** as a link or as a PDF. An approved report can be opened for editing again, which stops the old link.

| The schedule | What the client sees |
| --- | --- |
| ![Choosing the day and hour for automatic drafts](docs/screenshots/schedule.webp) | ![A finished report in German](docs/screenshots/client-page.webp) |

The screenshots use invented clients.

## Built with

- [Next.js](https://nextjs.org) 16 (App Router) and React 19
- TypeScript
- Tailwind CSS 4
- [Supabase](https://supabase.com): PostgreSQL, sign-in with GitHub and Row Level Security
- GitHub REST API, through a GitHub App
- [Vitest](https://vitest.dev) for the tests

## Architecture

One Next.js project, split into layers. Screens never talk to the database or to GitHub directly, they always go through a service.

```mermaid
flowchart TD
  app["app + components<br/>screens, forms and the API route"] --> services["services<br/>the rules"]
  services --> repositories["repositories<br/>reading and saving"]
  services --> integrations["integrations<br/>GitHub"]
  repositories --> supabase[("Supabase")]
  integrations --> github["GitHub API"]
```

| Folder | What it does |
| --- | --- |
| `src/app` | Screens, server actions and the API route |
| `src/components` | Parts of the screens |
| `src/services` | The rules: what a week is, who may read what, when a report can be approved |
| `src/repositories` | Reading and saving data, behind interfaces |
| `src/integrations` | Outside services, for now GitHub |
| `src/types` | Shared types |
| `supabase/migrations` | Tables, permissions and database functions |
| `tests` | Tests of the rules, with in-memory data instead of Supabase and GitHub |

### Automatic drafts

A scheduler calls `GET /api/drafts` every hour. The job finds the users who chose this hour in their own time zone, collects their commits and writes the missing drafts. Calling it twice changes nothing, and it never touches a report that already exists.

## Security

- **Every user sees only their own data.** Row Level Security checks this in the database, not only in the app.
- **GitHub access is read-only.** Each access token covers one repository and expires after an hour.
- **Clients never see a draft.** A link exists only for an approved report, and it expires after 30 days.
- **A visitor reaches one report, not the tables.** The client page uses a database function that returns only the report with that link.
- **The scheduled job has limited rights.** It can add commits and drafts, but it cannot change or delete anything.

## Run it locally

You need Node.js 22.12 or newer, a [Supabase](https://supabase.com) project and a GitHub account.

**1. Install**

```bash
git clone https://github.com/alidreshaj/FridayBrief.git
cd FridayBrief
npm install
cp .env.example .env.local
```

`.env.example` explains every value and where to find it. Never commit `.env.local`.

**2. Create the database**

Run the files in `supabase/migrations` in the Supabase SQL Editor, one by one, in the order of their names.

**3. Set up sign-in**

1. On GitHub, create an [OAuth App](https://github.com/settings/applications/new) with the homepage URL `http://localhost:3000` and the callback URL `https://<your-project>.supabase.co/auth/v1/callback`.
2. In Supabase, turn on the GitHub provider and enter the app's client ID and secret.
3. In Supabase, under URL Configuration, set the site URL to `http://localhost:3000` and add the redirect URL `http://localhost:3000/auth/callback`.

**4. Let it read commits**

1. Create a [GitHub App](https://github.com/settings/apps/new) with one repository permission, **Contents: Read-only**, and no webhook.
2. Generate a private key, then put the App ID and the key in `.env.local`.
3. Install the app on your account and choose the repositories it may read.

**5. Start**

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

To try the scheduled job, turn on automatic drafts in the app and pass a time that matches your schedule. The `at` value works only in development and uses your computer's time zone:

```bash
curl -H "Authorization: Bearer <CRON_SECRET>" "http://localhost:3000/api/drafts?at=2027-01-01T17:00"
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the app for development |
| `npm test` | Runs the tests, without a database or internet |
| `npm run lint` | Checks the code |
| `npm run build` | Builds the production version |

## Status

**Working**

- Sign-in with GitHub, clients and linked repositories
- Reading the week's commits
- Drafts, editing, approval, client links and PDF
- Drafts on a schedule, once something calls the job every hour
- Tests of the rules: dates, drafts, approval, access and the scheduled job

**Next**

- AI that turns commits into plain sentences in the client's language
- Going online, with the hourly call
- Emails when a draft is ready
