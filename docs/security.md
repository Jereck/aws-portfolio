# Security

The site is public, with no accounts, forms or personal data. What needs protecting is the ability to change it.

## In place

- CloudFront redirects HTTP to HTTPS.
- Listing the bucket's files publicly is refused.
- The workflow has read-only access to the repository, and pull requests never receive AWS credentials.
- Workflow actions are pinned to exact commits, so a changed release tag can't alter them.
- `npm ci` installs the exact package versions in the lockfile.
- Pages make one request outside the site: the visit counter. Fonts are served from the site itself.

## Known risks

| Risk | Effect | Planned fix |
|---|---|---|
| Deploys use long-lived AWS keys | Anyone who gets them can do whatever that user can, until they're revoked | [Temporary credentials](oidc.md) |
| The permissions of the current deploy user haven't been reviewed | It may be able to do more than deploy | Replaced by a role limited to this site |
| The S3 bucket can be read directly | Visitors can bypass CloudFront. The files are public anyway | Private bucket with origin access control |
| No security headers | Weaker protection against framing and content injection | CloudFront response headers policy |
| The counter's address is public | Anyone can inflate the total or cause small Lambda charges | Limit concurrency on the function; set a billing alarm |
| Build tools can have vulnerabilities | They run during builds, not in visitors' browsers | Run `npm audit` before releases and update |

`main` has no branch protection. Requiring the "Check and build" job to pass before merging would stop an unchecked change from being deployed.
