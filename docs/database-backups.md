# Database backups

The Supabase free plan has no backups of its own, so
`.github/workflows/db-backup.yml` makes one every Sunday at 02:41 UTC (and
whenever it is started by hand).

## What a backup contains

Each run dumps four files from the live database:

| File             | Contents                                                      |
| ---------------- | ------------------------------------------------------------- |
| `roles.sql`      | Database roles                                                |
| `schema.sql`     | Tables, functions, policies and triggers                      |
| `data.sql`       | All rows of the app (`public`) and the user accounts (`auth`) |
| `row-counts.txt` | Row count of every table at the time of the dump              |

Before anything is stored, the workflow restores the dump into an empty
database on the runner and checks that every table has the same row count
(`scripts/db-backup/verify-restore.sh`). A backup that could not be restored
fails the run, and GitHub emails the repo owner.

The four files are then packed into one archive, encrypted with
[age](https://github.com/FiloSottile/age) using the backup public key, and kept as a
workflow artifact for 90 days, so the last 12 or so weeks are always
available. The unencrypted files are deleted on the runner. Nothing is ever
committed: the repo is public, and even the artifacts of a public repo can be
downloaded by anyone signed in to GitHub, which is why only encrypted files
are uploaded.

## Where the key lives

- **Public key** (`age1...`): the `BACKUP_AGE_RECIPIENT` repository secret. It
  can only encrypt.
- **Private key** (the file from `age-keygen`, starting with
  `AGE-SECRET-KEY-`): only with the maintainer, in a password manager or another
  safe place outside the repo and outside any synced folder. It is the only way to open a
  backup. If it is lost, every existing backup is lost with it; create a new
  key pair, update the secret, and the next run is readable again.

Setting both up is described in [github-secrets.md](github-secrets.md).

## Restore step by step

A restore needs `age` (Windows: `winget install FiloSottile.age`), `psql` (it
comes with PostgreSQL; Windows: `winget install PostgreSQL.PostgreSQL`) and
the private key file. The commands are for PowerShell; Git Bash works the same.

### 1. Download a backup

GitHub > Actions > Database backup > pick a green run > Artifacts >
`financify-db-<date>`. GitHub delivers it as a zip; unzip it to get
`financify-db-<date>.tar.gz.age`.

### 2. Decrypt and unpack

```sh
age --decrypt --identity financify-backup-key.txt --output backup.tar.gz financify-db-<date>.tar.gz.age
mkdir backup
tar -xzf backup.tar.gz -C backup
```

`backup` now holds the four files. They contain everyone's data in plain
text: delete them once the restore is done.

### 3. Restore into a database

Restore into a **new, empty** Supabase project, never on top of the live one.
Create the project in the Supabase dashboard, then copy its Session pooler
connection string (Connect > Session pooler) with the password filled in:

```sh
psql --single-transaction --variable ON_ERROR_STOP=1 `
  --file backup/roles.sql `
  --file backup/schema.sql `
  --command "SET session_replication_role = replica" `
  --file backup/data.sql `
  --dbname "<session pooler connection string>"
```

`SET session_replication_role = replica` turns off triggers while the data is
loaded, so for example the sign-up trigger does not create duplicate
profiles. If any statement fails, nothing is written.

### 4. Check it

```sh
psql "<session pooler connection string>" --file scripts/db-backup/row-counts.sql
```

The numbers must match `backup/row-counts.txt`.

### 5. Switch the app over

Update `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in the local
`.env`, in Netlify and in the GitHub secrets (with `SUPABASE_DB_URL`) to the
new project's values, link the CLI to it
(`npx supabase link --project-ref <new-ref>`), and redeploy. Users sign in
with their old passwords, since the accounts were restored with the data.

## Practise a restore

Steps 1 to 4 are worth practising against a scratch project once in a while,
so the day a restore is needed is not the first time.
