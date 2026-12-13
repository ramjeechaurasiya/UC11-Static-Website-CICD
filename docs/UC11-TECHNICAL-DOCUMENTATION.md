# UC11 — CRAVE Static Website Multi-Environment CI/CD
## Comprehensive Technical Project Documentation and Architecture Report

**Version:** 1.2 — 13 December 2026 (private S3 verified; Jenkins EC2 retired)
**Project type:** Cloud / DevOps / Infrastructure as Code / Static Website Delivery
**Academic use case:** UC11 — Static Website CI/CD with S3, CloudFront and Multi-Environment
**Project brand:** CRAVE — Department of Information Technology
**Repository:** https://github.com/ramjeechaurasiya/UC11-Static-Website-CICD
**AWS region:** `ap-south-1`
**Implementation classification:** Operational **alternative architecture**, with explicit exceptions to CloudFront-specific requirements.

> **Evidence discipline:** “Verified” means supported by shared AWS CLI logs, the successful pipeline-stage output, or reviewed files. A successful pipeline is not proof that every original UC11 architectural requirement is satisfied. Private S3 conversion **was applied and independently checked** using Terraform and AWS CLI output. The five pipeline stages subsequently showed success; status reports are point-in-time observations, not continuous monitoring. Dates and test results below refer to the reported audit on 13 December 2026, not continuous monitoring.

---

# 1. Executive summary

The project demonstrates a multi-environment static website delivery workflow for a department website. The interface is built using HTML, CSS and JavaScript with Vite; the visual brand is **CRAVE**, and the content is focused on the Information Technology department (academics, faculty, facilities, research, student opportunities and updates).

Changes to the `main` branch trigger AWS CodePipeline, which coordinates build, staging publication, a manual approval gate, and production publication. AWS CodeBuild performs building and deployment. Public staging and production websites run on Cloudflare Pages with HTTPS and CDN delivery. Parallel copies of the built site are also deployed to environment-specific Amazon S3 buckets. Terraform controls the AWS infrastructure and IAM permissions. Secrets are referenced from AWS Systems Manager Parameter Store.

The project could not create an Amazon CloudFront distribution because the AWS account encountered a distribution/account-verification restriction. The implementation therefore substituted Cloudflare Pages for public delivery. This substitution provides a working global HTTPS website but **does not reproduce** the specified private S3 origin with CloudFront OAC, AWS ACM viewer-certificate integration, or CloudFront cache invalidation.

## 1.1 Objective

- Publish department information globally through a CDN over HTTPS.
- Automate build and staging deployment after source commits.
- Enforce a manual approval decision before any production deployment.
- Maintain separate staging and production deploy targets.
- Provision and control AWS resources using Terraform, without manual uncontrolled state changes.
- Keep access tokens out of Git through AWS SSM Parameter Store.
- Record infrastructure constraints and architectural trade-offs accurately.

## 1.2 Scope boundaries

**In scope:** Static frontend, build pipeline, GitHub trigger, AWS pipeline orchestration, CodeBuild, Terraform IAM/S3 configuration, Cloudflare Pages, S3 deployment copies, environment verification and evidence.

**Out of scope / not delivered:** CloudFront distributions, private S3 origin through OAC, ACM viewer TLS for CloudFront, CloudFront invalidation, custom DNS (Route 53 optional in UC11), application backend/database, automated release rollback, verified multi-region latency measurements.

---

# 2. Original UC11 specification and traceability matrix

**Problem statement:** “A department website must be fast globally and updated automatically on every commit, with separate staging and production.”

**Requested tasks:** (1) Host on private S3 fronted by CloudFront OAC; (2) HTTPS with ACM; (3) commit → build/minify → staging → approval → production; (4) automatic CloudFront invalidation; (5) Terraform/CloudFormation provisioning of both environments.

| Requirement ID | Requirement | Observed realization | Compliance |
|---|---|---|---|
| R1 | Static department website | CRAVE IT Department website | Yes |
| R2 | Private S3 bucket as website origin | Staging and production S3 buckets are private (all four public-access flags true; public policies and website hosting removed), but **Cloudflare Pages does not use S3 as its origin** | **Partial: private buckets yes; S3-origin CDN no** |
| R3 | CloudFront with OAC | No CloudFront distributions in checked account response | **No** |
| R4 | ACM HTTPS for delivery | HTTPS from Cloudflare Pages, not ACM-backed CloudFront | **Alternative, not exact** |
| R5 | Git commit triggers build | AWS CodeConnections + CodePipeline | Yes |
| R6 | Minified/compiled static output | Vite build generates compiled HTML/CSS/JS assets | Yes |
| R7 | Staging environment | Cloudflare Staging and staging S3 bucket | Yes |
| R8 | Manual approval | CodePipeline approval stage | Yes |
| R9 | Production environment | Cloudflare Production and production S3 bucket | Yes |
| R10 | Automatic CloudFront invalidation | No distribution, no invalidation call | **No** |
| R11 | Terraform/CloudFormation | Terraform-managed AWS components | Yes for implemented AWS components |
| R12 | Pipeline + IaC + README deliverables | Pipeline functioning, Terraform present, documentation generated here | Yes with explicit deviations |

**Compliance conclusion:** The deployed system demonstrates CI/CD principles and multi-environment website publication. It does **not** meet all AWS vendor-specific implementation details of original UC11. Faculty evaluation should recognize the distinction.

---

