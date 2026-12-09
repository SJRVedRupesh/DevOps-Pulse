
output "aws_account_id" {
  description = "AWS account ID"
  value       = data.aws_caller_identity.current.account_id
}

output "vpc_id" {
  description = "DevOps Pulse VPC ID"
  value       = aws_vpc.devops_vpc.id
}

output "vpc_cidr" {
  description = "VPC CIDR block"
  value       = aws_vpc.devops_vpc.cidr_block
}

output "public_subnet_id" {
  description = "Public subnet ID"
  value       = aws_subnet.public_subnet.id
}

output "internet_gateway_id" {
  description = "Internet Gateway ID"
  value       = aws_internet_gateway.igw.id
}

output "public_route_table_id" {
  description = "Public route table ID"
  value       = aws_route_table.public_rt.id
}

output "security_group_id" {
  description = "DevOps Pulse Security Group ID"
  value       = aws_security_group.devops_pulse_sg.id
}

output "ec2_instance_id" {
  description = "DevOps Pulse EC2 instance ID"
  value       = aws_instance.devops_pulse_server.id
}

output "ec2_private_ip" {
  description = "Private IP of DevOps Pulse server"
  value       = aws_instance.devops_pulse_server.private_ip
}

output "ec2_public_ip" {
  description = "Elastic IP of DevOps Pulse server"
  value       = aws_eip.devops_pulse_eip.public_ip
}

output "ec2_public_dns" {
  description = "Public DNS of DevOps Pulse server"
  value       = aws_instance.devops_pulse_server.public_dns
}

output "ec2_elastic_ip_allocation_id" {
  description = "Elastic IP allocation ID"
  value       = aws_eip.devops_pulse_eip.id
}

output "ec2_ssh_command" {
  description = "SSH command for DevOps Pulse server"
  value       = "ssh -i keys/rupesh-devops-pulse-key ubuntu@${aws_eip.devops_pulse_eip.public_ip}"
}
