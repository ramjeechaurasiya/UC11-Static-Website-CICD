
data "aws_iam_policy_document" "codebuild_trust" {
  statement {
    effect  = "Allow"
    actions = ["sts:AssumeRole"]

    principals {
      type        = "Service"
      identifiers = ["codebuild.amazonaws.com"]
    }
  }
}

resource "aws_iam_role" "codebuild" {
  name               = "uc11-codebuild-role"
  assume_role_policy = data.aws_iam_policy_document.codebuild_trust.json
}

data "aws_iam_policy_document" "codebuild_permissions" {

  # CloudWatch Logs
  statement {
    sid = "CloudWatchLogs"

    actions = [
      "logs:CreateLogGroup",
      "logs:CreateLogStream",
      "logs:PutLogEvents"
    ]

    resources = [
      "arn:aws:logs:ap-south-1:542701343980:log-group:/aws/codebuild/uc11-*",
      "arn:aws:logs:ap-south-1:542701343980:log-group:/aws/codebuild/uc11-*:log-stream:*"
    ]
  }

  # Pipeline Artifact Bucket
  statement {
    sid = "PipelineArtifactsList"

    actions = [
      "s3:GetBucketLocation",
      "s3:ListBucket"
    ]

    resources = [
      aws_s3_bucket.pipeline_artifacts.arn
    ]
  }

  statement {
    sid = "PipelineArtifactsObjects"

    actions = [
      "s3:GetObject",
      "s3:GetObjectVersion",
      "s3:PutObject"
    ]

    resources = [
      "${aws_s3_bucket.pipeline_artifacts.arn}/*"
    ]
  }

  # Cloudflare Credentials from SSM Parameter Store
  statement {
    sid = "ReadCloudflareParameters"

    actions = [
      "ssm:GetParameters"
    ]

    resources = [
      "arn:aws:ssm:ap-south-1:542701343980:parameter/uc11/cloudflare/api-token",
      "arn:aws:ssm:ap-south-1:542701343980:parameter/uc11/cloudflare/account-id"
    ]
  }

  # Staging and Production S3 Bucket Permissions
  statement {
    sid = "WebsiteBucketsList"

    actions = [
      "s3:ListBucket",
      "s3:GetBucketLocation"
    ]

    resources = [
      "arn:aws:s3:::uc11-crave-staging-542701343980",
      "arn:aws:s3:::uc11-crave-production-542701343980"
    ]
  }

  # Website Upload, Read and Delete Permissions
  statement {
    sid = "WebsiteObjectsDeployment"

    actions = [
      "s3:GetObject",
      "s3:PutObject",
      "s3:DeleteObject"
    ]

    resources = [
      "arn:aws:s3:::uc11-crave-staging-542701343980/*",
      "arn:aws:s3:::uc11-crave-production-542701343980/*"
    ]
  }
}

resource "aws_iam_role_policy" "codebuild" {
  name   = "uc11-codebuild-permissions"
  role   = aws_iam_role.codebuild.id
  policy = data.aws_iam_policy_document.codebuild_permissions.json
}
