import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Descriptions, Button, Tag, Spin, message, Modal, Popconfirm } from 'antd';
import { DownloadOutlined, DeleteOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { scoreAPI } from '../services/api';

function ScoreDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [score, setScore] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadScoreDetail();
  }, [id]);

  const loadScoreDetail = async () => {
    setLoading(true);
    try {
      const response = await scoreAPI.getDetail(id);
      setScore(response);
    } catch (error) {
      console.error('Load score detail error:', error);
      message.error('加载曲谱详情失败');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (format) => {
    try {
      const data = await scoreAPI.download(id, format);

      // 创建下载
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: 'application/json',
      });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${score.title}_metadata.json`;
      a.click();
      window.URL.revokeObjectURL(url);

      message.success('下载成功');
    } catch (error) {
      console.error('Download error:', error);
      message.error('下载失败');
    }
  };

  const handleDelete = async () => {
    try {
      await scoreAPI.delete(id);
      message.success('删除成功');
      navigate('/');
    } catch (error) {
      console.error('Delete error:', error);
      message.error('删除失败');
    }
  };

  const getCategoryColor = (category) => {
    const colorMap = {
      '流行': 'blue',
      '古典': 'purple',
      '民谣': 'green',
      '摇滚': 'red',
      '爵士': 'orange',
      '电子': 'cyan',
      '影视原声': 'magenta',
      '其他': 'default',
    };
    return colorMap[category] || 'default';
  };

  const getScoreTypeText = (type) => {
    return type === 'jianpu' ? '简谱' : '五线谱';
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 0' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!score) {
    return <div>曲谱不存在</div>;
  }

  return (
    <div>
      <Button
        icon={<ArrowLeftOutlined />}
        onClick={() => navigate('/')}
        style={{ marginBottom: 16 }}
      >
        返回列表
      </Button>

      <Card
        title={
          <div>
            <h2 style={{ margin: 0 }}>{score.title}</h2>
            {score.artist && <p style={{ margin: '8px 0 0', color: '#666' }}>{score.artist}</p>}
          </div>
        }
        extra={
          <div>
            <Button
              type="primary"
              icon={<DownloadOutlined />}
              onClick={() => handleDownload('json')}
              style={{ marginRight: 8 }}
            >
              下载元数据
            </Button>
            <Popconfirm
              title="确定要删除这个曲谱吗？"
              onConfirm={handleDelete}
              okText="确定"
              cancelText="取消"
            >
              <Button danger icon={<DeleteOutlined />}>
                删除
              </Button>
            </Popconfirm>
          </div>
        }
      >
        <Descriptions bordered column={2}>
          <Descriptions.Item label="曲谱类型">
            <Tag>{getScoreTypeText(score.score_type)}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="分类">
            <Tag color={getCategoryColor(score.category)}>{score.category}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="拍号">{score.time_signature || '未知'}</Descriptions.Item>
          <Descriptions.Item label="调号">{score.key_signature || '未知'}</Descriptions.Item>
          <Descriptions.Item label="速度">
            {score.tempo ? `${score.tempo} BPM` : '未知'}
          </Descriptions.Item>
          <Descriptions.Item label="音符数量">{score.notes_count || 0}</Descriptions.Item>
          <Descriptions.Item label="创建时间">
            {score.created_at ? new Date(score.created_at).toLocaleString('zh-CN') : '未知'}
          </Descriptions.Item>
          <Descriptions.Item label="更新时间">
            {score.updated_at ? new Date(score.updated_at).toLocaleString('zh-CN') : '未知'}
          </Descriptions.Item>
        </Descriptions>

        {/* 原始图像 */}
        {score.image_path && (
          <div style={{ marginTop: 24 }}>
            <h3>原始图像</h3>
            <img
              src={`http://localhost:5000/uploads/${score.image_path}`}
              alt={score.title}
              style={{ maxWidth: '100%', borderRadius: 8 }}
            />
          </div>
        )}

        {/* 元数据 */}
        {score.metadata && (
          <div style={{ marginTop: 24 }}>
            <h3>解析元数据</h3>
            <pre
              style={{
                background: '#f5f5f5',
                padding: 16,
                borderRadius: 8,
                overflow: 'auto',
                maxHeight: 400,
              }}
            >
              {JSON.stringify(score.metadata, null, 2)}
            </pre>
          </div>
        )}
      </Card>
    </div>
  );
}

export default ScoreDetailPage;