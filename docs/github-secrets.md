# Github secrets

Some workflows need values from your Supabase project. They are stored as Github repository secrets, never in the repo, because the repo is public.

## Add a secret

Github repository > Settings > Secrets and variables > Actions > New repository secret. Enter the name exactly as below, paste the value and save. Github never shows a secret again, so to change one, overwrite it.

## Secrets used now

| Name                       | Value                               | Where to find it                                                    | Used by                   |
| -------------------------- | ----------------------------------- | ------------------------------------------------------------------- | ------------------------- |
| `SUPABASE_URL`             | `https://<project-ref>.supabase.co` | Supabase dashboard > Project Settings > Data API, "Project URL"     | `supabase-keep-alive.yml` |
| `SUPABASE_PUBLISHABLE_KEY` | `sb_publishable_...`                | Supabase dashboard > Project Settings > API Keys, "Publishable key" | `supabase-keep-alive.yml` |

These are the same two values as in the local `.env`˛and in Netlify's environment variables (without the `VITE_` prefix). The publishable key is meant to be public, since it ships to every browser, but keeping it in a secret means it is set in one place and is masked in workflow logs.

### Create the backup key

Backups are encrypted with [age](https://github.com/FiloSottile/age). Create a key pair once, on your own machine (on Windows: `winget install FiloSottile.age`)

```sh
age-keygen -o financify-backup-key.txt
```

It prints `Public key: age1...`. That public key is the `BACKUP_AGE_RECIPIENT` secret. The file holds the private key: keep it in your password manager or another safe place outside the repo and outside OneDrive. Without it no backup can be opened, and nobody else should ever have it.

## Never add

- The secret key (`sb_secret_...`) or the legacy `service_role` key. It bypasses Row Level Security, so no workflow, browser or file in this repo may ever hold it.
- The database password, except as the backup connection string in the backup workflow, which documents it seperately.

## Check that it works

1. Actions > Supabase keep-alive > Run workflow.
2. The run turns green, and the "Keep Supabase awake" job prints `Supabase answered keep_alive() at <time>`.
3. From then on it runs every day at 06:17 UTC (07:17 in Zagreb in winter).

If a scheduled run fails, Githubs sends an email, and the run page lists what to check.
