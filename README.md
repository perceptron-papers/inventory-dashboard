# Inventory dashboard

A stock dashboard that syncs from a supplier feed on a nightly cron, counts exactly what changed, and shows a red stale banner when a sync fails instead of quietly serving old numbers.

The code behind the Perceptron Papers paper [Inventory dashboard](https://perceptronpapers.com/posts/inventory-dashboard), published here automatically when an editor approved the submission. What is in this repo is the validated tree from the submitted archive, not the raw archive: the exact files the desk's validation extracted, scanned and hashed.

- Article: https://perceptronpapers.com/posts/inventory-dashboard
- Runs on: floo
- Perceptron submission fd9b8502-f726-4516-9261-557ae9e868db (marker line: repo publishing checks for it, do not remove)

## Validation

Archive inventory-dashboard.zip, sha256 7812ecc1f1c201a1..., validated 2026-12-07T07:28:29.074Z. 13 files in the validated tree.

- extract: passed. 13 files extracted under the size and path guards; 0 entries excluded.
- secret scan: passed. No known secret patterns or secret-bearing filenames in the extracted files.
- structure: passed. package.json found (inventory-sync-bench); scripts: build, dev, migrate, start, sync.
- build smoke: skipped. Submitted code is never executed in the web service. Install, build and run checks belong to a sandbox runner, which is not wired in yet.

## Run it

This is a Node project. Install its dependencies, then use its declared scripts: `npm run build`, `npm run dev`, `npm run migrate`, `npm run start`, `npm run sync`.
