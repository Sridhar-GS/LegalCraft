#!/bin/bash

# Update system
sudo yum update -y || sudo apt-get update -y

# Install Git
sudo yum install git -y || sudo apt-get install git -y

# Install Docker
sudo amazon-linux-extras install docker -y || sudo apt-get install docker.io -y
sudo service docker start
sudo usermod -a -G docker ec2-user || sudo usermod -a -G docker ubuntu

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

echo "Setup Complete. Please logout and login again to apply group changes."
echo "To deploy:"
echo "1. git clone https://github.com/Sridhar-GS/LegalCraft.git"
echo "2. cd LegalCraft"
echo "3. sudo docker-compose -f docker-compose.prod.yml up -d --build"
