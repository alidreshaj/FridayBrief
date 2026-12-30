@AGENTS.md

# FridayBrief

Aplikacion web për programerë që punojnë për klientë të huaj. Çdo të premte lexon
commit-et e javës nga GitHub dhe me AI i kthen në një draft raporti të thjeshtë, në
gjuhën e klientit. Programeri e kontrollon, e ndryshon dhe e miraton. Klienti e hap
me një link, pa llogari.

Shembull: "fix payment timeout" bëhet "Rregulluam problemin ku pagesa ndërpritej."

Është projekt për CV: kodi duhet të jetë i pastër dhe i lehtë për t'u shpjeguar.

## Teknologjia

Next.js (App Router), TypeScript, Tailwind CSS, Supabase (PostgreSQL).

## Arkitektura

Me shtresa, në një projekt të vetëm Next.js:

- `src/app/`: ekranet dhe API-ja
- `src/components/`: pjesët e pamjes
- `src/services/`: logjika
- `src/repositories/`: leximi dhe ruajtja e të dhënave
- `src/integrations/`: GitHub, më vonë AI dhe email
- `src/types/`: tipet
- `tests/`: testet e rregullave, me të dhëna në memorie (pa Supabase dhe GitHub)

Ekranet nuk flasin drejtpërdrejt me databazën ose AI-në, gjithmonë kalojnë nga services.

## Të dhënat

Diagrami: `docs/Deshmia - Diagrami i databazes.pdf`.
Tabelat dhe Row Level Security: `supabase/migrations/`.
Të dhëna prove, vetëm me dorë: `supabase/test-data/`.

- users: id, name, email, github_username, ai_plan_price (fazë e mëvonshme), created_at
- clients: id, user_id, name, language, created_at
- projects: id, client_id, repo_name, in_reports, created_at
- commits: id, project_id, sha, message, committed_at
- reports: id, client_id, week_start, content (jsonb), status, share_token, expires_at
- schedules: user_id, enabled, day (5–7, e premte–e diel), hour, time_zone

Statuset e raportit: draft, approved, sent. Klienti nuk sheh asnjë draft.
Unike: commits (project_id, sha), reports (client_id, week_start).
Tabela ai_usage vjen më vonë, mos e krijo tani.

## Fazat

1. Projekti bazë dhe ekranet me të dhëna shembull
2. Supabase: tabelat, hyrja me GitHub dhe Row Level Security
3. Leximi i commit-eve nga GitHub
4. Raporti me AI, redaktimi dhe PDF
5. Automatizimi i së premtes, email dhe linku për klientin
6. Përdorimi dhe kostoja e AI-së
7. Testet, demo dhe README

## Rregullat

- Teksti në faqe dhe kodi në anglisht. Përjashtim: faqja e klientit (`/r/[token]`) është krejt në gjuhën e klientit. Përdoruesit i shpjego shqip, me fjalë të thjeshta.
- Shpjego vetëm me terma të Next.js, pa krahasime me teknologji të tjera.
- Mos vendos çelësa ose fjalëkalime në kod ose në Git.
- Mos shto librari pa treguar pse duhen.
- Mos kalo te faza tjetër pa miratim.
- Puno me hapa të vegjël: bëj vetëm atë që është kërkuar.
- Mos bëj commit ose push pa konfirmimin e përdoruesit. Pasi ta konfirmojë: një commit për çdo hap, i dërguar në GitHub (`origin/main`).
- Commit-et dalin vetëm me emrin e përdoruesit: pa rreshtin `Co-Authored-By` dhe pa përmendje të AI-së.
- Në fund të çdo përgjigjeje për punën trego nëse është koha për commit dhe çfarë u dërgua.

## Komandat

- `npm run dev`: nis aplikacionin
- `npm test`: nis testet
- `npm run lint`: kontrollon kodin
- `npm run build`: ndërton versionin për prodhim
