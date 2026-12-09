
# Security Group for Rupesh DevOps_Pulse EC2 server

resource "aws_security_group" "devops_pulse_sg" {
  name        = "${var.resource_prefix}-sg"
  description = "Firewall for Rupesh DevOps Pulse EC2 server"
  vpc_id      = aws_vpc.devops_vpc.id

  tags = {
    Name = "${var.resource_prefix}-sg"
  }
}

# Inbound SSH - restricted to your public IP

resource "aws_vpc_security_group_ingress_rule" "ssh" {
  security_group_id = aws_security_group.devops_pulse_sg.id

  description = "SSH access from administrator IP"
  ip_protocol = "tcp"
  from_port   = 22
  to_port     = 22
  cidr_ipv4   = var.allowed_admin_cidr
}

# Frontend access - temporary testing

resource "aws_vpc_security_group_ingress_rule" "frontend" {
  security_group_id = aws_security_group.devops_pulse_sg.id

  description = "Next.js frontend testing"
  ip_protocol = "tcp"
  from_port   = 3000
  to_port     = 3000
  cidr_ipv4   = var.allowed_admin_cidr
}

# Backend access - temporary testing

resource "aws_vpc_security_group_ingress_rule" "backend" {
  security_group_id = aws_security_group.devops_pulse_sg.id

  description = "Express backend testing"
  ip_protocol = "tcp"
  from_port   = 5000
  to_port     = 5000
  cidr_ipv4   = var.allowed_admin_cidr
}

# Allow outbound traffic

resource "aws_vpc_security_group_egress_rule" "all_outbound" {
  security_group_id = aws_security_group.devops_pulse_sg.id

  description = "Allow outbound IPv4 traffic"
  ip_protocol = "-1"
  cidr_ipv4   = "0.0.0.0/0"
}
