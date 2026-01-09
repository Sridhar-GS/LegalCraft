# LegalCraft EC2 Deployment Guide

This guide explains how to deploy the LegalCraft application to an AWS EC2 instance.

## Prerequisites
1.  **AWS Account**: Access to launch EC2 instances.
2.  **EC2 Instance**:
    *   **OS**: Amazon Linux 2023 or Ubuntu 22.04 LTS.
    *   **Type**: `t3.medium` (minimum) or `t3.large`. If running Ollama heavily, consider `g4dn.xlarge` (GPU) or a separate dedicated inference server.
    *   **Storage**: At least 30GB EBS volume (Docker images + Database).
    *   **Security Group**: Allow Inbound Traffic on ports:
        *   `22` (SSH) - Restricted to your IP.
        *   `80` (HTTP) - Open to world (or restricted).
        *   `443` (HTTPS) - Open to world (if configuring SSL).

## 1. Connect to your Instance
SSH into your instance (Username is `ubuntu` for Ubuntu 22.04):
```powershell
ssh -i "C:\Users\Sridhar\Downloads\legalcraft-key.pem" ubuntu@13.201.22.148
```

## 2. Setup Environment
Copy the setup script or run the commands manually.

**Using the script:**
1.  Copy `deployment/setup_ec2.sh` to the server.
2.  Run:
    ```bash
    chmod +x setup_ec2.sh
    ./setup_ec2.sh
    ```
3.  **Logout and Login** again to apply Docker group changes.

## 3. Clone Repository
Clone your project repository to the server.
```bash
git clone https://github.com/yourusername/LegalCraft.git
cd LegalCraft
```

## 4. Configuration
Create a `.env` file in the root if you have secrets not in the repo (not recommended to commit `.env`).
The `docker-compose.prod.yml` sets default values, but you can override them.

## 5. Deploy
Run the application using the production composition.

```bash
docker-compose -f docker-compose.prod.yml up -d --build
```

## 6. Verification
*   Open your browser and navigate to `http://13.201.22.148`.
*   The **Frontend** should load.
*   Try uploading a document (this tests Nginx -> Backend proxy).

## Troubleshooting
*   **Logs**: `docker-compose -f docker-compose.prod.yml logs -f`
*   **Rebuild**: `docker-compose -f docker-compose.prod.yml build --no-cache`
*   **Ollama**: If Ollama takes too long to start, the backend might fail to connect initially. Container restart policies (`restart: always`) should handle this eventually.
