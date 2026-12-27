# Deploying without stored AWS keys

**Status: proposed.** Nothing here has been set up.

Today, GitHub stores an AWS access key that works until someone revokes it. With OpenID Connect (OIDC), GitHub proves which repository and branch is running, and AWS returns credentials that expire within an hour.

Do this after the Astro site is live and stable, so only one thing changes at a time. Replace `ACCOUNT_ID` and `DISTRIBUTION_ID` with your own values.

## 1. Tell AWS to trust GitHub's identity service

In IAM, open **Identity providers** and add an OpenID Connect provider:

- Provider URL: `https://token.actions.githubusercontent.com`
- Audience: `sts.amazonaws.com`

Skip this if the account already has it. AWS allows one per account.

## 2. Create a role only this repository can use

Name it `aws-portfolio-deploy`, with this trust policy:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Federated": "arn:aws:iam::ACCOUNT_ID:oidc-provider/token.actions.githubusercontent.com"
      },
      "Action": "sts:AssumeRoleWithWebIdentity",
      "Condition": {
        "StringEquals": {
          "token.actions.githubusercontent.com:aud": "sts.amazonaws.com",
          "token.actions.githubusercontent.com:sub": "repo:Jereck/aws-portfolio:ref:refs/heads/main"
        }
      }
    }
  ]
}
```

The `sub` line limits the role to the `main` branch. If the deploy job later uses a GitHub environment, that value changes to `repo:Jereck/aws-portfolio:environment:NAME`.

## 3. Give the role only what a deploy needs

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "s3:ListBucket",
      "Resource": "arn:aws:s3:::www.jakereck.com"
    },
    {
      "Effect": "Allow",
      "Action": ["s3:PutObject", "s3:DeleteObject"],
      "Resource": "arn:aws:s3:::www.jakereck.com/*"
    },
    {
      "Effect": "Allow",
      "Action": "cloudfront:CreateInvalidation",
      "Resource": "arn:aws:cloudfront::ACCOUNT_ID:distribution/DISTRIBUTION_ID"
    }
  ]
}
```

## 4. Change the workflow

In the `deploy` job of `.github/workflows/frontend-cicd.yml`, add the permission:

```yaml
permissions:
  contents: read
  id-token: write
```

Then replace the two key settings in the credentials step with the role:

```yaml
with:
  role-to-assume: arn:aws:iam::ACCOUNT_ID:role/aws-portfolio-deploy
  aws-region: us-east-1
```

## 5. Prove it works, then remove the keys

1. Merge the change and confirm the deploy succeeds.
2. In IAM, **deactivate** the old access key. Don't delete it yet.
3. Deploy again. If it fails, reactivate the key and revert the workflow change.
4. Once a deploy succeeds, delete the key and the `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` GitHub secrets.

Check that nothing else uses the old key before deactivating it. IAM shows when and where it was last used.

The secrets `AWS_S3_BUCKET` and `CLOUDFRONT_DISTRIBUTION_ID_BLOG` aren't used by the current workflow and may be left over from the old blog.
