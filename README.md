# DevOps Pulse 🚀

**A Full-Stack DevOps Monitoring and Deployment Platform**

DevOps Pulse is a full-stack web application designed to provide a centralized platform for managing DevOps-related activities and integrations. The project demonstrates how modern application development can be combined with cloud infrastructure provisioning, containerization, and configuration management.

The application is deployed on **AWS EC2** using **Terraform, Ansible, Docker, and Docker Compose**.

---

## 📌 Project Overview

DevOps Pulse consists of a frontend and backend application deployed on an AWS EC2 Ubuntu server.

The infrastructure and deployment process are automated using Infrastructure as Code and configuration management tools.

### Key Objectives

- Develop a full-stack web application.
- Provision AWS infrastructure using Terraform.
- Configure EC2 instances using Ansible.
- Containerize frontend and backend applications using Docker.
- Manage multiple containers using Docker Compose.
- Deploy and access the application through an AWS EC2 instance.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| Next.js | Frontend framework |
| React | User interface |
| TypeScript | Type-safe development |
| Node.js | Backend runtime |
| Express.js | Backend API |
| AWS EC2 | Cloud hosting |
| AWS VPC | Network isolation |
| Terraform | Infrastructure provisioning |
| Ansible | Configuration management and deployment automation |
| Docker | Application containerization |
| Docker Compose | Multi-container management |
| Git & GitHub | Version control and source code management |

---

## 🏗️ Project Architecture

```text
                  Developer
                      |
                      |
                Git & GitHub
                      |
                      |
               Terraform (IaC)
                      |
                      |
                AWS Infrastructure
                      |
              +-------+-------+
              |               |
             VPC          Security Group
              |
          Public Subnet
              |
          Internet Gateway
              |
            AWS EC2
          Ubuntu Server
              |
        Ansible Automation
              |
        Docker Installation
              |
         Docker Compose
              |
        +-----+------+
        |            |
     Frontend      Backend
     Next.js       Express.js
     Port 3000     Port 5000
```

### Deployment Workflow

1. Terraform provisions the AWS infrastructure.
2. Ansible connects to the EC2 instance through SSH.
3. Ansible installs and configures Docker.
4. Ansible transfers the application source code to EC2.
5. Docker builds the frontend and backend images.
6. Docker Compose starts both application containers.
7. The application is accessed through the EC2 public IP.

---

## 📂 Project Structure

```text
DevOpsPulse/
│
├── backend/
│
├── frontend/
│
├── docker/
│
├── infrastructure/
│   ├── ansible/
│   │   ├── inventory/
│   │   ├── playbooks/
│   │   │   ├── ping.yml
│   │   │   ├── install_docker.yml
│   │   │   └── deploy_application.yml
│   │   ├── roles/
│   │   └── ansible.cfg
│   │
│   ├── docker/
│   │   ├── backend.dockerfile
│   │   └── frontend.dockerfile
│   │
│   └── terraform/
│       ├── providers.tf
│       ├── variables.tf
│       ├── networking.tf
│       ├── security.tf
│       ├── ec2.tf
│       └── outputs.tf
│
├── docs/
├── scripts/
├── workers/
│
├── .dockerignore
├── .env.example
├── .gitignore
├── docker-compose.yml
├── package.json
├── package-lock.json
└── README.md
```

---

## ☁️ AWS Infrastructure

The application is hosted on an AWS EC2 Ubuntu instance.

Infrastructure components:

- **VPC:** Provides an isolated AWS network.
- **Public Subnet:** Hosts the EC2 instance.
- **Internet Gateway:** Enables internet connectivity.
- **Route Table:** Routes internet-bound traffic through the Internet Gateway.
- **Security Group:** Controls inbound and outbound network traffic.
- **EC2:** Hosts the application containers.
- **Elastic IP:** Provides a persistent public IPv4 address.

Terraform is used to define and provision these resources.

---

## 🐳 Docker Implementation

Docker is used to package the frontend and backend applications into separate containers.

### Backend Container

- Built using the backend Dockerfile.
- Runs the Express.js application.
- Exposes port `5000`.

### Frontend Container

- Built using the frontend Dockerfile.
- Runs the Next.js application.
- Exposes port `3000`.

### Docker Compose

Docker Compose manages both services and their shared network.

Start the application locally:

```bash
docker compose up -d --build
```

Check running containers:

```bash
docker compose ps
```

View logs:

```bash
docker compose logs -f
```

Stop containers:

```bash
docker compose down
```

---

## ⚙️ Ansible Automation

Ansible is used to automate the configuration and deployment of the AWS EC2 instance.

### Ansible Control Node

Ubuntu running through Windows Subsystem for Linux (WSL).

### Managed Node

AWS EC2 Ubuntu instance.

### Ansible Tasks

1. Establish SSH connectivity with EC2.
2. Verify remote host availability.
3. Install Docker and Docker Compose.
4. Create the application directory.
5. Transfer application files to EC2.
6. Verify the Docker Compose configuration.
7. Build and start application containers.
8. Verify container status.

### Run Ansible Playbooks

Run these commands from the Ansible directory:

```bash
cd infrastructure/ansible
```

Test connectivity:

```bash
ansible-playbook -i inventory/hosts.ini playbooks/ping.yml --private-key ~/.ssh/devops-pulse-key
```

Install Docker:

```bash
ansible