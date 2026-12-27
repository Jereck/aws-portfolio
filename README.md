# Jake Reck's portfolio

The source for [jakereck.com](https://jakereck.com): architecture case studies, projects and experience. Astro builds it into static files, and AWS serves them.

```mermaid
flowchart LR
    Visitor -- finds the site --> R53[Route 53]
    Visitor -- loads pages --> CF[CloudFront] --> S3[S3 bucket]
    Visitor -- counts the visit --> URL[Lambda function URL] --> DDB[(DynamoDB)]
    GH[GitHub Actions] -- upload --> S3
    GH -- clear cache --> CF
```

## Run it locally

You need Node.js 22.23.4 or newer.

```sh
npm ci
npm run dev
```

| Command | What it does |
|---|---|
| `npm run dev` | Live preview, including drafts |
| `npm run verify` | Checks types and content, builds the site and tests internal links |
| `npm run preview` | Serves the last build, exactly as visitors would get it |

The visit counter only runs on the live domain, so local previews don't add visits.

## Where things are

| Folder | Contents |
|---|---|
| `src/content/` | Case studies, projects and articles in Markdown |
| `src/data/` | Work history, skills, headline and links |
| `src/pages/`, `src/layouts/`, `src/components/` | Page templates |
| `src/styles/` | Colors, type and shared styles. Home and Projects use the dark theme; reading pages stay light |
| `templates/` | Files to copy for new content, with [instructions](templates/README.md) |
| `docs/` | [Architecture, migration, security and decision records](docs/README.md) |

## Deployment

Pull requests are checked and built. Pushes to `main` are checked, built and **deployed to the live site**. See [docs/architecture.md](docs/architecture.md#deployment).
