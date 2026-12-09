# UC11 - Static Website CI/CD with Multi-Environment

## Project Overview

This project implements an automated CI/CD pipeline for deploying
a static website using AWS services and Terraform.

## Technology Stack

- React + Vite
- Terraform
- Amazon S3
- Amazon CloudFront
- AWS CodePipeline
- AWS CodeBuild
- AWS IAM
- AWS Certificate Manager
- Amazon CloudWatch

## Environments

- Staging
- Production

## Deployment Workflow

GitHub Push → CodePipeline → CodeBuild → Staging
→ Manual Approval → Production

## Project Structure

- `frontend/` - Static website application
- `terraform/` - Infrastructure as Code
- `docs/` - Architecture and documentation
- `scripts/` - Deployment and automation scripts

## Project Status

Phase 1: Initial project setup.