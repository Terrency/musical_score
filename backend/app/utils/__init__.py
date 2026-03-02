"""
工具函数
"""


def format_response(data=None, message='Success', status='success'):
    """
    格式化API响应
    """
    response = {
        'status': status,
        'message': message
    }
    if data is not None:
        response['data'] = data
    return response


def validate_required_fields(data, required_fields):
    """
    验证必填字段
    """
    missing_fields = []
    for field in required_fields:
        if field not in data or not data[field]:
            missing_fields.append(field)

    return len(missing_fields) == 0, missing_fields