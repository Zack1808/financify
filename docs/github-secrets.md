# GitHub secrets

Some workflows need values from the Supabase project. They are stored as
GitHub repository secrets, never in the repo, because the repo is public.

## Add a secret

GitHub repository > Settings > Secrets and variables > Actions >
New repository secret. Enter the name exactly as below, paste the value and
save. GitHub never shows a secret again, so to change one, overwrite it.

## Secrets used now

| Name                       | Value                                                                                             | Where to find it                                                                                        | Used by                   |
| -------------------------- | ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | ------------------------- |
| `SUPABASE_URL`             | `https://<project-ref>.supabase.co`                                                               | Supabase dashboard > Project Settings > Data API, "Project URL"                                         | `supabase-keep-alive.yml` |
| `SUPABASE_PUBLISHABLE_KEY` | `sb_publishable_...`                                                                              | Supabase dashboard > Project Settings > API Keys, "Publishable key"                                     | `supabase-keep-alive.yml` |
| `SUPABASE_DB_URL`          | `postgresql://postgres.<project-ref>:<password>@aws-0-<region>.pooler.supabase.com:5432/postgres` | Supabase dashboard > Connect > Session pooler; with the database password in place of `[YOUR-PASSWORD]` | `db-backup.yml`           |
| `BACKUP_AGE_RECIPIENT`     | `age1...`                                                                                         | The public key from `age-keygen` (below)                                                                | `db-backup.yml`           |

Use the **Session pooler** connection string for `SUPABASE_DB_URL`, not the
direct one: the direct address only works over IPv6, which GitHub's runners do
not have.

`SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` are the same two values as in
the local `.env` and in Netlify's environment variables (without the `VITE_`
prefix). The publishable key is
meant to be public, since it ships to every browser, but keeping it in a
secret means it is set in one place and is masked in workflow logs.

### Create the backup key

Backups are encrypted with [age](https://github.com/FiloSottile/age). The key pair
is created once, on the maintainer's own machine (on Windows, install age with
`winget install FiloSottile.age`):

```sh
age-keygen -o financify-backup-key.txt
```

It prints `Public key: age1...`. That public key is the `BACKUP_AGE_RECIPIENT`
secret. The file holds the private key. It belongs in a password manager or
another safe place outside the repo and outside any synced folder. Without it no backup
can be opened, and nobody else should ever have it.

## Never add

- The secret key (`sb_secret_...`) or the legacy `service_role` key. It
  bypasses Row Level Security, so no workflow, browser or file in this repo may
  ever hold it.
- The private backup key from `age-keygen`. Only the public key goes to GitHub.
- The database password anywhere except inside the `SUPABASE_DB_URL` secret.

## Check that it works

1. Actions > Supabase keep-alive > Run workflow.
2. The run turns green, and the "Keep Supabase awake" job prints
   `Supabase answered keep_alive() at <time>`.
3. From then on it runs every day at 06:17 UTC (07:17 in Zagreb in winter).

If a scheduled run fails, GitHub emails the repo owner, and the run page lists what to
check.
