terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

provider "aws" {
  region = "ap-south-1"

  allowed_account_ids = ["542701343980"]

  default_tags {
    tags = {
      Project   = "UC11"
      ManagedBy = "Terraform"
    }
  }
}
