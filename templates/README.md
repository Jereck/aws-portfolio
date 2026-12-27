# Publishing new content

You only need Markdown files. No components have to change.

| To add | Copy | To |
|---|---|---|
| A case study | `case-study.md` | `src/content/architecture/<name>/index.md`, with its SVG diagrams beside it |
| A project | `project.md` | `src/content/projects/<name>.md` |
| An article | `article.md` | `src/content/articles/<name>.md` |

`<name>` becomes the page address, so use lowercase words and hyphens.

1. Run `npm run dev` and open the address it prints. Drafts show here, marked "Draft".
2. Delete the `draft: true` line when it's ready.
3. Run `npm run verify`. It checks the content fields, builds the site and tests every internal link.

Good to know:

- Drafts are left out of the built site, but this repository is public, so anyone can read them on GitHub.
- A case study marked `verified` must list its evidence, or the build stops.
- Articles joins the navigation when the first article is published.
- For an extra image in the text, put it beside the Markdown file and write `![What it shows](./image.png)`.
- Work history and skills are in `src/data/experience.ts`. The headline and links are in `src/data/site.ts`.
- In diagrams, draw proposed parts with dashed lines and built parts with solid lines.
