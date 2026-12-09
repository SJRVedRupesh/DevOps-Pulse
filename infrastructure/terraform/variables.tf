
variable "aws_region" {
  description = "AWS deployment region"
  type        = string
  default     = "us-east-1"
}

variable "environment" {
  description = "Deployment environment"
  type        = string
  default     = "development"
}

variable "owner_name" {
  description = "Project owner"
  type        = string
  default     = "Rupesh"
}

variable "project_name" {
  description = "Project name"
  type        = string
  default     = "DevOps-Pulse"
}

variable "resource_prefix" {
  description = "Prefix for AWS resource names"
  type        = string
  default     = "rupesh-devops-pulse"
}

variable "vpc_cidr" {
  description = "CIDR block for the VPC"
  type        = string
  default     = "10.0.0.0/16"
}

variable "public_subnet_cidr" {
  description = "CIDR block for the public subnet"
  type        = string
  default     = "10.0.1.0/24"
}

variable "availability_zone" {
  description = "Availability zone for public subnet"
  type        = string
  default     = "us-east-1a"
}

variable "allowed_admin_cidr" {
  description = "Administrator public IP in CIDR notation"
  type        = string

  validation {
    condition     = can(cidrnetmask(var.allowed_admin_cidr))
    error_message = "Provide a valid CIDR, such as 152.59.118.208/32."
  }
}
