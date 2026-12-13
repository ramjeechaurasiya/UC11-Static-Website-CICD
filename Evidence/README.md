# CRAVE UC11 — CI/CD Deployment Evidence

This directory contains screenshots captured from the implemented CRAVE IT Department website CI/CD project.

## Evidence Index

| File | Description |
|---|---|
| 01-GitHub.png | GitHub repository, source code and latest commit |
| 02-CodePipeline.png | Complete five-stage AWS CodePipeline |
| 03-Pipeline-Execution.png | Successful pipeline execution history |
| 04-CodeBuild.png | Successful AWS CodeBuild execution |
| 05-Staging-Website.png | Live CRAVE staging homepage |
| 05b-Staging-Footer.png | Staging environment, version and commit |
| 06-Production-Website.png | Live CRAVE production homepage |
| 06b-Production-Footer.png | Production environment, version and commit |
| 07-S3-Staging.png | Private staging S3 bucket permissions |
| 08-S3-Production.png | Private production S3 bucket permissions |
| 09-Terraform.png | Successful Terraform validation and no-change plan |
| 10-Manual-Approval.png | Approved production release gate |

## Live Websites

- Staging: https://uc11-crave-staging.pages.dev/
- Production: https://uc11-crave-production.pages.dev/

## Verified Deployment

- Git commit: `1a08366`
- Pipeline: `uc11-crave-cicd-pipeline`
- Execution: `67926d1c-6aad-452f-8c10-f6003d1a5b4a`
- Result: Succeeded
- Region: ap-south-1

## Architecture Note

Cloudflare Pages provides the public HTTPS websites.
The staging and production Amazon S3 buckets contain separate private deployment copies.

AWS CloudFront, Origin Access Control, ACM integration and CloudFront cache invalidation were not implemented because of an AWS account restriction.
