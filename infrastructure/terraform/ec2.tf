
# Find the latest official Ubuntu Server 24.04 LTS AMI
data "aws_ami" "ubuntu" {
  most_recent = true
  owners      = ["099720109477"]

  filter {
    name   = "name"
    values = ["ubuntu/images/hvm-ssd-gp3/ubuntu-noble-24.04-amd64-server-*"]
  }

  filter {
    name   = "architecture"
    values = ["x86_64"]
  }

  filter {
    name   = "virtualization-type"
    values = ["hvm"]
  }

  filter {
    name   = "root-device-type"
    values = ["ebs"]
  }
}

# Register SSH public key with AWS
resource "aws_key_pair" "devops_pulse_key" {
  key_name   = "${var.resource_prefix}-key"
  public_key = file("${path.module}/keys/rupesh-devops-pulse-key.pub")

  tags = {
    Name = "${var.resource_prefix}-key"
  }
}

# Existing DevOps Pulse EC2 server
resource "aws_instance" "devops_pulse_server" {
  ami           = data.aws_ami.ubuntu.id
  instance_type = "t3.micro"

  key_name = aws_key_pair.devops_pulse_key.key_name

  subnet_id = aws_subnet.public_subnet.id

  vpc_security_group_ids = [
    aws_security_group.devops_pulse_sg.id
  ]

  associate_public_ip_address = true

  root_block_device {
    volume_size           = 20
    volume_type           = "gp3"
    encrypted             = true
    delete_on_termination = true

    tags = {
      Name = "${var.resource_prefix}-root-volume"
    }
  }

  metadata_options {
    http_endpoint = "enabled"
    http_tokens   = "required"
  }

  monitoring = false

  tags = {
    Name = "${var.resource_prefix}-server"
    Role = "Application-Server"
  }

  lifecycle {
    prevent_destroy = true
  }
}

# Allocate a globally routable Elastic IP
resource "aws_eip" "devops_pulse_eip" {
  domain = "vpc"

  tags = {
    Name = "${var.resource_prefix}-eip"
  }
}

# Associate Elastic IP with the existing EC2 instance
resource "aws_eip_association" "devops_pulse_eip_association" {
  allocation_id = aws_eip.devops_pulse_eip.id
  instance_id   = aws_instance.devops_pulse_server.id
}
