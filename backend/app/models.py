"""
数据库模型定义
"""
from datetime import datetime
from app import db
import json


class Score(db.Model):
    """曲谱表"""
    __tablename__ = 'scores'

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    artist = db.Column(db.String(200))
    category = db.Column(db.String(50), default='其他')
    score_type = db.Column(db.String(20), nullable=False)  # jianpu(简谱) / staff(五线谱)
    image_path = db.Column(db.String(500))
    metadata_json = db.Column(db.Text)  # 解析后的元数据(JSON格式)
    time_signature = db.Column(db.String(20))  # 拍号 (如 "4/4")
    key_signature = db.Column(db.String(20))  # 调号 (如 "C major")
    tempo = db.Column(db.Integer)  # 速度(BPM)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # 关联音符
    notes = db.relationship('Note', backref='score', lazy='dynamic', cascade='all, delete-orphan')

    def to_dict(self):
        """转换为字典"""
        return {
            'id': self.id,
            'title': self.title,
            'artist': self.artist,
            'category': self.category,
            'score_type': self.score_type,
            'image_path': self.image_path,
            'metadata': json.loads(self.metadata_json) if self.metadata_json else None,
            'time_signature': self.time_signature,
            'key_signature': self.key_signature,
            'tempo': self.tempo,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
            'notes_count': self.notes.count()
        }

    def __repr__(self):
        return f'<Score {self.id}: {self.title}>'


class Note(db.Model):
    """音符表 - 用于结构化存储"""
    __tablename__ = 'notes'

    id = db.Column(db.Integer, primary_key=True)
    score_id = db.Column(db.Integer, db.ForeignKey('scores.id'), nullable=False)
    measure_number = db.Column(db.Integer)  # 小节号
    position = db.Column(db.Float)  # 在小节中的位置
    pitch = db.Column(db.String(20))  # 音高(C4, D4等)
    duration = db.Column(db.Float)  # 时值
    note_type = db.Column(db.String(20))  # 音符类型(whole, half, quarter, eighth等)
    accidental = db.Column(db.String(10))  # 变音记号(sharp, flat, natural)
    octave = db.Column(db.Integer)  # 八度
    lyric = db.Column(db.String(200))  # 歌词(如果有)

    def to_dict(self):
        """转换为字典"""
        return {
            'id': self.id,
            'score_id': self.score_id,
            'measure_number': self.measure_number,
            'position': self.position,
            'pitch': self.pitch,
            'duration': self.duration,
            'note_type': self.note_type,
            'accidental': self.accidental,
            'octave': self.octave,
            'lyric': self.lyric
        }

    def __repr__(self):
        return f'<Note {self.id}: {self.pitch}>'


class Category(db.Model):
    """曲谱分类表"""
    __tablename__ = 'categories'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(50), unique=True, nullable=False)
    description = db.Column(db.String(200))
    icon = db.Column(db.String(50))  # 图标名称
    sort_order = db.Column(db.Integer, default=0)

    def to_dict(self):
        """转换为字典"""
        return {
            'id': self.id,
            'name': self.name,
            'description': self.description,
            'icon': self.icon,
            'sort_order': self.sort_order
        }

    def __repr__(self):
        return f'<Category {self.name}>'