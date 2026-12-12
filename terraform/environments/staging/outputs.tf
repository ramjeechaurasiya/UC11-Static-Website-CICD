output "staging_website_url" {
  description = "Cloudflare Pages staging website URL"
  value       = "https://uc11-crave-staging.pages.dev"
}

output "deployment_platform" {
  description = "Static website deployment platform"
  value       = "Cloudflare Pages"
}

output "environment" {
  description = "Deployment environment"
  value       = "staging"
}
