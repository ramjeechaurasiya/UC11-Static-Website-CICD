data "aws_iam_policy_document" "jenkins_production_deployment" {
  statement {
    actions   = ["s3:ListBucket", "s3:GetBucketLocation"]
    resources = [aws_s3_bucket.production_website.arn]
  }

  statement {
    actions   = ["s3:PutObject", "s3:GetObject", "s3:DeleteObject"]
    resources = ["${aws_s3_bucket.production_website.arn}/*"]
  }
}

resource "aws_iam_role_policy" "jenkins_production_deployment" {
  name   = "uc11-jenkins-production-deployment"
  role   = aws_iam_role.jenkins_ec2.id
  policy = data.aws_iam_policy_document.jenkins_production_deployment.json
}
