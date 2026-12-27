# 5. Use temporary AWS credentials for deploys

**Status:** Proposed

## Context

Deploys use an AWS access key created in May 2025 and stored as a GitHub secret. It doesn't expire. The permissions of the user behind it haven't been reviewed.

## Options

| Option | In its favor | Against it |
|---|---|---|
| **Keep the key** | Works today | A leak gives lasting access |
| **Rotate the key regularly** | Shortens the exposure | Manual, and easy to forget |
| **GitHub OIDC with an IAM role** | No stored secret. Limited to one repository and branch | Needs setup in AWS |

## Decision

Move to OIDC after the new site is live. The steps are in [oidc.md](../oidc.md).

## Consequences

- There is no long-lived AWS key left to leak.
- Anyone who can push to `main` can still deploy, so branch protection becomes the main control.
