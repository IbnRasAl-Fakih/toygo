# TOYGO Design Review V24

Requires the TOYGO UI V18 patch. The original entry point and index.html both load the same scripts. Keep the two entry points in sync if changing their script or stylesheet tags. The review module stays together to preserve the tested V24 behavior and existing object identifiers.

## Local run

```sh
python -m http.server 8000
```

Open http://localhost:8000/. Internet access is required for the Supabase JS CDN and API. The public connection parameters live in supabase-config.js. Never add secret keys.

## Database

For an existing project with migrations 001-004 already applied, do not rerun them. For a new project run 001, create the private review-attachments bucket as described in 001, then run 002 through 008 in order. Migration 007 lets admins delete issues. Migration 008 lets authors edit their issues while the status is new; run it on existing projects too. Migration 006 fixes image attachments, which fail after 004; run it on existing projects too. The verify script is read-only. Check policies, bucket restrictions, and real account permissions before inviting reviewers. Existing data is not migrated or reset by this Git patch.

## Cloudflare Pages

Connect the GitHub repository and select the branch containing this patch. Framework preset: None. Root: repository root. Build command: `sh build-pages.sh`. Output: `dist`. The build publishes an explicit allowlist of static assets; SQL, development logs and repository files are excluded. Do not commit generated dist/. The Pages address is public by default; Supabase authentication protects review data, not the static site. Publish only approved, non-confidential demo content.
