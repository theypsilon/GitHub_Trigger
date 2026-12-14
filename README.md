# GitHub_Trigger

Cloudflare Worker that starts GitHub workflows having a `workflow_dispatch` trigger, on a cron schedule.

## Adding a workflow

Everything is in [`wrangler.jsonc`](wrangler.jsonc):

1. Add a line to `WORKFLOWS`:
   ```jsonc
   { "cron": "5,35 * * * *", "repo": "owner/name", "workflow": "file.yml", "token": "GITHUB_TOKEN_THEYPSILON" }
   ```
2. If no other workflow uses that cron yet, add the same string to `triggers.crons`. Without this it never runs.

Then deploy again. Optional fields: `ref` (default `main`) and `inputs`.

Crons are in UTC. The offset goes in the minutes field: `0,20,40` is every 20 minutes from :00, `10,30,50` is every 20 minutes from :10.

## Deploying

```sh
npm install
npx wrangler login
npm run deploy
```

## Tokens

`token` is the name of a secret, so entries can share one or use different ones. Add them in the Cloudflare dashboard, in the worker's *Settings > Variables and Secrets*, with type **Secret** (type *Text* gets removed on the next deploy).

| Secret | Needs access to |
| --- | --- |
| `GITHUB_TOKEN_MISTER_DEVEL` | `MiSTer-devel/Distribution_MiSTer` |
| `GITHUB_TOKEN_THEYPSILON` | `theypsilon/MultiDatabases_MiSTer` |

Use fine-grained tokens with the repository permission *Actions: Read and write*. Each one only covers a single owner, hence the two secrets.

## Testing locally

Put the secrets in `.dev.vars` (`NAME=value` lines), run `npm run dev`, and fire a cron by hand. With real tokens this starts the real workflow.

```sh
curl "http://localhost:8787/cdn-cgi/local/scheduled?cron=0,20,40+*+*+*+*"
```
