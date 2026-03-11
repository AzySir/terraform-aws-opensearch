resource "aws_cloudwatch_log_group" "this" {
  name = "${var.domain_name}-log-group"
}

resource "aws_cloudwatch_log_stream" "this" {
    name = "${var.domain_name}-${formatdate("DD-MM-YYYY", timestamp())}"
    log_group_name = aws_cloudwatch_log_group.this.id
}

data "aws_iam_policy_document" "cw_os" {
  statement {
    effect = "Allow"

    principals {
      type        = "Service"
      identifiers = ["es.amazonaws.com"]
    }

    actions = [
      "logs:PutLogEvents",
      "logs:PutLogEventsBatch",
      "logs:CreateLogStream",
    ]

    resources = ["arn:aws:logs:*"]
  }

  statement {
    principals {
        type = "AWS"
        identifiers = [data.aws_caller_identity.current.arn]
    }

    actions = ["*"]
  }
}

# resource "aws_cloudwatch_log_resource_policy" "cw_os" {
#   policy_name     = "opensearch-to-cw"
#   policy_document = data.aws_iam_policy_document.cw_os.json
# }

data "aws_caller_identity" "current" {}

output "current_iam_role_arn" {
    value = data.aws_caller_identity.current.arn
}

