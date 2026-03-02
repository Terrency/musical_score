"""
Flask应用初始化
"""
import os
from flask import Flask
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy

# 初始化数据库
db = SQLAlchemy()

def create_app(config_name='default'):
    """
    应用工厂函数
    """
    app = Flask(__name__)

    # 配置
    app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'dev-secret-key-change-in-production')
    app.config['SQLALCHEMY_DATABASE_URI'] = os.environ.get('DATABASE_URL', 'sqlite:///musical_score.db')
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    app.config['UPLOAD_FOLDER'] = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'uploads')
    app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max file size

    # 确保上传目录存在
    os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

    # 启用CORS
    CORS(app)

    # 初始化数据库
    db.init_app(app)

    # 注册蓝图
    from app.routes.scores import scores_bp
    from app.routes.categories import categories_bp

    app.register_blueprint(scores_bp, url_prefix='/api/scores')
    app.register_blueprint(categories_bp, url_prefix='/api/categories')

    # 创建数据库表
    with app.app_context():
        db.create_all()

    # 健康检查路由
    @app.route('/api/health')
    def health_check():
        return {'status': 'ok', 'message': 'Service is running'}

    return app