data "aws_iam_policy_document" "jenkins_s3_deployment" {
  statement {
    sid = "ListStagingBucket"

    actions = [
      "s3:ListBucket",
      "s3:GetBucketLocation"
    ]

    resources = [
      aws_s3_bucket.staging_website.arn
    ]
  }

  statement {
    sid = "DeployStagingWebsite"

    actions = [
      "s3:PutObject",
      "s3:GetObject",
      "s3:DeleteObject"
    ]

    resources = [
      "${aws_s3_bucket.staging_website.arn}/*"
    ]
  }
}

resource "aws_iam_role_policy" "jenkins_s3_deployment" {
  name   = "uc11-jenkins-staging-deployment"
  role   = aws_iam_role.jenkins_ec2.id
  policy = data.aws_iam_policy_document.jenkins_s3_deployment.json
}
