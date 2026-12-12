resource "aws_codepipeline" "uc11" {
  name           = "uc11-crave-cicd-pipeline"
  role_arn       = aws_iam_role.codepipeline.arn
  pipeline_type  = "V2"
  execution_mode = "QUEUED"

  artifact_store {
    location = aws_s3_bucket.pipeline_artifacts.bucket
    type     = "S3"
  }

  stage {
    name = "Source"

    action {
      name             = "GitHub_Source"
      category         = "Source"
      owner            = "AWS"
      provider         = "CodeStarSourceConnection"
      version          = "1"
      output_artifacts = ["SourceArtifact"]

      configuration = {
        ConnectionArn    = "arn:aws:codeconnections:ap-south-1:542701343980:connection/44e7a2cb-87cc-417c-9fa7-5c8d9642730a"
        FullRepositoryId = "ramjeechaurasiya/UC11-Static-Website-CICD"
        BranchName       = "main"
        DetectChanges    = "true"
      }
    }
  }

  stage {
    name = "Build"

    action {
      name             = "Build_CRAVE"
      category         = "Build"
      owner            = "AWS"
      provider         = "CodeBuild"
      version          = "1"
      input_artifacts  = ["SourceArtifact"]
      output_artifacts = ["BuildArtifact"]

      configuration = {
        ProjectName = aws_codebuild_project.build.name
      }
    }
  }

  stage {
    name = "Deploy_Staging"

    action {
      name            = "Cloudflare_Staging"
      category        = "Build"
      owner           = "AWS"
      provider        = "CodeBuild"
      version         = "1"
      input_artifacts = ["SourceArtifact", "BuildArtifact"]

      configuration = {
        ProjectName   = aws_codebuild_project.staging.name
        PrimarySource = "SourceArtifact"
      }
    }
  }

  stage {
    name = "Manual_Approval"

    action {
      name     = "Approve_Production"
      category = "Approval"
      owner    = "AWS"
      provider = "Manual"
      version  = "1"

      configuration = {
        CustomData = "Review https://uc11-crave-staging.pages.dev/ before approving the production deployment."
      }
    }
  }

  stage {
    name = "Deploy_Production"

    action {
      name            = "Cloudflare_Production"
      category        = "Build"
      owner           = "AWS"
      provider        = "CodeBuild"
      version         = "1"
      input_artifacts = ["SourceArtifact"]

      configuration = {
        ProjectName = aws_codebuild_project.production.name
      }
    }
  }

  tags = {
    Name = "UC11 CRAVE CI/CD Pipeline"
  }
}