# 3. Architecture: detailed diagrams

## 3.1 Logical layers

```mermaid
flowchart TB
    subgraph Source[Source control and CI trigger]
      G[GitHub main branch] --> CONN[AWS CodeConnections]
    end
    subgraph Orchestration[AWS CI/CD — ap-south-1]
      CONN --> CP[AWS CodePipeline]
      CP --> B[CodeBuild: uc11-build]
      B --> ART[(S3 Pipeline Artifact Bucket)]
      ART --> ST[CodeBuild: uc11-deploy-staging]
      ST --> APR{Manual Approval}
      APR -->|Approved| PR[CodeBuild: uc11-deploy-production]
      APR -->|Rejected| REJ[Stop before production]
    end
    subgraph Distribution[Public delivery — independent environment copies]
      ST --> CFS[Cloudflare Pages Staging]
      PR --> CFP[Cloudflare Pages Production]
      USERS[Browsers / users] --> CFS
      USERS --> CFP
    end
    subgraph Storage[Additional AWS-hosted static website copies]
      ST --> S3S[(S3 Staging)]
      PR --> S3P[(S3 Production)]
    end
    subgraph Security[Infrastructure and runtime access]
      TF[Terraform] -. creates and configures .-> CP
      TF -. creates and configures .-> B
      IAM[AWS IAM CodeBuild Role] -. permits deployment .-> ST
      IAM -. permits deployment .-> PR
      SSM[AWS SSM Parameter Store] -. Cloudflare token/account ID .-> ST
      SSM -. Cloudflare token/account ID .-> PR
    end
```

Note: the artifact S3 bucket is an internal CodePipeline exchange store and is different from the two S3 website buckets.

## 3.2 Source-to-production sequence diagram

```mermaid
sequenceDiagram
    autonumber
    actor Dev as Developer
    participant Git as GitHub
    participant CP as AWS CodePipeline
    participant B as CodeBuild Build
    participant ST as CodeBuild Staging
    participant CFs as Cloudflare Staging
    participant S3s as S3 Staging
    actor Rev as Approver
    participant PR as CodeBuild Production
    participant CFp as Cloudflare Production
    participant S3p as S3 Production
    Dev->>Git: Push commit to main
    Git-->>CP: CodeConnections source revision
    CP->>B: Run Vite build
    B-->>CP: Compiled artifact
    CP->>ST: Release compiled build artifact
    ST->>CFs: Wrangler Pages deploy
    ST->>S3s: aws s3 sync --delete
    ST-->>CP: Staging success/failure
    CP->>Rev: Manual approval required
    Rev->>CP: Approve
    CP->>PR: Execute production action
    PR->>PR: npm ci, production Vite build
    PR->>CFp: Wrangler Pages deploy
    PR->>S3p: aws s3 sync --delete
    PR-->>CP: Production success/failure
```

**Nuance:** Production rebuilds rather than reusing the exact compiled staging artifact. CodeBuild source and dependency resolution should be controlled if strictly identical artifacts are required.

## 3.3 Target AWS architecture, not implemented

```mermaid
flowchart LR
  USER[Public Users] --> HTTPS[CloudFront distribution HTTPS]
  ACM[ACM TLS certificate for custom domain] -.-> HTTPS
  HTTPS --> OAC[CloudFront Origin Access Control]
  OAC --> REST[(Private S3 REST origin)]
  PIPE[CodePipeline/CodeBuild] --> REST
  PIPE --> INV[Create CloudFront invalidation]
  INV --> HTTPS
```

**Do not draw Cloudflare Pages as if it were fetching from S3.** The current setup performs two independent deployments rather than S3-origin CDN delivery.

## 3.4 Deployment and runtime data flows

**Deployment path:** GitHub source → AWS pipeline artifact → CodeBuild → Cloudflare Pages, and CodeBuild → S3.
**Runtime path:** Browser → Cloudflare edge → Cloudflare-hosted Pages asset.
**Historical S3 runtime path:** Before private conversion, browsers could access a separate public S3 static website endpoint over HTTP. This path has now been disabled.
**Current private S3 runtime:** Anonymous public S3 website access is unavailable; authorized CodeBuild/IAM requests can still write objects. Cloudflare Pages does not rely on S3 for serving visitors.

---

# 4. Service-by-service justification

## 4.1 Git and GitHub

**Responsibility:** Track versioned source files, review changes and provide a reproducible commit ID. `main` is the observed deployment branch. Git is the single source of truth for the website code. Git push is the supported automatic deployment trigger, not manual S3 editing.

**Why needed:** Avoid server-by-server manual uploads and keep a change history. A commit SHA supports traceability from source to pipeline execution.

**Operational notes:** `.gitignore` must keep `node_modules/`, `dist/` where appropriate, Terraform state, credentials and generated secret-bearing outputs out of source control.

## 4.2 AWS CodeConnections

**Responsibility:** Connect GitHub to the source action of CodePipeline. Allows source revisions to be ingested without writing a custom polling script.

**Why needed:** Managed source-trigger integration. Connection was configured and successfully used in multiple pipeline runs.

## 4.3 AWS CodePipeline

**Responsibility:** Orchestrate `Source`, `Build`, `Deploy_Staging`, `Manual_Approval`, `Deploy_Production` and convey success/failure state.

**Why needed:** Clearly defined ordered stages, repeatable promotion gate, execution history. Prevents production deployment before an authorized approval.

