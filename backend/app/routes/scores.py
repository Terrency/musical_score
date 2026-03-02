"""
曲谱相关API路由
"""
import os
import json
from datetime import datetime
from flask import Blueprint, request, jsonify, send_file, current_app
from werkzeug.utils import secure_filename
from app import db
from app.models import Score, Note
from app.services.file_service import FileService
from app.services.score_parser import ScoreParserService

scores_bp = Blueprint('scores', __name__)


@scores_bp.route('/upload', methods=['POST'])
def upload_score():
    """
    上传曲谱图像
    """
    try:
        # 检查文件
        if 'file' not in request.files:
            return jsonify({'error': '没有上传文件'}), 400

        file = request.files['file']
        if file.filename == '':
            return jsonify({'error': '没有选择文件'}), 400

        # 获取表单数据
        title = request.form.get('title', '').strip()
        artist = request.form.get('artist', '').strip()
        category = request.form.get('category', '其他')
        score_type = request.form.get('score_type', 'staff')  # jianpu or staff

        if not title:
            return jsonify({'error': '标题不能为空'}), 400

        # 验证文件类型
        file_service = FileService()
        if not file_service.allowed_file(file.filename):
            return jsonify({'error': '不支持的文件格式'}), 400

        # 保存文件
        filename = file_service.save_file(file)
        file_path = os.path.join(current_app.config['UPLOAD_FOLDER'], filename)

        # 解析曲谱
        parser = ScoreParserService()
        try:
            metadata = parser.parse_score_image(file_path, score_type)
        except Exception as e:
            current_app.logger.warning(f'曲谱解析失败: {str(e)}')
            metadata = None

        # 创建曲谱记录
        score = Score(
            title=title,
            artist=artist,
            category=category,
            score_type=score_type,
            image_path=filename,
            metadata_json=json.dumps(metadata) if metadata else None,
            time_signature=metadata.get('time_signature') if metadata else None,
            key_signature=metadata.get('key_signature') if metadata else None,
            tempo=metadata.get('tempo') if metadata else None
        )

        db.session.add(score)
        db.session.commit()

        return jsonify({
            'message': '上传成功',
            'score': score.to_dict()
        }), 201

    except Exception as e:
        db.session.rollback()
        current_app.logger.error(f'上传失败: {str(e)}')
        return jsonify({'error': f'上传失败: {str(e)}'}), 500


@scores_bp.route('', methods=['GET'])
def get_scores():
    """
    获取曲谱列表
    """
    try:
        # 获取查询参数
        category = request.args.get('category')
        search = request.args.get('search', '').strip()
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)

        # 构建查询
        query = Score.query

        if category:
            query = query.filter(Score.category == category)

        if search:
            query = query.filter(
                db.or_(
                    Score.title.contains(search),
                    Score.artist.contains(search)
                )
            )

        # 排序和分页
        query = query.order_by(Score.created_at.desc())
        pagination = query.paginate(page=page, per_page=per_page, error_out=False)

        return jsonify({
            'scores': [score.to_dict() for score in pagination.items],
            'total': pagination.total,
            'page': page,
            'per_page': per_page,
            'pages': pagination.pages
        }), 200

    except Exception as e:
        current_app.logger.error(f'获取曲谱列表失败: {str(e)}')
        return jsonify({'error': f'获取曲谱列表失败: {str(e)}'}), 500


@scores_bp.route('/<int:score_id>', methods=['GET'])
def get_score(score_id):
    """
    获取曲谱详情
    """
    try:
        score = Score.query.get(score_id)
        if not score:
            return jsonify({'error': '曲谱不存在'}), 404

        # 获取音符数据
        notes = [note.to_dict() for note in score.notes.order_by(Note.measure_number, Note.position)]

        result = score.to_dict()
        result['notes'] = notes

        return jsonify(result), 200

    except Exception as e:
        current_app.logger.error(f'获取曲谱详情失败: {str(e)}')
        return jsonify({'error': f'获取曲谱详情失败: {str(e)}'}), 500


@scores_bp.route('/<int:score_id>/download', methods=['GET'])
def download_score(score_id):
    """
    下载曲谱元数据
    """
    try:
        score = Score.query.get(score_id)
        if not score:
            return jsonify({'error': '曲谱不存在'}), 404

        format_type = request.args.get('format', 'json')  # json or musicxml

        if format_type == 'json':
            # 返回JSON格式
            result = score.to_dict()
            result['notes'] = [note.to_dict() for note in score.notes]

            return jsonify(result), 200

        elif format_type == 'musicxml':
            # TODO: 实现MusicXML导出
            return jsonify({'error': 'MusicXML导出功能开发中'}), 501

        else:
            return jsonify({'error': '不支持的格式'}), 400

    except Exception as e:
        current_app.logger.error(f'下载曲谱失败: {str(e)}')
        return jsonify({'error': f'下载曲谱失败: {str(e)}'}), 500


@scores_bp.route('/<int:score_id>', methods=['DELETE'])
def delete_score(score_id):
    """
    删除曲谱
    """
    try:
        score = Score.query.get(score_id)
        if not score:
            return jsonify({'error': '曲谱不存在'}), 404

        # 删除文件
        if score.image_path:
            file_path = os.path.join(current_app.config['UPLOAD_FOLDER'], score.image_path)
            if os.path.exists(file_path):
                os.remove(file_path)

        # 删除数据库记录
        db.session.delete(score)
        db.session.commit()

        return jsonify({'message': '删除成功'}), 200

    except Exception as e:
        db.session.rollback()
        current_app.logger.error(f'删除曲谱失败: {str(e)}')
        return jsonify({'error': f'删除曲谱失败: {str(e)}'}), 500