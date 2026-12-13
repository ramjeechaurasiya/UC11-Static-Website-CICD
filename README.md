# CRAVE — IT Department Website | UC11 Multi-Environment CI/CD

> **Project:** UC11 — Static Website CI/CD with S3, CloudFront and Multi-Environment
> **Implementation:** AWS CodePipeline + CodeBuild + Terraform + Amazon S3 + Cloudflare Pages
> **Status:** Working alternative implementation; **not a 100% implementation of the CloudFront-specific UC11 specification**.
> **Audit snapshot:** 13 December 2026 (IST); updated after private S3 migration and a successful post-migration pipeline execution.
> **Repository:** https://github.com/ramjeechaurasiya/UC11-Static-Website-CICD

## Contents

1. [Overview and problem statement](#1-overview-and-problem-statement)
2. [Live environments](#2-live-environments)
3. [Implemented architecture](#3-implemented-architecture)
4. [Required architecture vs actual implementation](#4-required-architecture-vs-actual-implementation)
5. [Technology stack and responsibilities](#5-technology-stack-and-responsibilities)
6. [CI/CD stages and approval gate](#6-cicd-stages-and-approval-gate)
7. [Project structure](#7-project-structure)
8. [Local development](#8-local-development)
9. [AWS infrastructure and Terraform](#9-aws-infrastructure-and-terraform)
10. [CI/CD configuration](#10-cicd-configuration)
11. [Security and access controls](#11-security-and-access-controls)
12. [Verification and demonstration](#12-verification-and-demonstration)
13. [Known deviations, limitations and decisions](#13-known-deviations-limitations-and-decisions)
14. [Troubleshooting](#14-troubleshooting)
15. [Documentation and references](#15-documentation-and-references)

## 1. Overview and problem statement

CRAVE is a static **Information Technology Department** website showcasing academics, faculty, department updates, laboratories, research and student opportunities. The project retains the CRAVE name and visual branding while using department-focused content.

The department requires a website that is easily accessible worldwide and updated automatically after a Git commit, without exposing unapproved changes directly to production. The system is built around automated static asset generation, a staging-first deployment, a **manual production approval gate**, separate staging/production targets and infrastructure defined with Terraform.

The given UC11 specification explicitly requests **private Amazon S3 origins behind Amazon CloudFront Origin Access Control (OAC), ACM-based HTTPS, and CloudFront cache invalidation**. Those three CloudFront-dependent elements were not delivered: the AWS account encountered a CloudFront distribution creation/account-verification restriction. Instead, the deployed public websites use **Cloudflare Pages**, with S3 buckets receiving independent copies of the built website. This substitution is documented transparently; it should not be described as implementing OAC, ACM or CloudFront invalidation.

## 2. Live environments

| Target | Staging | Production | Usage |
|---|---|---|---|
| **Cloudflare Pages (public HTTPS)** | https://uc11-crave-staging.pages.dev/ | https://uc11-crave-production.pages.dev/ | Public website delivered through Cloudflare |
| **Amazon S3 (private deployment copies)** | `uc11-crave-staging-542701343980` | `uc11-crave-production-542701343980` | Private object storage; not directly browsable as public websites |

**Private S3 migration verified on 13 December 2026:** Terraform applied successfully (`0 added, 3 changed, 4 destroyed`): two public-read bucket policies and two website hosting configurations were removed; all four Block Public Access settings are now `true` on **both** buckets. AWS `get-bucket-policy` returned `NoSuchBucketPolicy` for both. A subsequent CodePipeline state check showed all five stages `Succeeded` after commit `af69f8c`; an execution ID / exact source revision should be captured for strict execution-to-commit traceability. Cloudflare Pages public URLs remain independent of these buckets.

Repository: https://github.com/ramjeechaurasiya/UC11-Static-Website-CICD

AWS Region for CodePipeline/CodeBuild/S3: `ap-south-1` (Mumbai).

## 3. Implemented architecture

```mermaid
flowchart TD
    D[Developer commits to GitHub main] --> CC[AWS CodeConnections / CodePipeline Source]
    CC --> B[AWS CodeBuild: Build_CRAVE]
    B --> A[Compiled Vite dist artifact in pipeline artifact storage]
    A --> ST[AWS CodeBuild: Cloudflare_Staging]
    ST --> CSP[Cloudflare Pages: Staging HTTPS/CDN]
    ST --> S3S[Amazon S3: Private staging copy]
    ST --> G{Manual production approval}
    G -->|Approved| PR[AWS CodeBuild: Cloudflare_Production]
    G -->|Rejected| STOP[No production deployment]
    PR --> CPP[Cloudflare Pages: Production HTTPS/CDN]
    PR --> S3P[Amazon S3: Private production copy]
    T[Terraform / AWS IAM / SSM Parameter Store] -. provisions and authorizes .-> CC
    T -. provisions and authorizes .-> B
    T -. provisions and authorizes .-> ST
    T -. provisions and authorizes .-> PR
    U[Public users] --> CSP
    U --> CPP
```

**Important architectural distinction:** the two branches represent **parallel deployment destinations**, not an origin chain. Cloudflare Pages **does not fetch website data from these S3 buckets** in the present configuration. Direct manual modification of S3 does not automatically update Cloudflare Pages. A GitHub push updates both through the deployment pipeline.

The staging action consumes the compiled `BuildArtifact`; the production CodeBuild action rebuilds the source with production environment variables and deploys its own `dist/` output. Hence, staging and production use the same source commit but are **not presently guaranteed to be byte-identical artifacts**.

## 4. Required architecture vs actual implementation

| UC11 requirement | Status | Evidence / explanation |
|---|---|---|
| Department static website | Implemented | CRAVE IT Department content visible on deployed websites and in built `index.html` |
| Global fast delivery | Alternative implemented | Cloudflare Pages CDN in place of CloudFront; no measured latency benchmark claimed |
| Git-triggered automated CI/CD | Implemented | GitHub → CodeConnections → AWS CodePipeline → CodeBuild |
| Build/minification | Implemented | Vite output (`dist/`, versioned CSS and JS assets) |
| Separate staging and production | Implemented | Separate Cloudflare Pages projects and separate S3 buckets |
| Manual approval before production | Implemented | CodePipeline `Manual_Approval` stage |
| Terraform-defined AWS infrastructure | Implemented for existing AWS stack | `terraform/cicd/`; `terraform plan` / `apply` previously successful |
| Private S3 storage | **Implemented (independent copies)** | Both buckets block public access; public policies and website configurations removed |
| Private S3 behind CloudFront OAC | **Not implemented** | CloudFront distribution/OAC unavailable; private S3 is **not** the Cloudflare origin |
| HTTPS using AWS ACM for CloudFront | **Not implemented** | Cloudflare provides HTTPS; no ACM certificate found in the checked `us-east-1` list |
| CloudFront cache invalidation | **Not implemented** | No distribution or invalidation step exists |
| README / architecture documentation | This document + companion files | Accurate current-state explanation |

### Target AWS architecture (not deployed)

```mermaid
flowchart LR
    U[Browser] --> CF[CloudFront HTTPS distribution]
    CF --> OAC[Origin Access Control: signed origin requests]
    OAC --> S3[Private S3 bucket REST endpoint]
    ACM[ACM certificate, us-east-1 for a custom domain] -. attached to distribution .-> CF
    CI[Pipeline] --> S3
    CI --> INV[CloudFront invalidation]
    INV --> CF
```

OAC requires a **regular S3 REST bucket origin**, not the S3 static website endpoint. This architecture cannot be honestly claimed for the present deployment.

## 5. Technology stack and responsibilities

| Service/tool | Why it is used | What it does here |
|---|---|---|
| HTML, CSS, JavaScript + Vite | Lightweight static website and optimized production assets | Builds `frontend/dist/` |
| Git + GitHub | Version control, audit trail and source trigger | `main` commit starts the pipeline |
| AWS CodeConnections | Managed repository connection | GitHub source integration for CodePipeline |
| AWS CodePipeline | Multi-stage automated workflow and manual approvals | Source → Build → Staging → Approval → Production |
| AWS CodeBuild | Build and deployment jobs | Node 22, npm, Vite, Wrangler, AWS CLI sync |
| Amazon S3 (website buckets) | Separate copy per environment | Stores built static files; currently independent of Cloudflare serving |
| Amazon S3 (artifact bucket) | CodePipeline artifact exchange | Stores pipeline artifacts, distinct from private environment buckets |
| AWS IAM | Least-privilege AWS permissions | CodeBuild roles for artifacts, S3 deployment, SSM parameter access |
| AWS Systems Manager Parameter Store | Avoid storing Cloudflare credentials in Git | Holds Cloudflare API token and account ID |
| Cloudflare Pages | HTTPS, worldwide edge distribution and website hosting | Public staging/production URLs |
| Cloudflare Wrangler CLI | Automated publishing | Deploys assets from CodeBuild to Cloudflare Pages |
| Terraform | Reproducible infrastructure-as-code | Provisions/maintains AWS infrastructure |
| AWS CloudWatch Logs | Build/deployment diagnostics | Logs for CodeBuild executions |
| Jenkins + EC2 (retired fallback) | Temporary experiment during the earlier CodeBuild quota obstacle | **Retired:** EC2 `i-04354b4f91888a0df` verified `terminated`; Jenkins Terraform resources removed; CodeBuild is the active deployment engine |
| CloudFront / OAC / ACM / CloudFront invalidation | Required by original UC11 | **Not implemented**, due to CloudFront account restriction and architecture switch |

## 6. CI/CD stages and approval gate

1. **Source:** GitHub `main` commit detected through the configured CodeConnections source.
2. **Build:** CodeBuild invokes npm/Vite and produces a compiled `dist` artifact. Build output is transferred by CodePipeline.
3. **Deploy_Staging:** CodeBuild uses Wrangler to publish to `uc11-crave-staging.pages.dev`; the updated buildspec additionally synchronizes the compiled artifact to the staging S3 website bucket using `aws s3 sync ... --delete`.
4. **Manual_Approval:** A designated approver checks the staging website, relevant logs and health of the build before approving.
5. **Deploy_Production:** CodeBuild installs dependencies, sets production build variables, rebuilds, publishes to `uc11-crave-production.pages.dev` and synchronizes `dist/` to production S3.

The deployment commands target two providers sequentially. **A successful first deployment followed by a failed second deployment can produce partial provider-to-provider differences.** CodePipeline does not automatically roll back Cloudflare Pages and S3 as an atomic transaction.

A successful execution reported by the project operator on 13 December 2026:

```text
Source              Succeeded
Build               Succeeded
Deploy_Staging      Succeeded
Manual_Approval     Succeeded
Deploy_Production   Succeeded
```

Commit pushed for the S3 integration: `9771d82` — `Automate S3 deployments for staging and production`. The success output verifies the pipeline stage statuses; matching the exact execution to that commit, verifying per-provider object content, and running an end-to-end edit test are recommended evidence checks.

## 7. Project structure

```text
UC11-Static-Website-CICD/
├── frontend/                 # CRAVE website (Vite-based static application)
├── terraform/
│   └── cicd/                 # AWS IaC: IAM, private S3, CodeBuild, CodePipeline
├── docs/                     # Supporting documentation
├── buildspec-build.yml       # Build and artifact publication
├── buildspec-staging.yml     # Cloudflare Pages + S3 staging deployment
├── buildspec-production.yml  # Cloudflare Pages + S3 production deployment
├── CI-CD-VERIFICATION.md     # Existing project evidence notes
└── README.md                 # Repository guide (replace with this updated document)
```

The folder tree is indicative; exact Terraform filenames should be checked in the repository before modifying infrastructure.

## 8. Local development

Requirements: Node.js compatible with the project Vite version, npm, Git. Pipeline currently specifies Node.js 22; use a compatible Node.js 22 runtime locally if supported by the installed Vite version, otherwise follow `frontend/package.json` engine requirements.

```powershell
cd D:\UC11-Static-Website-CICD\frontend
npm ci
npm run dev
```

Production build:

```powershell
$env:VITE_APP_ENV = "PRODUCTION"
$env:VITE_APP_VERSION = "1.0.0"
$env:VITE_COMMIT_SHA = (git rev-parse --short HEAD)
npm run build
Select-String -Path .\dist\index.html -Pattern "Department of Information Technology"
```

Example actual build evidence: Vite 8.4.2, six modules transformed, `dist/index.html` around 11 KB, generated CSS and JS assets. These numbers can change as the frontend evolves.

**Metadata caveat:** earlier live pages showed `Environment: LOCAL`, `Version: dev`, `Commit: -------`. Setting `VITE_*` variables only fixes that if frontend code actually reads them (for example `import.meta.env.VITE_APP_ENV`). Inspect frontend implementation; do not claim these labels are fixed until validated in the browser.

## 9. AWS infrastructure and Terraform

AWS Region: `ap-south-1`; AWS CLI profile used for this project: `uc11-new`.

Relevant resource identifiers:

```text
CodePipeline:         uc11-crave-cicd-pipeline
CodeBuild build:      uc11-build
CodeBuild staging:    uc11-deploy-staging
CodeBuild production: uc11-deploy-production
Private S3 staging:   uc11-crave-staging-542701343980
Private S3 prod:      uc11-crave-production-542701343980
S3 artifacts:         uc11-cicd-artifacts-542701343980-ap-south-1
```

Infrastructure operations (perform only with authorized AWS access):

```powershell
cd D:\UC11-Static-Website-CICD\terraform\cicd
$env:AWS_PROFILE = "uc11-new"
terraform init
terraform fmt -check
terraform validate
terraform plan
```

**Never apply a plan without reviewing all changes.** Jenkins EC2, related IAM attachments/policies, instance profile and security group were retired through Terraform; no Jenkins input variable is required for the active `terraform/cicd` root. Avoid unexpected resource replacements, deletions and broad public access. Do not publish credentials or `.tfstate` files.

### Current S3 privacy state (verified)

On 13 December 2026, Terraform changes were applied and AWS CLI verification showed **both environment buckets** configured with:

```json
{
  "BlockPublicAcls": true,
  "IgnorePublicAcls": true,
  "BlockPublicPolicy": true,
  "RestrictPublicBuckets": true
}
```

- Terraform removed both public-read bucket policies and both S3 website hosting configurations.
- AWS `get-bucket-policy` returned `NoSuchBucketPolicy` for staging and production.
- Bucket resources and website files were preserved; CodeBuild's authenticated IAM access remains available.
- Public browser traffic goes to **Cloudflare Pages**. The old direct HTTP S3 website URLs are retired.
- A pipeline state check after Git commit `af69f8c` reported Source, Build, Deploy_Staging, Manual_Approval and Deploy_Production as `Succeeded`. For rigorous auditing, capture the corresponding execution ID and revision hash.

**Security boundary:** these are private deployment-storage copies, **not private S3 origins behind CloudFront OAC**. CloudFront remains unavailable, and changing S3 content manually does not synchronize Cloudflare Pages.

## 10. CI/CD configuration

Buildspec files use the Cloudflare credentials stored in AWS SSM Parameter Store:

```yaml
env:
  parameter-store:
    CLOUDFLARE_API_TOKEN: /uc11/cloudflare/api-token
    CLOUDFLARE_ACCOUNT_ID: /uc11/cloudflare/account-id
```

The values are secrets: never put the actual token in documentation or Git history. The CodeBuild role reads those SSM parameters and needs permitted S3 actions on the two website buckets. AWS profile names and account IDs are environment-specific.

Relevant deploy commands (conceptual excerpts):

```bash
# Staging CodeBuild consumes its build artifact
wrangler pages deploy "$CODEBUILD_SRC_DIR_BuildArtifact" \
  --project-name=uc11-crave-staging --branch=main
aws s3 sync "$CODEBUILD_SRC_DIR_BuildArtifact/" \
  "s3://uc11-crave-staging-542701343980/" --delete --region ap-south-1

# Production CodeBuild builds dist/ after manual approval
wrangler pages deploy dist --project-name=uc11-crave-production --branch=main
aws s3 sync dist/ "s3://uc11-crave-production-542701343980/" \
  --delete --region ap-south-1
```

Use a real Git commit to trigger the pipeline; direct manual S3 edits are **not** used as the source of truth and will not propagate to Cloudflare Pages.

## 11. Security and access controls

- **Source security:** GitHub connection uses CodeConnections; avoid embedding GitHub personal tokens in buildspecs.
- **Credentials:** Cloudflare token/account ID supplied via SSM parameters, not committed to Git.
- **Permissions:** CodeBuild role has designated S3 website deployment access; CodePipeline artifact access is separate.
- **Approval:** a manual gate prevents production execution before explicit approval.
- **S3 privacy:** both website storage buckets now block all public access; public-read policies and website hosting were removed and verified by AWS CLI.
- **Cloudflare:** HTTPS termination and static site distribution provided by Cloudflare Pages; not ACM.
- **No AWS OAC:** no CloudFront origin authentication is in place.
- **Operational risk:** sequential multi-provider deploys are not atomic; lack of an explicit rollback mechanism.
- **Costs:** S3 storage/requests, CodePipeline/CodeBuild and CloudWatch logs can incur AWS charges. The legacy Jenkins EC2 was verified terminated; confirm there are no separately retained billable resources. Review AWS billing.

## 12. Verification and demonstration

Before claiming a deployment is fully validated, capture:

1. Git commit SHA / message and corresponding pipeline execution source revision.
2. Successful CodePipeline statuses for all five stages.
3. Staging and production CodeBuild logs showing both Wrangler and `aws s3 sync` completion.
4. Cloudflare Pages staging and production screenshots showing department content.
5. S3 object metadata or file comparison for `index.html` and versioned assets.
6. Terraform `validate`, reviewed `plan`, applied resources and outputs.
7. S3 Block Public Access and bucket policy evidence (must be accurately labeled as current state).
8. Failure/limitation evidence for CloudFront restriction, if submitting with professor approval.

Useful PowerShell commands:

```powershell
$env:AWS_PROFILE = "uc11-new"
aws codepipeline get-pipeline-state `
  --name uc11-crave-cicd-pipeline --region ap-south-1 `
  --query "stageStates[*].[stageName,latestExecution.status]" --output table

aws codepipeline list-pipeline-executions `
  --pipeline-name uc11-crave-cicd-pipeline --region ap-south-1 `
  --max-results 3 --output json

aws s3api get-public-access-block `
  --bucket uc11-crave-production-542701343980 --region ap-south-1

aws s3api head-object `
  --bucket uc11-crave-production-542701343980 --key index.html `
  --region ap-south-1 --query "{LastModified:LastModified,ETag:ETag,Size:ContentLength}"
```

To check actual content, download a safe temporary copy and search for `Department of Information Technology`; don't mistake timestamps alone for proof of content parity.

## 13. Known deviations, limitations and decisions

**A. Why no CloudFront?** Distribution creation encountered AWS account verification/restriction; the team chose not to block the deliverable while awaiting account remediation. A Cloudflare Pages alternative was adopted. The precise support case ID and full error text were not retained in this document and should not be invented.

**B. Why no OAC?** OAC is an AWS CloudFront feature, not something provided by Cloudflare Pages. Without a CloudFront distribution, there is no CloudFront-to-S3 OAC path.

**C. Why no ACM?** Cloudflare Pages HTTPS does not use a project-owned AWS ACM viewer certificate. In the checked `us-east-1` ACM listing, no certificates were returned. ACM is not required for the default `*.pages.dev` URLs.

**D. Why no CloudFront invalidation?** There is no CloudFront distribution to invalidate. Wrangler deployment publishes new Cloudflare Pages content; that is **not** `aws cloudfront create-invalidation`.

**E. Why is S3 not the live CDN origin?** Cloudflare Pages stores its own deployed assets; S3 receives a separate copy via `aws s3 sync`. S3 updates don't auto-update Pages; GitHub pipeline execution deploys to both.

**F. What happened when S3 was made private?** The S3 website endpoints were retired; Cloudflare Pages continues to serve its independent content. CodeBuild retains IAM permission to deploy into private S3 buckets.

**G. What is incomplete?** Original UC11 CloudFront/OAC/ACM/invalidation requirements, a **CloudFront-attached private S3 origin**, measured worldwide performance, and proof of artifact parity/atomic rollback.

**H. What can be improved later?** Resolve AWS CloudFront account restriction and migrate to private S3 + CloudFront OAC + ACM + invalidation; or retain the alternative with explicit academic sign-off. Add build artifact immutability, hash comparison, smoke tests, environment metadata display, safer coordinated rollbacks and budget alarms.

## 14. Troubleshooting

| Symptom | Likely cause / recommended check |
|---|---|
| Cloudflare API 9109 or authorization error | Invalid/expired API token, wrong Cloudflare Pages/Edit scope, wrong account ID or SSM access |
| CodeBuild doesn't start due to quota | Regional CodeBuild compute quota; project previously required quota increase |
| `AccessDenied` during S3 sync | Missing role policy for bucket listing/object writes/deletes or conflicting bucket policy |
| Staging succeeded but production not updated | Approval pending, failed production action, or manual approval rejected |
| Production stage `InProgress` | Do not label it completed until it changes to `Succeeded` |
| Cloudflare content updated but S3 outdated | S3 sync missing/failed, wrong environment bucket, older manual files |
| S3 updated but Cloudflare unchanged | No Pages deployment; S3 is **not** the Pages origin |
| Website footer says LOCAL/dev | Frontend might not read injected `VITE_*` variables |
| Website S3 URL fails after hardening | Expected if public S3 website access has been disabled |
| `terraform plan` references Jenkins after retirement | Check that the correct Terraform working directory/state is used and that obsolete Jenkins definitions were removed |
| CloudFront creation blocked | AWS account verification restriction; Cloudflare workaround does not remove this restriction |

## 15. Documentation and references

- [Full technical report](docs/UC11-TECHNICAL-DOCUMENTATION.md)
- [AWS: Restrict access to an S3 origin with CloudFront OAC](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-restricting-access-to-s3.html)
- [AWS: Amazon CloudFront origin settings](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/DownloadDistValuesOrigin.html)
- [AWS CodePipeline documentation](https://docs.aws.amazon.com/codepipeline/)
- [AWS CodeBuild documentation](https://docs.aws.amazon.com/codebuild/)
- [AWS S3 Block Public Access documentation](https://docs.aws.amazon.com/AmazonS3/latest/userguide/access-control-block-public-access.html)
- [Cloudflare Pages documentation](https://developers.cloudflare.com/pages/)
- [Terraform AWS Provider documentation](https://registry.terraform.io/providers/hashicorp/aws/latest/docs)

---

**Project conclusion:** CRAVE demonstrates an automated, approval-gated, multi-environment deployment to Cloudflare Pages and Amazon S3 using AWS CodePipeline, CodeBuild and Terraform. It is a **Cloudflare-based implementation alternative**, not a fully compliant realization of the original private S3–CloudFront OAC–ACM architecture.

## Jenkins retirement evidence (13 December 2026)

The temporary Jenkins/EC2 fallback was removed after AWS CodeBuild became operational. Terraform proposed only Jenkins-related removals (`0 to add, 0 to change, 8 to destroy`). The EC2 instance `i-04354b4f91888a0df` was verified **terminated** through `aws ec2 describe-instances`; a subsequent `terraform validate` succeeded and `terraform plan` reported **No changes**. The four Jenkins-specific Terraform files were deleted from the active repository, committed as `5482056` (`Remove retired Jenkins infrastructure configuration`) and pushed to `main`. Terraform state and working AWS CodePipeline/CodeBuild/private S3 components remained consistent. The old Jenkins configuration is retained only in a local external backup folder, not in the GitHub repository. The root EBS volume was configured with `delete_on_termination = true`; no additional standalone-resource billing audit has been provided. The separate pipeline run for `5482056` must be verified before claiming this exact commit was deployed.