**Limitation:** Pipeline success proves the actions reported success. It does not guarantee content hash equality across all four copies or automatically undo partial releases.

## 4.4 AWS CodeBuild

**Responsibility:** Run Node/npm/Vite build and Wrangler/AWS CLI deployment actions. Projects seen in Terraform refresh logs:

- `uc11-build` — build project.
- `uc11-deploy-staging` — staging deployment.
- `uc11-deploy-production` — production deployment.

**Why needed:** Reproducible managed execution environment, build logs and IAM-based service authorization.

**Issues faced:** At an earlier stage, the regional CodeBuild compute quota prevented project operation/creation. A quota increase for `BUILD_GENERAL1_SMALL` was approved; a later fully successful pipeline demonstrates subsequent operation. Do not conflate this resolved CodeBuild quota issue with the **unresolved CloudFront distribution/account restriction**.

## 4.5 Vite, HTML, CSS and JavaScript

**Responsibility:** Build the static website into optimized production files. User-observed build output contained `dist/index.html`, hashed CSS and hashed JS assets. Site is a static Vite frontend, **not React as the original README incorrectly stated**.

**Why needed:** Smaller, deployable files and repeatable build command. Hashed filenames assist browser cache correctness when new assets are published.

**Environmental nuance:** `VITE_APP_ENV`, `VITE_APP_VERSION`, `VITE_COMMIT_SHA` are set during production build. Whether these values appear on the website depends on frontend code consuming them. Earlier live footer labels displayed LOCAL/dev; investigate rather than claim fixed.

## 4.6 Cloudflare Pages

**Responsibility:** Host the public website files, provide Cloudflare-managed HTTPS for `*.pages.dev` addresses, distribute content from Cloudflare infrastructure. Separate Pages projects exist for staging and production.

**Why selected:** CloudFront distribution creation was blocked. Pages enabled continuity of the CDN/HTTPS deliverable and integrates with Wrangler in CodeBuild.

**Important:** Pages is a static hosting platform with its own deployed copy. It is **not** an S3-origin proxy in this architecture. It does not expose an AWS OAC feature or use this project's AWS ACM certificate.

**Why two projects:** Independent URLs and release lifecycle. Staging tests changes without pushing them to production until approved.

## 4.7 Amazon S3

**Three distinct roles:**

1. `uc11-cicd-artifacts-542701343980-ap-south-1`: CodePipeline artifact storage.
2. `uc11-crave-staging-542701343980`: Staging static website object copy.
3. `uc11-crave-production-542701343980`: Production static website object copy.

**Why S3 remains present:** It is explicitly listed in UC11, provides separate environment object storage, supports reliable static asset syncing, and can be used as a basis for future AWS CDN migration or a deployment-copy/audit source.

**But critically:** S3 is not the origin of Cloudflare Pages and not necessary for Pages to keep serving an already deployed version. Thus, its present role is weaker than the original UC11 private origin requirement.

**Observed history:** At one point, staging S3 contained the IT Department content and production S3 contained the older website. A manual production `aws s3 sync` corrected production, then buildspecs/IAM were updated to add automatic S3 sync; a five-stage pipeline subsequently succeeded.

**Privacy evidence and remediation:** Initially both website buckets had `BlockPublicPolicy=false` and `RestrictPublicBuckets=false`, plus Terraform public-read policies and website endpoint configurations. On 13 December 2026, Terraform removed both public-read policies and both website configurations, and enabled all four Block Public Access settings on both buckets. AWS CLI subsequently showed all four settings `true` and `NoSuchBucketPolicy` for both buckets. Existing bucket resources and objects were preserved. The public S3 website endpoints are no longer delivery paths.

## 4.8 AWS IAM

**Responsibility:** CodeBuild assumes a service role. Policies grant access to CloudWatch logs, pipeline artifact S3 bucket, Cloudflare SSM parameters, and staging/production S3 bucket listing + object write/read/delete.

**Why needed:** Terraform-defined authorization; deployments shouldn't require publishing credentials in source code. New website bucket permissions included `ListBucket`, `GetBucketLocation`, `GetObject`, `PutObject`, `DeleteObject` scoped to two named buckets.

**Security observation:** A single CodeBuild role with write permissions to both website buckets is expedient but not ideal least privilege. Production and staging roles can be separated for stronger isolation.

## 4.9 AWS SSM Parameter Store

**Responsibility:** Stores Cloudflare API token and account ID as parameters:

```text
/uc11/cloudflare/api-token
/uc11/cloudflare/account-id
```

**Why needed:** Parameter values must not appear in GitHub files. CodeBuild resolves them at runtime with IAM authorization. The token should be appropriately scoped, rotated, and never printed by echo/verbose shell commands. Encrypt sensitive values as SecureString.

## 4.10 Terraform

**Responsibility:** Manage AWS services as versioned configuration, detect drift and produce human-readable plans. Terraform refresh confirmed CodePipeline, CodeBuild, private S3 and IAM. Jenkins resources were subsequently removed by a controlled Terraform plan/apply. After retirement, `terraform validate` succeeded and `terraform plan` returned **No changes**.

**Why needed:** Repeatability, shared review, safer planning and audit trail. Do not change S3 ACL/bucket policies in AWS console and forget to update Terraform.

## 4.11 CloudWatch Logs

**Responsibility:** Store CodeBuild logs for build and deployment diagnostics. Helps explain a failed Wrangler deployment, missing artifact or S3 `AccessDenied`.

