# Demo data: one file at one URL

The demo apps used to get their data by being rebuilt: a Monday refresh pushed a seed
change into nine repos, and nine Vercel deployments ran on an account with one build
slot. A collision there left an app showing last week's data.

The data now lives here, in `demo-data/<app>.db`, published by GitHub Pages:

    https://ahmedsaakr2007-arch.github.io/landing-samples/demo-data/classbook.db

## How an app uses it

Each app builds its per-visitor database from a template. Before it uses the copy
shipped in its own repo, it downloads its pack:

- `DEMO_PACK_URL` overrides the address (the default is the Pages URL above).
- The download is guarded: no network, a 404, a timeout, or a body that is not SQLite
  all fall through to the shipped copy, so a broken pack can never leave a demo blank.
- The pack carries a `demo_pack` settings row with its date. No screen renders it; it is
  there so a live instance can be asked which data it is running:

      curl https://<app>.vercel.app/api/__pack      ->  {"pack": "26 Dec 2026"}

## Refreshing the data

1. Regenerate `demo-data/<app>.db` with the script, never by hand:

       python3 scripts/make_pack.py platewise ../demo/13-meal-planner

   It runs the app's own `data/seed.py`, stamps the `demo_pack` row with the day
   the pack was built and writes the file here. Stamping is part of the script
   because the row is not something the seed knows about: the first hand-built
   pack that got regenerated lost it and the app started answering `{"pack": null}`.
2. Commit it here. One commit, one Pages publish.

No app is rebuilt. The next instance each app starts downloads the new pack.

The old path (nine app deployments per refresh) is retired. It was nine builds for a
data change, and it collided with the one-build budget. Do not bring it back.

## What a pack date means

A pack has a build date and nothing inside it rebases at load. An app that seeds
from its pack shows the dates the pack was built with, so such a demo is exactly
as old as its pack: two days after the build it is showing a two-day-old week,
and a month later it is showing a month-old one. That is why the refresh exists,
and it is the first thing to check when a demo looks stale but nothing was
deployed. `curl https://<app>.vercel.app/api/__pack` answers with the build day
the instance is running, so it says both which data it has and how old it is.

Rebuild every pack in the same pass: a set of packs stamped with different days
is a set of demos showing different weeks.

## Publishing a pack is only half the refresh

An app downloads its pack once, when its instance starts, and keeps that copy for
the instance's lifetime. Publishing a new pack does not reach a demo that is
already running: the probe keeps answering the old date until that instance is
replaced, which happens on its own schedule and not on ours. So a refresh has two
halves, publishing the pack and waiting for the instances to pick it up, and only
the first is automatic. A rebuilt pack can sit there for days behind a probe that
still reads the old date; that is a delay, not a failed publish. Check the file
itself before believing the probe, and treat an app that is still on the old date
a day later as an instance something is keeping warm.

## Run the script, never the seed file

ExamHall's and ParcelWay's `data/seed.py` have no `__main__` block. Running the
file does nothing at all and exits successfully, which looks exactly like a seed
that worked. `scripts/make_pack.py` calls each app's `seed()` function directly for
that reason, and it is the only supported way to build a pack.

## Rules that came out of the walks

- A proof value never sits where a buyer can see it: the date belongs in the
  `demo_pack` row, not in a header or a brand name.
- Brand names in the packs are the plain brand (PlateWise, RedDrop Blood Bank,
  ParcelWay Express), never a dated variant.
- Each app keeps a copy in its own repo as the offline fallback. If the pack and that
  copy disagree, the pack wins on any instance that can reach it.
