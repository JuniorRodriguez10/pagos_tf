resource "aws_sqs_queue" "start_payment_queue" {
  name                      = var.sqs_queue_name
  visibility_timeout_seconds = 60
  message_retention_seconds  = 86400

  tags = {
    Project = var.project_name
    Env     = "dev"
  }
}