## 4.12 Jenkins + EC2: earlier fallback

An EC2-hosted Jenkins path was explored during the initial CodeBuild quota obstacle. Once the CodeBuild quota was raised and the main pipeline succeeded, Jenkins was no longer used for releases. **Retirement completed on 13 December 2026:** Terraform plan showed `0 to add, 0 to change, 8 to destroy`, confined to the Jenkins EC2 instance, security group, instance profile, IAM role, two role policies and two IAM policy attachments. The instance `i-04354b4f91888a0df` (`t3.small`) was verified `terminated` by AWS CLI. A subsequent `terraform validate` succeeded and `terraform plan` returned **No changes**. Four obsolete Jenkins Terraform files were removed from the working repository and pushed in commit `5482056`. The instance root EBS volume had `delete_on_termination = true`; an independent check for residual cost-producing resources is not yet recorded. The original Jenkins jobs are no longer available on this retired instance.

## 4.13 CloudFront — requested but not used

The account encountered verification/restriction while creating CloudFront distributions. Rather than claiming success, the project migrated its public delivery path to Cloudflare Pages. No CloudFront distribution is present in the demonstrated audit.

Consequences: no CloudFront URL, no OAC on S3, no AWS viewer certificate integration, and no CloudFront invalidation action.

## 4.14 Origin Access Control (OAC) — requested but not used

OAC is an AWS CloudFront mechanism for signing requests to an S3 REST origin and restricting direct S3 access by bucket policy. OAC is **not** a generic setting that can simply be enabled on an S3 bucket and used by Cloudflare Pages. An OAC design requires a distribution and an appropriate S3 bucket REST origin with CloudFront-specific permission. An S3 static website hosting endpoint is not an OAC-compatible S3 origin.

## 4.15 AWS Certificate Manager (ACM) — requested but not used

ACM manages AWS TLS certificates. For a CloudFront distribution using a custom domain, the relevant ACM certificate is commonly provisioned in `us-east-1`. The audit returned no certificates in the checked `us-east-1` account context. Cloudflare Pages serves HTTPS with Cloudflare-managed TLS; this is **not** ACM integration.

Nuance: CloudFront's default `cloudfront.net` domain can provide HTTPS without a custom ACM certificate belonging to the project. The original UC11 nevertheless explicitly requires ACM HTTPS and was not met.

## 4.16 CloudFront invalidation — requested but not used

With a true S3 + CloudFront architecture, old cached objects can remain visible after S3 changes until expiration/invalidation. A pipeline could submit an invalidation such as `/*` for both distribution IDs, at the appropriate stage. Here, there are no distribution IDs. Wrangler deploys new assets to Cloudflare Pages, which is not an AWS CloudFront invalidation operation.

## 4.17 Route 53 — optional, not used

Route 53 was optional and is not required to use default Cloudflare `pages.dev` URLs. No custom domain setup is claimed.

---

# 5. Implementation details, buildspec and artifact handoff

## 5.1 Build step

The build action produces an artifact consumed by staging. It runs the Vite production build and publishes `dist` through CodePipeline. The full `buildspec-build.yml` source should be consulted for its artifact path and exact commands.

## 5.2 Staging deploy

Based on the edited buildspec and successful subsequent pipeline:

```yaml
version: 0.2
env:
  parameter-store:
    CLOUDFLARE_API_TOKEN: /uc11/cloudflare/api-token
    CLOUDFLARE_ACCOUNT_ID: /uc11/cloudflare/account-id
phases:
  install:
    runtime-versions:
      nodejs: 22
    commands:
      - echo "Installing Cloudflare Wrangler..."
      - npm install --global wrangler
  pre_build:
    commands:
      - echo "Verifying compiled staging artifact..."
      - test -n "$CODEBUILD_SRC_DIR_BuildArtifact"
      - test -f "$CODEBUILD_SRC_DIR_BuildArtifact/index.html"
  build:
    on-failure: ABORT
    commands:
      - echo "Deploying to Cloudflare Staging..."
      - wrangler pages deploy "$CODEBUILD_SRC_DIR_BuildArtifact" --project-name=uc11-crave-staging --branch=main
      - echo "Syncing Department Website to S3 Staging..."
      - aws s3 sync "$CODEBUILD_SRC_DIR_BuildArtifact/" "s3://uc11-crave-staging-542701343980/" --delete --region ap-south-1
```

The source of the compiled artifact is an environment variable populated by CodePipeline for the named input artifact. No `dist/` rebuild is needed in the staging action.

## 5.3 Production deploy

```yaml
version: 0.2
env:
  parameter-store:
    CLOUDFLARE_API_TOKEN: /uc11/cloudflare/api-token
    CLOUDFLARE_ACCOUNT_ID: /uc11/cloudflare/account-id
phases:
  install:
    runtime-versions:
      nodejs: 22
    commands:
      - echo "Installing production dependencies..."
      - npm install --global wrangler
      - cd frontend
      - npm ci
  pre_build:
    commands:
      - echo "Preparing production environment..."
      - export VITE_APP_ENV=PRODUCTION
      - export VITE_APP_VERSION=1.0.0
      - export VITE_COMMIT_SHA=${CODEBUILD_RESOLVED_SOURCE_VERSION:-unknown}
  build:
    on-failure: ABORT
    commands:
      - echo "Building CRAVE production website..."
      - npm run build
      - test -f dist/index.html
      - echo "Deploying approved production release..."
      - wrangler pages deploy dist --project-name=uc11-crave-production --branch=main
      - echo "Syncing Department Website to S3 Production..."
      - aws s3 sync dist/ "s3://uc11-crave-production-542701343980/" --delete --region ap-south-1
```

