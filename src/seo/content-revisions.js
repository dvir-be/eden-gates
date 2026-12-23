// First production build with standalone guide URLs, recorded in build-meta.json.
const launch = '2026-12-23T22:38:58+02:00';
export const guideDates = {
  "/guides/broken-garage-door-spring/": { published: launch, modified: launch },
  "/guides/photocell-gate-wont-close/": { published: launch, modified: launch },
  "/guides/gate-motor-humming-not-moving/": { published: launch, modified: launch },
  "/guides/electric-gate-tripping-breaker/": { published: launch, modified: launch },
  "/guides/manual-gate-release-power-outage/": { published: launch, modified: launch },
  "/guides/electric-gate-repair-cost-factors/": { published: launch, modified: launch },
  "/guides/repair-vs-replace-gate-motor/": { published: launch, modified: launch },
  "/guides/choosing-electric-gate-motor/": { published: launch, modified: launch },
  "/guides/sliding-gate-vs-cantilever-gate/": { published: launch, modified: launch },
  "/guides/parking-barrier-building-committee/": { published: launch, modified: launch },
  "/guides/cellular-gate-opener-guide/": { published: launch, modified: launch },
  "/guides/stuck-commercial-rolling-shutter/": { published: launch, modified: launch }
};

export const revisions = {
  "/": "2026-12-23",
  "/garage-doors/": "2026-12-23",
  "/electric-gates/": "2026-12-23",
  "/motors-and-remotes/": "2026-12-23",
  "/fault-repairs-and-springs/": "2026-12-23",
  "/arm-barriers/": "2026-12-23",
  "/rolling-shutters/": "2026-12-23",
  "/areas/modiin/": "2026-12-23",
  "/areas/center-tel-aviv/": "2026-12-23",
  "/areas/shefela/": "2026-12-23",
  "/areas/jerusalem/": "2026-12-23",
  "/areas/sharon-north/": "2026-12-23",
  "/areas/south/": "2026-12-23",
  "/guides/": "2026-12-23",
  ...Object.fromEntries(Object.entries(guideDates).map(([path, dates]) => [path, dates.modified.slice(0, 10)])),
};
