output "staging_website_url" {
  value = "http://${aws_s3_bucket_website_configuration.staging.website_endpoint}"
}

output "production_website_url" {
  value = "http://${aws_s3_bucket_website_configuration.production.website_endpoint}"
}

output "staging_bucket_name" {
  value = aws_s3_bucket.staging_website.bucket
}

output "production_bucket_name" {
  value = aws_s3_bucket.production_website.bucket
}