**Operational caveat:** `--delete` removes S3 objects absent from the new build. This is intentional for clean deploys but means rollback requires a previous build/version or backups. Ensure S3 versioning/backups before depending on it for history.

## 5.4 Manual approval and change governance

A staging release can be inspected before production. The approver should verify site navigation, current content, browser rendering and logs, then approve. The approval action doesn't prove visual correctness by itself; it records an authorized transition.

## 5.5 Observed success evidence

Command:

```powershell
aws codepipeline get-pipeline-state `
  --name uc11-crave-cicd-pipeline `
  --region ap-south-1 `
  --query "stageStates[*].[stageName,latestExecution.status]" `
  --output table
```

Observed final result:

```text
Source            Succeeded
Build             Succeeded
Deploy_Staging    Succeeded
Manual_Approval   Succeeded
Deploy_Production Succeeded
```

A GitHub push of commit `9771d82` was reported before this successful state. Use `list-pipeline-executions` to establish the exact execution-to-commit match when preparing formal evidence.

---

# 6. Technical obstacles, root causes and decisions

## 6.1 CloudFront distribution creation failed (main deviation)

**Observation:** CloudFront account verification/restriction prevented distribution creation.
**Effect:** Blocked the specified CloudFront + OAC origin architecture, AWS delivery HTTPS/ACM integration and invalidation mechanism.
**Decision:** Adopted Cloudflare Pages for public CDN + HTTPS static hosting to meet the usable-site and automated-deployment goals.
**Cost of compromise:** S3 no longer serves as the public website's origin. Original UC11 vendor-specific features remain incomplete.
**Unknown:** Exact AWS error text, ticket identifier and detailed AWS review reason were not provided for this report; avoid asserting an invented root cause.

## 6.2 CodeBuild quota obstacle (resolved)

**Observation:** Regional CodeBuild compute quota initially blocked progress.
**Attempt:** Jenkins EC2 fallback and an attempted custom CodePipeline/Jenkins integration.
**Resolution:** AWS quota increase for `BUILD_GENERAL1_SMALL` was approved; the team returned to managed CodeBuild.
**Current effect:** CodeBuild remains the active deployment engine. Jenkins EC2 and its Terraform-managed supporting IAM/network resources have since been retired; the separate AWS infrastructure is no longer used for deployments.

## 6.3 Cloudflare authentication (resolved)

**Observation:** Earlier Cloudflare API credential errors, including permission/API authorization failures.
**Resolution:** Updated API token with suitable Cloudflare Pages permissions, correct account ID, and SSM parameters.
**Current effect:** Wrangler actions succeeded.

## 6.4 S3 production content outdated during audit (resolved by deployment workflow)

**Observation:** S3 staging contained new department content; production did not.
**Immediate remediation:** Created a Vite production build, backed up existing production S3 content, synchronized `dist/` to production and verified new `index.html`.
**Permanent workflow change:** Updated CodeBuild IAM bucket permissions and staging/production buildspecs to sync S3 automatically after Cloudflare deployment.
**Current evidence:** Successful five-stage pipeline execution. Per-file S3 and Cloudflare parity should still be checked if formal test proof is required.

## 6.5 Terraform IAM updates (resolved)

**Observation:** Build role originally covered pipeline artifacts but not website S3 buckets.
**Change:** Added ListBucket/GetBucketLocation for environment buckets, object Get/Put/Delete actions for object paths.
**Evidence:** Terraform plan proposed in-place IAM update and a Jenkins admin IP change; subsequent apply reported no changes (configuration synchronized with AWS).
**Caution:** An apply with `0 changed` confirms convergence, not when an earlier change occurred. Do not mislabel it as making a new modification.

## 6.6 Git and Windows issues (resolved)

- PowerShell Git `LF will be replaced by CRLF` warnings are line-ending warnings, not deployment failures.
- `git diff --cached --check` returned no issues for the S3 automation commit.
- Earlier Terraform archive/backups were moved outside the working repository; `git status --short` showed no untracked files at that checkpoint.
- Commit `9771d82` was pushed to `main` with successful Git output.

## 6.7 Environment label inconsistency (requires code check)

Earlier public pages reported `Environment: LOCAL`, `Version: dev`, `Commit: -------`. Although build variables are set in CodeBuild, the frontend must explicitly reference `import.meta.env` or equivalent. The condition should be validated and corrected; don't claim production labels are fixed without evidence.

## 6.8 Private S3 security migration (resolved)

