
terraform {
  required_version = ">= 1.16.0"

  backend "s3" {
    bucket       = "uc11-tfstate-542701343980-ap-south-1"
    key          = "production/terraform.tfstate"
    region       = "ap-south-1"
    encrypt      = true
    use_lockfile = true
  }
}
