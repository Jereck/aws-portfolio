---
title: This portfolio on AWS
summary: How this site is hosted on AWS, why I rebuilt it as a static Astro site, and which parts of the design I would change next.
status: implemented
updated: 2026-12-27
technologies: [Astro, TypeScript, S3, CloudFront, Route 53, Lambda, DynamoDB, GitHub Actions]
order: 1
repo: https://github.com/Jereck/aws-portfolio
diagrams:
  - file: hosting.svg
    smallFile: hosting-small.svg
    title: Hosting and deployment today
    status: implemented
    description: A visitor's browser finds the site through Route 53, then loads pages from CloudFront. CloudFront fetches anything it hasn't cached from an S3 bucket set up for static website hosting. The browser also calls a Lambda function URL, which adds one to a visit total in DynamoDB. GitHub Actions builds the site, uploads the files to S3 and clears the CloudFront cache.
  - file: target.svg
    smallFile: target-small.svg
    title: Private bucket and deploys without stored keys
    status: proposed
    description: CloudFront becomes the only way to reach the files, sending signed requests to a private S3 bucket. A CloudFront Function maps folder addresses to their index pages and redirects www. GitHub Actions exchanges an identity token for temporary credentials from an IAM role that can only update this site. Dashed parts are not built yet.
evidence:
  - claim: Traffic is encrypted
    check: Requested the site over plain HTTP
    result: CloudFront answered 301 and redirected to HTTPS
    date: 2026-12-27
  - claim: Missing pages report an error
    check: Requested an address that doesn't exist
    result: The status code was 404
    date: 2026-12-27
  - claim: The bucket's file list is not public
    check: Requested a listing directly from S3
    result: S3 answered 403 Forbidden
    date: 2026-12-27
  - claim: Text files are compressed
    check: Requested the home page with compression allowed
    result: CloudFront returned it with Brotli compression
    date: 2026-12-27
---

## Business problem

The old site was a single page listing projects and skills. It showed what I had built but not how I make technical decisions, which is what someone hiring for architecture work needs to see. Adding a long case study to one hand-written HTML file would also have made it hard to maintain.

## Requirements

**The site must:**

- Publish case studies, projects and articles written in Markdown.
- Keep unfinished work out of the public site.
- Give every page its own address, title and description.
- Keep the existing visit counter.

**It should also be:**

- **Fast:** pages are ready-made files, with no framework code sent to the browser.
- **Accessible:** usable with a keyboard and a screen reader, and readable on a phone.
- **Cheap to run:** no servers that cost money while idle.
- **Easy to undo:** a bad release can be reversed from Git.

## Constraints and assumptions

- One person maintains it, so every extra tool has a real cost.
- The existing S3, CloudFront, Route 53, Lambda and DynamoDB setup stays in place.
- Everything on the site is public, and content changes a few times a month at most.

## Solution

Astro turns Markdown and templates into plain HTML files. GitHub Actions uploads those files to S3, and CloudFront serves them. No application server runs when someone visits.

The visit counter is the only part that runs code per visit. It is separate from the pages, so if it fails, the number disappears and everything else keeps working.

## Technology choices

| Option | In its favor | Against it | Decision |
|---|---|---|---|
| **Astro** | Markdown content with checked fields, and plain HTML output | Adds a build step and packages to update | Chosen |
| **Next.js** | I already use it, and it suits interactive apps | Sends React to the browser for pages that don't need it | Rejected |
| **Hand-written HTML** | No build step and nothing to update | Shared parts get copied into every page | Outgrown |

## Decisions

### Keep the current hosting during the rebuild

Changing the framework and the infrastructure together would make a failure harder to trace. The S3 website endpoint already finds the `index.html` file inside a folder, so nested pages need no new infrastructure. The cost is that the bucket stays publicly readable for now.

### Check content fields during the build

Each case study declares its status, diagrams and evidence in a fixed format. A study marked "verified" with no evidence stops the build. That makes the labels on this site a rule, not a habit.

### Keep the counter outside the page

The counter could have been a reason to add a server. Leaving it as a small browser request keeps the pages cacheable. Visitors without JavaScript aren't counted.

### Deploy only what was tested

Every pull request is checked and built, but only `main` can deploy. The files that go live are the same ones that passed the checks, not a second build.

The [full decision records](https://github.com/Jereck/aws-portfolio/tree/main/docs/adr) are on GitHub.

## Security

- CloudFront redirects plain HTTP to HTTPS.
- The site has no accounts, forms or personal data.
- Deployments still use long-lived AWS keys stored as GitHub secrets. This is the weakest part of the design.

The proposed fix is GitHub's OpenID Connect support. AWS would trust only this repository's `main` branch and issue temporary credentials for each deployment:

```json
{
  "StringEquals": {
    "token.actions.githubusercontent.com:aud": "sts.amazonaws.com",
    "token.actions.githubusercontent.com:sub": "repo:Jereck/aws-portfolio:ref:refs/heads/main"
  }
}
```

## Reliability and scaling

| If this fails | Visitors see | Recovery |
|---|---|---|
| Visit counter | No visit total; pages work normally | Fix it separately from the site |
| A bad release | The broken page | Revert the change in Git, which redeploys the previous version |
| S3 | Cached pages until they expire, then errors | Wait for AWS; there is no second region |

CloudFront absorbs traffic spikes, and there are no servers to resize. A second region isn't worth its cost and upkeep for a personal site.

## Cost

The one fixed AWS hosting charge is the Route 53 hosted zone, at $0.50 a month. S3, CloudFront, Lambda and DynamoDB charge by use. I haven't added figures from the actual bill yet, so treat this as an outline and not a measured result.

## Known limitations

- The S3 bucket can be read directly, bypassing CloudFront. The files are public anyway, but it weakens CloudFront as the single entry point.
- The counter's address is public, so anyone can inflate the total. It is a novelty and not analytics.
- The AWS resources were created by hand and aren't defined in code.
- `jakereck.com` and `www.jakereck.com` both serve the site. Pages name the first as the main address.

## Next improvements

1. Replace the stored AWS keys with temporary credentials.
2. Make the bucket private and route all requests through CloudFront.
3. Add security headers.
4. Define the infrastructure in AWS CDK.
