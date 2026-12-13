
# ============================================
# UC11 - CRAVE Deployment Outputs
# ============================================

# Cloudflare Pages - Staging Website
output "staging_website_url" {
  description = "Public HTTPS URL for the staging environment"
  value       = "https://uc11-crave-staging.pages.dev/"
}

# Cloudflare Pages - Production Website
output "production_website_url" {
  description = "Public HTTPS URL for the production environment"
  value       = "https://uc11-crave-production.pages.dev/"
}

# Private S3 - Staging Bucket
output "staging_bucket_name" {
  description = "Private S3 bucket for staging deployment artifacts"
  value       = aws_s3_bucket.staging_website.id
}

# Private S3 - Production Bucket
output "production_bucket_name" {
  description = "Private S3 bucket for production deployment artifacts"
  value       = aws_s3_bucket.production_website.id
}
