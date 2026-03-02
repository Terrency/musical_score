import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Row, Col, Tag, Input, Select, Spin, Empty, message } from 'antd';
import { SearchOutlined, PlayCircleOutlined } from '@ant-design/icons';
import { scoreAPI, categoryAPI } from '../services/api';

const { Search } = Input;
const { Option } = Select;
const { Meta } = Card;

function GalleryPage() {
  const [scores, setScores] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [searchText, setSearchText] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    loadCategories();
    loadScores();
  }, []);

  const loadCategories = async () => {
    try {
      const response = await categoryAPI.getList();
      setCategories(response);
    } catch (error) {
      console.error('Load categories error:', error);
    }
  };

  const loadScores = async (category = '', search = '') => {
    setLoading(true);
    try {
      const params = {};
      if (category) params.category = category;
      if (search) params.search = search;

      const response = await scoreAPI.getList(params);
      setScores(response.scores || []);
    } catch (error) {
      console.error('Load scores error:', error);
      message.error('加载曲谱列表失败');
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryChange = (value) => {
    setSelectedCategory(value);
    loadScores(value, searchText);
  };

  const handleSearch = (value) => {
    setSearchText(value);
    loadScores(selectedCategory, value);
  };

  const handleCardClick = (scoreId) => {
    navigate(`/score/${scoreId}`);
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

  return (
    <div>
      <h1 style={{ marginBottom: 24 }}>曲谱展示</h1>

      {/* 搜索和筛选 */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={8}>
          <Search
            placeholder="搜索曲谱标题或艺术家"
            allowClear
            enterButton={<SearchOutlined />}
            size="large"
            onSearch={handleSearch}
          />
        </Col>
        <Col span={6}>
          <Select
            placeholder="选择分类"
            allowClear
            size="large"
            style={{ width: '100%' }}
            onChange={handleCategoryChange}
            value={selectedCategory || undefined}
          >
            {categories.map((cat) => (
              <Option key={cat.name} value={cat.name}>
                {cat.name} ({cat.count})
              </Option>
            ))}
          </Select>
        </Col>
      </Row>

      {/* 曲谱列表 */}
      <Spin spinning={loading}>
        {scores.length === 0 ? (
          <Empty description="暂无曲谱" />
        ) : (
          <Row gutter={[16, 16]}>
            {scores.map((score) => (
              <Col xs={24} sm={12} md={8} lg={6} key={score.id}>
                <Card
                  hoverable
                  cover={
                    score.image_path ? (
                      <img
                        alt={score.title}
                        src={`http://localhost:5000/uploads/${score.image_path}`}
                        style={{ height: 200, objectFit: 'cover' }}
                      />
                    ) : (
                      <div
                        style={{
                          height: 200,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          background: '#f0f0f0',
                        }}
                      >
                        <PlayCircleOutlined style={{ fontSize: 48, color: '#999' }} />
                      </div>
                    )
                  }
                  onClick={() => handleCardClick(score.id)}
                >
                  <Meta
                    title={score.title}
                    description={
                      <div>
                        <div style={{ marginBottom: 8 }}>
                          {score.artist || '未知艺术家'}
                        </div>
                        <div>
                          <Tag color={getCategoryColor(score.category)}>
                            {score.category}
                          </Tag>
                          <Tag>{getScoreTypeText(score.score_type)}</Tag>
                        </div>
                      </div>
                    }
                  />
                </Card>
              </Col>
            ))}
          </Row>
        )}
      </Spin>
    </div>
  );
}

export default GalleryPage;