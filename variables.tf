variable "region" {
  description = "AWS region"
  type        = string
  default     = "us-east-1"
}

variable "project_name" {
  description = "Nombre base del proyecto"
  type        = string
  default     = "payment-service"
}

# Redis (rellenar con outputs del repo redis-cluster)
variable "redis_endpoint" {
  description = "Redis endpoint del parcial anterior"
  type        = string
  default     = "localhost"
}

variable "redis_port" {
  description = "Puerto de conexión de Redis"
  type        = number
  default     = 6379
}

variable "redis_tls" {
  description = "Usa TLS para Redis (true/false)"
  type        = bool
  default     = false
}

variable "inferno_base_url" {
  description = "URL base de Inferno Bank"
  type        = string
  default     = "https://inferno-bank.example"
}

variable "sqs_queue_name" {
  description = "Nombre de la cola SQS"
  type        = string
  default     = "start-payment-queue"
}

# Opcional VPC para Lambda (dejarlos vacíos si no aplican)
variable "enable_vpc" {
  description = "Si true, la lambda se desplegará en VPC (subnet/sg deben proveerse)"
  type        = bool
  default     = false
}
variable "lambda_subnet_ids" {
  description = "Lista de subnet IDs para Lambda (solo si enable_vpc=true)"
  type        = list(string)
  default     = []
}
variable "lambda_security_group_ids" {
  description = "Lista de security group IDs para Lambda (solo si enable_vpc=true)"
  type        = list(string)
  default     = []
}
