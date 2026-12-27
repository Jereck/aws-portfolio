# Architecture

## Before: one hand-written page

The site was one HTML page with a stylesheet, a script and an error page in `website/`. GitHub Actions copied that folder to S3 on every push to `main` that changed it.

This was cheap and reliable. It had three limits:

- Long case studies would have meant copying the header, footer and page details into every new file.
- Nothing checked a change before it reached production.
- Mistyped addresses showed Amazon's own error page.

## Now: Astro builds static files

The AWS services are the same. What changed is how the files are made and checked.

```mermaid
flowchart LR
    Visitor -- finds the site --> R53[Route 53]
    Visitor -- loads pages --> CF[CloudFront] -- cache misses --> S3[S3 website bucket]
    Visitor -- counts the visit --> URL[Lambda function URL] --> DDB[(DynamoDB)]
    MD[Markdown and templates] --> GH[GitHub Actions: check and build]
    GH -- main only: upload --> S3
    GH -- main only: clear cache --> CF
```

| Part | Job |
|---|---|
| Astro | Turns Markdown and templates into HTML files |
| S3 website endpoint | Stores the files and finds `index.html` inside each folder |
| CloudFront | Serves the files over HTTPS and caches them |
| Route 53 | Points the domain at CloudFront |
| Lambda and DynamoDB | Count visits, separately from the pages |
| GitHub Actions | Checks every pull request, and deploys `main` |

### Addresses

Every page is a folder with an `index.html`, so `/about/` is stored as `about/index.html`. The S3 website endpoint resolves these on its own. CloudFront must keep using that endpoint: with the bucket's other (REST) endpoint, every address except `/` would fail unless a CloudFront Function filled in the file name.

`jakereck.com` and `www.jakereck.com` both serve the site. Pages name `https://jakereck.com` as the main address so search engines treat them as one.

### Deployment

1. Every pull request, and every push to `main` that affects the site, installs the exact locked packages, checks types and content, builds the site and tests internal links.
2. On `main` only, the files from that same build go to S3. Files with a fingerprint in their name go first, so a new page never points at a missing stylesheet.
3. The CloudFront cache is cleared, then files that are no longer part of the site are deleted.

| Files | Browser cache | CloudFront cache |
|---|---|---|
| `_astro/*` (name changes when the content does) | 1 year | 1 year |
| Everything else | Checked on every visit | 1 day, cleared on every deploy |

## Next: recommended improvements

In the order I'd do them:

1. **Use temporary AWS credentials for deploys.** See [oidc.md](oidc.md).
2. **Add security headers** with a CloudFront response headers policy.
3. **Make the bucket private.** Move CloudFront to the REST endpoint with origin access control. This needs a CloudFront Function to fill in `index.html`, and the same function can redirect `www`.
4. **Define the AWS resources in CDK**, including the visit counter's Lambda code, which isn't in this repository yet.
5. **Turn on S3 versioning** as a second way to recover files.
