"""
文件管理服务
"""
import os
import uuid
from datetime import datetime
from werkzeug.utils import secure_filename
from PIL import Image


class FileService:
    """文件管理服务"""

    ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'bmp', 'webp'}

    def allowed_file(self, filename):
        """检查文件扩展名是否允许"""
        return '.' in filename and \
               filename.rsplit('.', 1)[1].lower() in self.ALLOWED_EXTENSIONS

    def save_file(self, file, upload_folder=None):
        """
        保存上传的文件
        返回保存的文件名
        """
        if not file:
            raise ValueError('文件不能为空')

        # 生成安全的文件名
        original_filename = secure_filename(file.filename)
        file_ext = original_filename.rsplit('.', 1)[1].lower() if '.' in original_filename else 'jpg'

        # 使用UUID生成唯一文件名
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
        unique_id = str(uuid.uuid4())[:8]
        new_filename = f"{timestamp}_{unique_id}.{file_ext}"

        return new_filename

    def validate_image(self, file_path):
        """
        验证图像文件
        """
        try:
            with Image.open(file_path) as img:
                # 验证是否为有效图像
                img.verify()

            # 重新打开以获取图像信息
            with Image.open(file_path) as img:
                width, height = img.size
                format_type = img.format
                mode = img.mode

            return {
                'valid': True,
                'width': width,
                'height': height,
                'format': format_type,
                'mode': mode
            }

        except Exception as e:
            return {
                'valid': False,
                'error': str(e)
            }

    def resize_image(self, file_path, max_width=1920, max_height=1080):
        """
        调整图像大小
        """
        try:
            with Image.open(file_path) as img:
                width, height = img.size

                # 检查是否需要调整
                if width <= max_width and height <= max_height:
                    return False

                # 计算新尺寸
                ratio = min(max_width / width, max_height / height)
                new_width = int(width * ratio)
                new_height = int(height * ratio)

                # 调整大小
                img_resized = img.resize((new_width, new_height), Image.LANCZOS)
                img_resized.save(file_path)

                return True

        except Exception as e:
            raise Exception(f'图像调整失败: {str(e)}')