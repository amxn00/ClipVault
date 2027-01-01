# ClipVault

A responsive, local-first bookmark and resource manager built with vanilla HTML, CSS, and JavaScript. Save useful links, organize them into collections, add notes and tags, and revisit favorites from a clean personal library.

## Features
- Save resources with a title, URL, description, type, collection, and tags.
- Create custom collections.
- Search titles, notes, URLs, domains, tags, and collection names.
- Filter by resource type and sort by date or title.
- Switch between grid and list layouts.
- Favorite, inspect, edit, open, and delete saved resources.
- Persist data in browser localStorage.
- Responsive dark interface with reduced-motion support.
- Seed content for a useful first-run experience.

## Run locally
No package manager, build step, or third-party JavaScript dependency is required.

1. Clone the repository: `git clone https://github.com/amxn00/ClipVault.git`
2. Open `index.html` in a modern browser, or serve the folder with VS Code Live Server.
3. Add a resource using **Save a resource**.

## Project structure

```text
ClipVault/
├── index.html          # App structure and dialogs
├── styles.css          # Responsive visual system
├── app.js              # State, persistence, filtering, and interactions
├── tests/
│   └── smoke.test.mjs  # Dependency-free project integrity tests
└── .github/
    └── workflows/
        └── ci.yml      # Syntax and smoke-test workflow
```

## Development checks
Requires Node.js 20 or newer for the built-in test runner. The app itself runs without Node.js.

```bash
node --check app.js
node --test
```

GitHub Actions runs both checks on pushes and pull requests.

## Data and privacy
ClipVault stores saved resources in the current browser profile using `localStorage`. There is no account system, server, analytics, or cloud synchronization. Clearing browser storage or using another browser/device will not preserve this library, so export/backup is not currently available.

The app does not fetch webpage content, generate thumbnails, or call an AI service. No API keys or credentials are needed.

## Browser support
Use a recent version of Chrome, Edge, Firefox, or Safari. Google Fonts are loaded remotely for typography; the app remains usable with system fallback fonts if that request is unavailable.

## License
MIT. See [LICENSE](LICENSE).