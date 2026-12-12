resource "aws_iam_role_policy_attachment" "jenkins_codepipeline_access" {
  role       = aws_iam_role.jenkins_ec2.name
  policy_arn = "arn:aws:iam::aws:policy/AWSCodePipelineCustomActionAccess"
}