**Initial problem:** Terraform originally configured both S3 buckets as publicly readable website endpoints. `block_public_policy` and `restrict_public_buckets` were `false`, and public-read bucket policies allowed anonymous object access.
**Change applied:** Updated `terraform/cicd/s3-websites.tf` to set all four Block Public Access flags to `true` on each bucket, remove both public-read bucket policies, and remove both S3 website configurations. Updated `terraform/cicd/website-outputs.tf` to report the Cloudflare Pages HTTPS URLs instead.
**Terraform evidence:** `Apply complete! Resources: 0 added, 3 changed, 4 destroyed.` The four destroyed **resources** were the two policy resources and two website-configuration resources—not the buckets or their objects. The third in-place update was the Jenkins admin-IP security group.
**AWS verification:** Both `get-public-access-block` results showed four `true` settings; both `get-bucket-policy` commands returned `NoSuchBucketPolicy`, as expected.
**End-to-end verification:** After GitHub commit `af69f8c`, a subsequently reported pipeline-stage status showed Source, Build, Deploy_Staging, Manual_Approval and Deploy_Production all `Succeeded`. To link the exact pipeline execution ID to the commit for a formal audit, query pipeline execution history.
**Current status:** **Implemented and verified in the shared AWS CLI output.** Both S3 buckets are private deployment storage. They are **not** Cloudflare Pages origins and **do not implement CloudFront OAC**. Cloudflare Pages remains the public HTTPS delivery service.

---

# 7. Public S3, private S3, CloudFront and Cloudflare — precise behavior

| Action/scenario | CloudFront + private S3 OAC (target) | Current Cloudflare Pages + independent S3 copies |
|---|---|---|
| Browser requests homepage | CloudFront cached asset or origin fetch from private S3 | Cloudflare Pages serves own published asset |
| S3 `index.html` edited directly | Reflected after TTL expiry or invalidation if object fetch succeeds | **Not automatically reflected** on Cloudflare Pages |
| S3 bucket made private | Works **if** bucket policy permits CloudFront OAC signed requests | Cloudflare Pages remains live; public S3 website endpoint stops working |
| S3 bucket object deleted | Cache miss/expiry may produce errors | Previously deployed Cloudflare Pages site may still work |
| GitHub push | Pipeline can update origin and invalidate | Pipeline explicitly deploys separately to Pages and S3 |
| CDN cache invalidation | Use CloudFront API for distribution | Not CloudFront; Wrangler deploy updates Pages assets |
| Browser TLS | CloudFront default TLS or custom-domain ACM certificate | Cloudflare-managed TLS |
| Security path from CDN to S3 | Signed OAC requests, restricted bucket policy | No CDN-to-S3 request path in current configuration |

**Key conclusion:** Public/private access to S3 does not cause Cloudflare Pages to synchronize from S3. Synchronization is performed only by the explicit deployment process. For native S3-as-origin under Cloudflare CDN, a **different design** would be needed (including a secure method for Cloudflare to fetch protected S3 objects); this is not currently implemented.

---

# 8. Security model, privacy and future hardening plan

## 8.1 Current controls

- Cloudflare API token obtained from SSM at build time.
- AWS IAM roles authorize AWS service calls.
- Manual approval separates staging from production.
- Versioned source allows code audit and change review.
- Static site avoids exposing a backend/database in this scope.

## 8.2 Known exposures

- The historical public S3 website exposure was remediated by removing public-read policies, disabling website hosting, and enabling all four Block Public Access settings.
- Direct S3 website endpoints no longer form a public bypass; Cloudflare Pages is the public HTTPS delivery route.
- Single CodeBuild role can deploy to both environment buckets.
- No reported explicit S3 website-bucket versioning / object-lock rollback design.
- Legacy Jenkins EC2 has been terminated and removed from Terraform-managed active infrastructure; residual unattached storage or other billable assets have not been independently audited.

## 8.3 Completed S3 privacy migration and verification

1. Reviewed existing Terraform public-access blocks, public policies, S3 website configurations, and output references.
2. Preserved Cloudflare Pages deployments and CodeBuild IAM access to both S3 buckets.
3. Enabled `block_public_acls`, `ignore_public_acls`, `block_public_policy`, and `restrict_public_buckets` on both buckets.
4. Removed public bucket policies and static website configurations using Terraform.
5. Ran `terraform validate`, reviewed plan, and applied: 0 added, 3 changed, 4 destroyed (only policies/website configurations destroyed).
6. Confirmed both buckets report all four public-access flags as `true`.
7. Confirmed both buckets return `NoSuchBucketPolicy`.
8. Observed all five CodePipeline stages succeeding after the privacy-change commit; this indicates the deployment steps remained functional.
9. Cloudflare Pages is independent of S3; verify public pages in a browser and, for rigorous acceptance evidence, separately test an unsigned S3 `GetObject` request and record its response.
10. Updated documentation to reflect the completed migration without asserting CloudFront/OAC compliance.

**Important:** The fact that S3 is private does not, by itself, mean OAC is configured. OAC needs CloudFront and appropriate origin policy.

---

# 9. Reproducible setup and operations

## 9.1 Local prerequisites

- Git, Node.js/npm compatible with project `frontend/package.json`, VS Code or equivalent.
- AWS CLI configured to an authorized profile, for this environment `uc11-new`.
- Terraform compatible with provider requirements.
- Authorized Cloudflare Pages account and API token; credentials stay outside Git.
- AWS resources may incur costs; confirm budget and access.

## 9.2 Local build

```powershell
cd D:\UC11-Static-Website-CICD\frontend
npm ci
npm run build
Select-String -Path .\dist\index.html -Pattern "Department of Information Technology"
```

## 9.3 Terraform safety

```powershell
cd D:\UC11-Static-Website-CICD\terraform\cicd
$env:AWS_PROFILE = "uc11-new"
terraform init
terraform fmt -check
terraform validate
terraform plan
```

Apply only after checking the planned actions. With resources already managed remotely, never casually reconfigure the Terraform backend.

## 9.4 Pipeline state

