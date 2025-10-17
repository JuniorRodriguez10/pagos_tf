resource "aws_lambda_function" "payment" {
  function_name = "${var.project_name}-payment"
  handler       = "payment_handler.handler"    # handler acorde al zip (archivo en root del zip)
  runtime       = "nodejs20.x"
  role          = aws_iam_role.lambda_role.arn
  filename      = "${path.module}/../payment_service.zip"

  environment {
    variables = {
      REDIS_ENDPOINT  = var.redis_endpoint
      REDIS_PORT      = tostring(var.redis_port)
      REDIS_TLS       = tostring(var.redis_tls)
      SQS_QUEUE_URL   = aws_sqs_queue.start_payment_queue.id
      INFERNO_BASE_URL = var.inferno_base_url
    }
  }

  depends_on = [null_resource.build_lambda_zip]

  dynamic "vpc_config" {
    for_each = var.enable_vpc ? [1] : []
    content {
      subnet_ids         = var.lambda_subnet_ids
      security_group_ids = var.lambda_security_group_ids
    }
  }
}

resource "aws_lambda_permission" "apigw_invoke" {
  statement_id  = "AllowAPIGatewayInvoke"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.payment.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_api_gateway_rest_api.payment_api.execution_arn}/*/*"
}
