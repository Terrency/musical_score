"""
曲谱分类相关API路由
"""
from flask import Blueprint, jsonify, current_app
from app import db
from app.models import Category, Score
from sqlalchemy import func

categories_bp = Blueprint('categories', __name__)


@categories_bp.route('', methods=['GET'])
def get_categories():
    """
    获取曲谱分类列表
    """
    try:
        # 获取所有分类
        categories = Category.query.order_by(Category.sort_order).all()

        # 如果数据库中没有分类，初始化默认分类
        if not categories:
            default_categories = [
                {'name': '流行', 'description': '流行音乐', 'icon': 'pop', 'sort_order': 1},
                {'name': '古典', 'description': '古典音乐', 'icon': 'classical', 'sort_order': 2},
                {'name': '民谣', 'description': '民谣音乐', 'icon': 'folk', 'sort_order': 3},
                {'name': '摇滚', 'description': '摇滚音乐', 'icon': 'rock', 'sort_order': 4},
                {'name': '爵士', 'description': '爵士音乐', 'icon': 'jazz', 'sort_order': 5},
                {'name': '电子', 'description': '电子音乐', 'icon': 'electronic', 'sort_order': 6},
                {'name': '影视原声', 'description': '电影电视剧原声', 'icon': 'soundtrack', 'sort_order': 7},
                {'name': '其他', 'description': '其他类型', 'icon': 'other', 'sort_order': 99},
            ]

            for cat_data in default_categories:
                category = Category(**cat_data)
                db.session.add(category)

            db.session.commit()
            categories = Category.query.order_by(Category.sort_order).all()

        # 获取每个分类的曲谱数量
        result = []
        for category in categories:
            count = Score.query.filter(Score.category == category.name).count()
            cat_dict = category.to_dict()
            cat_dict['count'] = count
            result.append(cat_dict)

        return jsonify(result), 200

    except Exception as e:
        current_app.logger.error(f'获取分类列表失败: {str(e)}')
        return jsonify({'error': f'获取分类列表失败: {str(e)}'}), 500