```powershell
$env:AWS_PROFILE = "uc11-new"
aws codepipeline get-pipeline-state `
  --name uc11-crave-cicd-pipeline --region ap-south-1 `
  --query "stageStates[*].[stageName,latestExecution.status]" --output table
```

## 9.5 Per-bucket object verification

```powershell
aws s3api head-object --bucket uc11-crave-staging-542701343980 `
  --key index.html --region ap-south-1 `
  --query "{LastModified:LastModified,Size:ContentLength,ETag:ETag}" --output json

aws s3api head-object --bucket uc11-crave-production-542701343980 `
  --key index.html --region ap-south-1 `
  --query "{LastModified:LastModified,Size:ContentLength,ETag:ETag}" --output json
```

Check actual contents and browser pages; `ETag` can differ due to content/environment/build variations and is not always a plain MD5 checksum.

## 9.6 S3 privacy audit

```powershell
aws s3api get-public-access-block --bucket uc11-crave-staging-542701343980 --region ap-south-1
aws s3api get-public-access-block --bucket uc11-crave-production-542701343980 --region ap-south-1
aws s3api get-bucket-policy-status --bucket uc11-crave-staging-542701343980 --region ap-south-1
aws s3api get-bucket-policy-status --bucket uc11-crave-production-542701343980 --region ap-south-1
```

The effective accessibility depends on more than just the four Block Public Access flags: policies, ACLs, account-level controls and request context matter. In the current configuration, the public-read policies have been removed and bucket-level Block Public Access is enabled. For strict confirmation of anonymous access denial, make an unsigned object request separately.

---

# 10. Testing strategy and acceptance criteria

| Test | Method | Expected result | Evidence status |
|---|---|---|---|
| T01 | `npm ci` then `npm run build` | Build succeeds with `dist/index.html` | Verified locally |
| T02 | Search `dist/index.html` | IT Department content present | Verified locally |
| T03 | Git `push` | `main` revision updated | Verified for commit `9771d82` |
| T04 | CodePipeline Source | `Succeeded` | Verified |
| T05 | CodeBuild Build | `Succeeded` | Verified |
| T06 | Staging deployment | `Succeeded` | Verified |
| T07 | Manual Approval | `Succeeded` | Verified |
| T08 | Production deployment | `Succeeded` | Verified |
| T09 | Public Cloudflare URLs render department site | Browser check | Previously verified; capture final screenshots |
| T10 | Both S3 website copies show department content | Download/grep or browser | Previously verified after manual sync; repeat for latest execution |
| T11 | New commit updates both provider destinations | Controlled content change + pipeline | Expected/configured; end-to-end per-provider comparison recommended |
| T12 | S3 private-access configuration | All four Block Public Access flags true and no bucket policy | **Verified** |
| T12b | Anonymous object GET denied | Unsigned `GetObject` request | **Additional test recommended; not evidenced in shared logs** |
| T13 | CloudFront OAC origin | Distribution/OAC/policy inspection | **Not applicable: not implemented** |
| T14 | ACM TLS for CloudFront custom domain | ACM/certificate check | **Not implemented** |
| T15 | CloudFront invalidation | Pipeline logs + invalidation request | **Not implemented** |
| T16 | Accurate environment footer | Verify rendered labels | Previously inconsistent; requires check |

**Definition of success for the implemented alternative:** A traceable push builds; staging deployments succeed; the approver explicitly approves; production deployments to Cloudflare and S3 finish without error; both Cloudflare URLs show expected content; S3 content is verified; documentation acknowledges deviations.

---

# 11. Risks, limitations and mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| CloudFront unavailable | Original UC11 not fully compliant | Document formally; consider instructor approval or AWS account remediation |
| Historical public S3 website exposure | Previously allowed bypass of Cloudflare/HTTPS | **Resolved:** website hosting and public-read policies removed; Block Public Access enabled |
| Independent Cloudflare/S3 deployments | Partial release inconsistency | Smoke tests, per-provider checks, rollback procedure |
| Production rebuild vs staging artifact | Environment builds can diverge | Promote immutable artifact or hash recorded manifest in future |
| Manual approval delay | Pending pipeline execution until action approved | Define reviewer and release procedure |
| Cloudflare token exposure | Unauthorized site deployments | SSM SecureString, IAM scope, token rotation |
| Broad CodeBuild role | Staging job can access production S3 if role shared | Separate roles and finer IAM scopes |
| Residual charges after Jenkins retirement | Extra AWS assets could remain after instance termination | Check billing, EBS volumes/snapshots, unused network resources and audit reports; Jenkins EC2 itself was terminated |
| No custom domain | Only `pages.dev` site names | Optional DNS/custom domain phase |
| No performance measurement | Global-speed claim unquantified | Capture real Lighthouse/CDN latency data rather than assuming benchmark |

---

# 12. Viva/demo presentation guide

## 12.1 Suggested 7–10 minute professor demo

1. State UC11 problem, required AWS architecture and actual alternative candidly.
2. Show CRAVE Department Website staging and production in browser.
3. Show repository, frontend source and three buildspec files.
4. Explain Terraform resources and IAM least-privilege changes.
5. Show a GitHub commit and corresponding CodePipeline execution.
6. Show Build, Staging, manual approval, Production success states.
7. Show CodeBuild commands and S3 object listings.
8. Explain why S3 is an independent **private** deployment copy, not Cloudflare's origin.
9. Demonstrate private S3 settings and explain CloudFront account restrictions and the missing OAC/ACM/invalidation.
10. Discuss improvements: immutable artifacts, least-privilege separation, health checks and automated verification.

