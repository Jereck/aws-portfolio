# Migration and rollback

## Approach

The framework changed and the AWS infrastructure didn't. If something breaks after launch, the cause is in the files and not in the hosting, and going back is a Git revert.

The work was done on the `modernization` branch. Pushing that branch doesn't deploy. **Merging to `main` does.**

## Launch checklist

Before merging:

- [x] The final design is chosen: dark showcase pages (Home, Projects), light reading pages.
- [ ] `npm run verify` passes.
- [ ] The pull request's checks pass on GitHub.
- [ ] The case study and About text have been read by Jake.
- [ ] The bucket's website settings have been saved, so they can be restored:

  ```sh
  aws s3api get-bucket-website --bucket www.jakereck.com
  ```

Right after the deploy finishes:

- [ ] Set the error page. This replaces the bucket's whole website configuration, so if the saved settings include redirect rules, add the error page in the S3 console instead.

  ```sh
  aws s3 website s3://www.jakereck.com --index-document index.html --error-document 404.html
  ```

- [ ] These load: `/`, `/architecture/`, `/architecture/portfolio-website/`, `/architecture/stackmissions/`, `/architecture/petwasit/`, `/projects/`, `/experience/`, `/about/`.
- [ ] `/about` (no final slash) redirects to `/about/`.
- [ ] A made-up address shows the custom page and returns status 404.
- [ ] The visit total appears in the home page footer on both `jakereck.com` and `www.jakereck.com`.
- [ ] `/robots.txt` and `/sitemap-index.xml` load.

## Rollback

**A bad release after launch:** revert the commit and push to `main`. The previous version is rebuilt and deployed.

```sh
git revert <commit>
git push
```

**Going back to the old site:** revert the merge.

```sh
git revert -m 1 <merge commit>
git push
```

That restores `website/` and the old workflow together. The old workflow runs because its own file changed, uploads the old site and deletes the new files. The error page setting can stay; mistyped addresses would show Amazon's page again, as before.

**If deployment itself is broken:** check out the last good commit, run `npm ci && npm run verify`, and upload `dist/` with the commands in `.github/workflows/frontend-cicd.yml`.

If the pull request is squashed or rebased instead of merged, use the first form of `git revert`.
