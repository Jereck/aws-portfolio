# 1. Build the site with Astro

**Status:** Accepted, December 2026

## Context

The site needs to hold long case studies, projects and articles written in Markdown. One person maintains it. Nearly every page is text and diagrams that are the same for every visitor.

## Options

| Option | In its favor | Against it |
|---|---|---|
| **Vanilla HTML** | Nothing to install, build or update | The header, footer and page details are copied into every file, and nothing checks the content |
| **Next.js** | Familiar, and strong for interactive apps. Can export static files | Sends React to the browser even for pages that don't use it, and has more to learn, configure and upgrade than this site needs |
| **Astro** | Built for content. Checks Markdown fields and sends no JavaScript unless a page asks for it | Adds a build step, packages to update, and a less familiar tool |

## Decision

Use Astro to build static files, with plain CSS and no interface framework.

## Consequences

- Adding a case study means adding a Markdown file.
- A mistake in a content field fails the build before it reaches visitors.
- Packages need updates and security checks that the old site didn't.
- Leaving Astro would be manageable, because the content is Markdown and the output is plain HTML.

**Revisit if** the site needs accounts or pages that differ for each visitor.
