
# ============================================
# UC11 - CRAVE Private S3 Buckets
# ============================================
# Cloudflare Pages serves the public website.
# AWS CodeBuild deploys website files to S3.
# Both S3 buckets block public access.
# ============================================

# STAGING BUCKET
resource "aws_s3_bucket" "staging_website" {
  bucket = "uc11-crave-staging-542701343980"
}

# PRODUCTION BUCKET
resource "aws_s3_bucket" "production_website" {
  bucket = "uc11-crave-production-542701343980"
}

# STAGING - BLOCK ALL PUBLIC ACCESS
resource "aws_s3_bucket_public_access_block" "staging_website" {
  bucket = aws_s3_bucket.staging_website.id

  block_public_acls       = true
  ignore_public_acls      = true
  block_public_policy     = true
  restrict_public_buckets = true
}

# PRODUCTION - BLOCK ALL PUBLIC ACCESS
resource "aws_s3_bucket_public_access_block" "production_website" {
  bucket = aws_s3_bucket.production_website.id

  block_public_acls       = true
  ignore_public_acls      = true
  block_public_policy     = true
  restrict_public_buckets = true
}
