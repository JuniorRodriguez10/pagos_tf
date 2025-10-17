output "lambda_payment_arn" {
  value = aws_lambda_function.payment.arn
}

output "sqs_start_payment_url" {
  value = aws_sqs_queue.start_payment_queue.id
}

output "sqs_start_payment_arn" {
  value = aws_sqs_queue.start_payment_queue.arn
}

output "api_invoke_url" {
  value = "https://${aws_api_gateway_rest_api.payment_api.id}.execute-api.${var.region}.amazonaws.com/${aws_api_gateway_deployment.payment_deploy.stage_name}"
}
