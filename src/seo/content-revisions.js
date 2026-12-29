import { CITY_PAGES } from '../data/cityServices.js';

// First production build with standalone guide URLs, recorded in build-meta.json.
const launch = '2026-12-23T22:38:58+02:00';
const expansion = '2026-12-23T21:28:23Z';
const copyRevision = '2026-12-29T21:48:00+02:00';
export const guideDates = {
  "/guides/gate-opens-by-itself/": { published: expansion, modified: expansion },
  "/guides/gate-remote-not-working/": { published: expansion, modified: expansion },
  "/guides/lost-gate-remote/": { published: expansion, modified: copyRevision },
  "/guides/dented-garage-door-panel/": { published: expansion, modified: copyRevision },
  "/guides/garage-spring-replacement-cost/": { published: expansion, modified: expansion },
  "/guides/electric-gate-installation-cost/": { published: expansion, modified: expansion },
  "/guides/garage-door-opening-clearance/": { published: expansion, modified: expansion },
  "/guides/swing-or-sliding-gate/": { published: expansion, modified: expansion },
  "/guides/sloped-driveway-gate/": { published: expansion, modified: expansion },
  "/guides/insulated-garage-door/": { published: expansion, modified: expansion },
  "/guides/parking-barrier-maintenance/": { published: expansion, modified: expansion },
  "/guides/barrier-arm-hit/": { published: expansion, modified: copyRevision },
  "/guides/building-gate-handover/": { published: expansion, modified: expansion },
  "/guides/parking-gate-phone-access-failure/": { published: expansion, modified: expansion },
  "/guides/rolling-shutter-repair-or-replace/": { published: expansion, modified: expansion },
  "/guides/commercial-rolling-shutter-planning/": { published: expansion, modified: expansion },
  "/guides/sliding-gate-off-track/": { published: expansion, modified: expansion },
  "/guides/automate-existing-manual-gate/": { published: expansion, modified: expansion },
  "/guides/broken-garage-door-spring/": { published: launch, modified: copyRevision },
  "/guides/photocell-gate-wont-close/": { published: launch, modified: copyRevision },
  "/guides/gate-motor-humming-not-moving/": { published: launch, modified: copyRevision },
  "/guides/electric-gate-tripping-breaker/": { published: launch, modified: copyRevision },
  "/guides/manual-gate-release-power-outage/": { published: launch, modified: launch },
  "/guides/electric-gate-repair-cost-factors/": { published: launch, modified: launch },
  "/guides/repair-vs-replace-gate-motor/": { published: launch, modified: launch },
  "/guides/choosing-electric-gate-motor/": { published: launch, modified: launch },
  "/guides/sliding-gate-vs-cantilever-gate/": { published: launch, modified: launch },
  "/guides/parking-barrier-building-committee/": { published: launch, modified: launch },
  "/guides/cellular-gate-opener-guide/": { published: launch, modified: copyRevision },
  "/guides/stuck-commercial-rolling-shutter/": { published: launch, modified: copyRevision }
};

export const revisions = {
  ...Object.fromEntries(CITY_PAGES.map(({ service }) => [service.path, '2026-12-29'])),
  "/": "2026-12-29",
  "/garage-doors/": "2026-12-29",
  "/electric-gates/": "2026-12-29",
  "/motors-and-remotes/": "2026-12-29",
  "/fault-repairs-and-springs/": "2026-12-29",
  "/arm-barriers/": "2026-12-29",
  "/rolling-shutters/": "2026-12-29",
  "/areas/modiin/": "2026-12-29",
  "/areas/center-tel-aviv/": "2026-12-29",
  "/areas/shefela/": "2026-12-29",
  "/areas/jerusalem/": "2026-12-29",
  "/areas/sharon-north/": "2026-12-29",
  "/areas/south/": "2026-12-29",
  "/guides/": "2026-12-29",
  ...Object.fromEntries(Object.entries(guideDates).map(([path, dates]) => [path, dates.modified.slice(0, 10)])),
};
