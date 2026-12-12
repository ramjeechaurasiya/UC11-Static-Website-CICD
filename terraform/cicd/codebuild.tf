resource "aws_codebuild_project" "build" {
  name          = "uc11-build"
  description   = "Build CRAVE frontend"
  service_role  = aws_iam_role.codebuild.arn
  build_timeout = 10

  artifacts {
    type = "CODEPIPELINE"
  }

  environment {
    compute_type                = "BUILD_GENERAL1_SMALL"
    image                       = "aws/codebuild/standard:7.0"
    type                        = "LINUX_CONTAINER"
    image_pull_credentials_type = "CODEBUILD"
    privileged_mode             = false
  }

  source {
    type      = "CODEPIPELINE"
    buildspec = "buildspec-build.yml"
  }

  logs_config {
    cloudwatch_logs {
      group_name = "/aws/codebuild/uc11-build"
      status     = "ENABLED"
    }
  }

  tags = {
    Environment = "CI"
  }
}

resource "aws_codebuild_project" "staging" {
  name          = "uc11-deploy-staging"
  description   = "Deploy CRAVE to Cloudflare Staging"
  service_role  = aws_iam_role.codebuild.arn
  build_timeout = 10

  artifacts {
    type = "CODEPIPELINE"
  }

  environment {
    compute_type                = "BUILD_GENERAL1_SMALL"
    image                       = "aws/codebuild/standard:7.0"
    type                        = "LINUX_CONTAINER"
    image_pull_credentials_type = "CODEBUILD"
    privileged_mode             = false
  }

  source {
    type      = "CODEPIPELINE"
    buildspec = "buildspec-staging.yml"
  }

  logs_config {
    cloudwatch_logs {
      group_name = "/aws/codebuild/uc11-deploy-staging"
      status     = "ENABLED"
    }
  }

  tags = {
    Environment = "Staging"
  }
}

resource "aws_codebuild_project" "production" {
  name          = "uc11-deploy-production"
  description   = "Deploy approved CRAVE release to Production"
  service_role  = aws_iam_role.codebuild.arn
  build_timeout = 10

  artifacts {
    type = "CODEPIPELINE"
  }

  environment {
    compute_type                = "BUILD_GENERAL1_SMALL"
    image                       = "aws/codebuild/standard:7.0"
    type                        = "LINUX_CONTAINER"
    image_pull_credentials_type = "CODEBUILD"
    privileged_mode             = false
  }

  source {
    type      = "CODEPIPELINE"
    buildspec = "buildspec-production.yml"
  }

  logs_config {
    cloudwatch_logs {
      group_name = "/aws/codebuild/uc11-deploy-production"
      status     = "ENABLED"
    }
  }

  tags = {
    Environment = "Production"
  }
}
