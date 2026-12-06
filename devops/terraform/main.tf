terraform {
  required_providers {
    docker = {
      source  = "kreuzwerker/docker"
      version = "~> 3.0"
    }
  }
}

provider "docker" {}

# 1. Shared Docker network so all LinkOps containers communicate by name
resource "docker_network" "linkops_net" {
  name = "linkops-net"
}

# 2. Persistent volume for MongoDB data
resource "docker_volume" "mongo_data" {
  name = "linkops-mongo-data"
}

# 3. MongoDB image & container
resource "docker_image" "mongo" {
  name         = "mongo:7"
  keep_locally = true
}

resource "docker_container" "mongo" {
  name    = "linkops-mongo"
  image   = docker_image.mongo.image_id
  restart = "unless-stopped"

  networks_advanced {
    name = docker_network.linkops_net.name
  }

  volumes {
    volume_name    = docker_volume.mongo_data.name
    container_path = "/data/db"
  }
}

# 4. Ubuntu container (target server for Ansible to deploy LinkOps)
resource "docker_image" "ubuntu" {
  name         = "ubuntu:24.04"
  keep_locally = true
}

resource "docker_container" "ubuntu" {
  name    = "linkops-ubuntu"
  image   = docker_image.ubuntu.image_id
  command = ["sleep", "infinity"]
  restart = "unless-stopped"

  networks_advanced {
    name = docker_network.linkops_net.name
  }

  ports {
    internal = 5001
    external = 5001
  }

  ports {
    internal = 5173
    external = 5173
  }
}

# 5. Nagios monitoring container (runs via Rosetta/amd64 on Apple Silicon)
resource "docker_image" "nagios" {
  name         = "jasonrivers/nagios:latest"
  platform     = "linux/amd64"
  keep_locally = true
}

resource "docker_container" "nagios" {
  name    = "linkops-nagios"
  image   = docker_image.nagios.image_id
  restart = "unless-stopped"

  networks_advanced {
    name = docker_network.linkops_net.name
  }

  ports {
    internal = 80
    external = 8080
  }
}
