data "aws_iam_policy_document" "codepipeline_trust" {
  statement {
    effect  = "Allow"
    actions = ["sts:AssumeRole"]

    principals {
      type        = "Service"
      identifiers = ["codepipeline.amazonaws.com"]
    }
  }
}

resource "aws_iam_role" "codepipeline" {
  name               = "uc11-codepipeline-role"
  assume_role_policy = data.aws_iam_policy_document.codepipeline_trust.json
}

data "aws_iam_policy_document" "codepipeline_permissions" {
  statement {
    sid = "ArtifactBucketAccess"

    actions = [
      "s3:GetBucketLocation",
      "s3:ListBucket"
    ]

    resources = [
      aws_s3_bucket.pipeline_artifacts.arn
    ]
  }

  statement {
    sid = "ArtifactObjectAccess"

    actions = [
      "s3:GetObject",
      "s3:GetObjectVersion",
      "s3:PutObject"
    ]

    resources = [
      "${aws_s3_bucket.pipeline_artifacts.arn}/*"
    ]
  }

  statement {
    sid = "UseGitHubConnection"

    actions = [
      "codeconnections:UseConnection"
    ]

    resources = [
      "arn:aws:codeconnections:ap-south-1:542701343980:connection/44e7a2cb-87cc-417c-9fa7-5c8d9642730a"
    ]
  }

  statement {
    sid = "StartCodeBuildProjects"

    actions = [
      "codebuild:StartBuild",
      "codebuild:BatchGetBuilds"
    ]

    resources = [
      aws_codebuild_project.build.arn,
      aws_codebuild_project.staging.arn,
      aws_codebuild_project.production.arn
    ]
  }
}

resource "aws_iam_role_policy" "codepipeline" {
  name   = "uc11-codepipeline-permissions"
  role   = aws_iam_role.codepipeline.id
  policy = data.aws_iam_policy_document.codepipeline_permissions.json
}
