# Contributing

Thanks for helping make Blackbox better.

## Reporting a privacy or security issue

If Blackbox stores a secret it should have masked, or sends or keeps data it shouldn't, please report it privately through [GitHub security advisories](https://github.com/prigat-a/Chrome-blackbox-ext/security/advisories/new). Don't paste real tokens or exports into a public issue.

## Reporting a bug

Open an issue with the **Bug report** template. Include your Chrome version, the kind of page (for example a GraphQL client like Apollo or Relay), and what you expected to see recorded. If you attach an exported JSON file, check it for personal data first.

## Developing

There is no build step. Load the folder as an unpacked extension (`chrome://extensions` → Developer mode → Load unpacked), edit the files, then click the reload icon on the extension card and reload the page you're testing.

- `background.js` captures network requests, stores and prunes the log, and applies redaction.
- `interceptor.js` runs in the page's world and wraps `console`; `relay.js` forwards those entries.
- `devtools.js` adds the DevTools panel and captures GraphQL response bodies.
- `ui.js` / `ui.css` are the shared popup and panel view.

`./scripts/package.sh` builds the store ZIP and fails if a file the extension references is missing, which is a quick sanity check before opening a pull request. There are no automated tests yet.

## Pull requests

- Keep each pull request to one change and describe how you tested it.
- Anything that records new data needs a matching redaction and a line in the README's "What it records" table and in `PRIVACY.md`.
