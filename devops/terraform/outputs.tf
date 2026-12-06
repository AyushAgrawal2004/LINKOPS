output "network_name" {
  description = "Shared Docker network for LinkOps"
  value       = docker_network.linkops_net.name
}

output "mongo_container" {
  description = "MongoDB container name"
  value       = docker_container.mongo.name
}

output "ubuntu_container" {
  description = "Ubuntu app container name (Ansible target)"
  value       = docker_container.ubuntu.name
}

output "nagios_container" {
  description = "Nagios monitoring container name"
  value       = docker_container.nagios.name
}

output "app_endpoints" {
  description = "Local URLs once Ansible & Nagios are configured"
  value = {
    frontend = "http://localhost:5173"
    api      = "http://localhost:5001/api/health"
    nagios   = "http://localhost:8080"
  }
}
