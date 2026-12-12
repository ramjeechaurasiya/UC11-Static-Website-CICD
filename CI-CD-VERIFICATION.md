# UC11 CRAVE CI/CD Verification

Purpose: Verify automatic GitHub-to-AWS CodePipeline triggering.

Pipeline: uc11-crave-cicd-pipeline

Deployment stages:
- AWS CodeBuild
- Cloudflare Staging
- Manual Approval
- Cloudflare Production