## 12.2 Honest project defense

“The required system was private S3 behind CloudFront with OAC and ACM. Our AWS account was unable to create CloudFront distributions because of a verification restriction. Instead of abandoning CI/CD, we implemented a functioning alternative using Cloudflare Pages for global HTTPS delivery. AWS CodePipeline/CodeBuild, IAM, Terraform, environment separation and manual approval are operational. Both staging and production S3 buckets have now been made private and continue receiving deployment copies. We explicitly acknowledge that S3 is not Cloudflare's origin, and that CloudFront OAC/ACM/invalidation are not implemented.”

## 12.3 Questions reviewers are likely to ask

- What is the real origin used by Cloudflare Pages in this project?
- Why is S3 still present if Cloudflare hosts website files independently?
- Is private S3 actually implemented or only planned?
- Why does CodeBuild have S3 permissions?
- How is production protected by manual approval?
- Why does staging deploy a compiled artifact while production rebuilds?
- What happens if Cloudflare deploy succeeds but S3 sync fails?
- Is Cloudflare Pages HTTPS equivalent to an AWS ACM certificate?
- What is a CloudFront OAC and why can't it simply be turned on in S3?
- How would you redesign the project if CloudFront account access were granted?

This report is the repository-facing technical reference; personal study notes are maintained separately and are not part of the GitHub deliverables.

---

# 13. Future implementation roadmap (not delivered features)

**Priority A — security hardening:** Private S3 Terraform migration is complete; add an explicit unsigned-object access test, S3 versioning/rollback plan and IAM role separation.

**Priority B — production quality:** Fix frontend environment metadata, smoke test all four deployment targets, add explicit verification between staging and approval, record release hashes, and choose an immutable artifact promotion model.

**Priority C — original UC11 compliance if AWS access becomes available:** Build separate private S3 REST origins, CloudFront OAC + bucket-policy restriction, ACM custom-domain certificate in `us-east-1`, CloudFront viewer HTTPS, per-environment distributions and invalidations in the pipeline. Migrate DNS/URLs after verification. This plan remains conditional on account restrictions being lifted.

**Priority D — operations:** Jenkins EC2 retirement is complete; audit any residual AWS charges, configure budget alerts, improve incident response runbooks, and measure CDN performance.

---

# 14. References

- Repository: https://github.com/ramjeechaurasiya/UC11-Static-Website-CICD
- AWS CloudFront OAC: https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-restricting-access-to-s3.html
- AWS CloudFront origin settings: https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/DownloadDistValuesOrigin.html
- AWS S3 Block Public Access: https://docs.aws.amazon.com/AmazonS3/latest/userguide/access-control-block-public-access.html
- AWS CodePipeline: https://docs.aws.amazon.com/codepipeline/
- AWS CodeBuild: https://docs.aws.amazon.com/codebuild/
- AWS ACM: https://docs.aws.amazon.com/acm/
- Cloudflare Pages: https://developers.cloudflare.com/pages/
- Cloudflare Wrangler: https://developers.cloudflare.com/workers/wrangler/
- Terraform AWS Provider: https://registry.terraform.io/providers/hashicorp/aws/latest/docs

---

## Final statement

**UC11 CRAVE is an operational automated CI/CD project delivering an IT Department static website to separate Cloudflare Pages and private Amazon S3 staging/production environments with AWS CodePipeline/CodeBuild and Terraform. S3 public access was restricted and direct website hosting disabled. It is not a complete CloudFront/OAC/ACM implementation.** The missing requirements, their account-related cause, the effect on architecture and a future correction path are explicitly documented.

## Appendix — Jenkins retirement audit trail (13 December 2026)

- **Original reason:** Jenkins on EC2 was a fallback when CodeBuild capacity was unavailable. That quota issue was later resolved.
- **Cleanup plan:** `terraform validate` succeeded; `terraform plan` proposed `0 to add, 0 to change, 8 to destroy`, all Jenkins-specific. No CodePipeline, CodeBuild or S3 bucket change was included in the observed plan.
- **Destroyed resources:** Jenkins EC2 `i-04354b4f91888a0df`, security group, IAM instance profile, Jenkins IAM role, two inline role policies and two policy attachments. Terraform-managed resources only; do not infer that every manually created AWS resource has been audited.
- **AWS confirmation:** `aws ec2 describe-instances` returned `terminated` for the Jenkins EC2 ID.
- **Post-cleanup convergence:** `terraform validate` reported valid and `terraform plan` reported `No changes. Your infrastructure matches the configuration.`
- **Repository cleanup:** Removed `terraform/cicd/jenkins-codepipeline-iam.tf`, `jenkins-ec2.tf`, `jenkins-production-iam.tf`, `jenkins-s3-iam.tf`. Commit `5482056` was successfully pushed to `main`.
- **Data/cost note:** Jenkins job/configuration data may no longer be available because the root EBS disk was configured to delete on termination. EC2 compute cost stops upon termination, while other standalone AWS resources—if any—must be checked separately.
- **Verification boundary:** The previously verified complete pipeline execution for documentation commit `bf3d701` is `fe7a21d3-4611-42b8-aca8-22e43eda83e9` (Succeeded). The latest Jenkins-retirement commit `5482056` has **not** been independently matched to a completed pipeline execution in the provided outputs.