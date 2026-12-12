resource "aws_s3_bucket" "staging_website" {
  bucket = "uc11-crave-staging-542701343980"
}

resource "aws_s3_bucket" "production_website" {
  bucket = "uc11-crave-production-542701343980"
}

resource "aws_s3_bucket_website_configuration" "staging" {
  bucket = aws_s3_bucket.staging_website.id

  index_document {
    suffix = "index.html"
  }

  error_document {
    key = "404.html"
  }
}

resource "aws_s3_bucket_website_configuration" "production" {
  bucket = aws_s3_bucket.production_website.id

  index_document {
    suffix = "index.html"
  }

  error_document {
    key = "404.html"
  }
}

resource "aws_s3_bucket_public_access_block" "staging_website" {
  bucket = aws_s3_bucket.staging_website.id

  block_public_acls       = true
  ignore_public_acls      = true
  block_public_policy     = false
  restrict_public_buckets = false
}

resource "aws_s3_bucket_public_access_block" "production_website" {
  bucket = aws_s3_bucket.production_website.id

  block_public_acls       = true
  ignore_public_acls      = true
  block_public_policy     = false
  restrict_public_buckets = false
}

data "aws_iam_policy_document" "staging_website_public_read" {
  statement {
    sid     = "PublicReadWebsiteFiles"
    effect  = "Allow"
    actions = ["s3:GetObject"]

    principals {
      type        = "*"
      identifiers = ["*"]
    }

    resources = [
      "${aws_s3_bucket.staging_website.arn}/*"
    ]
  }
}

data "aws_iam_policy_document" "production_website_public_read" {
  statement {
    sid     = "PublicReadWebsiteFiles"
    effect  = "Allow"
    actions = ["s3:GetObject"]

    principals {
      type        = "*"
      identifiers = ["*"]
    }

    resources = [
      "${aws_s3_bucket.production_website.arn}/*"
    ]
  }
}

resource "aws_s3_bucket_policy" "staging_website" {
  bucket = aws_s3_bucket.staging_website.id
  policy = data.aws_iam_policy_document.staging_website_public_read.json

  depends_on = [
    aws_s3_bucket_public_access_block.staging_website
  ]
}

resource "aws_s3_bucket_policy" "production_website" {
  bucket = aws_s3_bucket.production_website.id
  policy = data.aws_iam_policy_document.production_website_public_read.json

  depends_on = [
    aws_s3_bucket_public_access_block.production_website
  ]
}
