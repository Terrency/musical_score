import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, Form, Input, Select, Button, message, Card } from 'antd';
import { InboxOutlined } from '@ant-design/icons';
import { scoreAPI } from '../services/api';

const { Dragger } = Upload;
const { Option } = Select;

function UploadPage() {
  const [form] = Form.useForm();
  const [fileList, setFileList] = useState([]);
  const [uploading, setUploading] = useState(false);
  const navigate = useNavigate();

  const uploadProps = {
    onRemove: (file) => {
      const index = fileList.indexOf(file);
      const newFileList = fileList.slice();
      newFileList.splice(index, 1);
      setFileList(newFileList);
    },
    beforeUpload: (file) => {
      // 验证文件类型
      const isImage = file.type.startsWith('image/');
      if (!isImage) {
        message.error('只能上传图片文件！');
        return false;
      }

      // 验证文件大小 (最大16MB)
      const isLt16M = file.size / 1024 / 1024 < 16;
      if (!isLt16M) {
        message.error('图片大小不能超过16MB！');
        return false;
      }

      setFileList([file]);
      return false;
    },
    fileList,
  };

  const handleSubmit = async (values) => {
    if (fileList.length === 0) {
      message.error('请选择要上传的图片文件');
      return;
    }

    const formData = new FormData();
    formData.append('file', fileList[0]);
    formData.append('title', values.title);
    formData.append('artist', values.artist || '');
    formData.append('category', values.category);
    formData.append('score_type', values.score_type);

    setUploading(true);

    try {
      const response = await scoreAPI.upload(formData);
      message.success('上传成功！');
      form.resetFields();
      setFileList([]);

      // 跳转到详情页
      if (response.score && response.score.id) {
        navigate(`/score/${response.score.id}`);
      }
    } catch (error) {
      console.error('Upload error:', error);
      message.error(error.response?.data?.error || '上传失败，请重试');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <h1 style={{ marginBottom: 24 }}>上传曲谱</h1>
      <Card>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{
            category: '其他',
            score_type: 'staff',
          }}
        >
          <Form.Item
            label="曲谱标题"
            name="title"
            rules={[{ required: true, message: '请输入曲谱标题' }]}
          >
            <Input placeholder="请输入曲谱标题" />
          </Form.Item>

          <Form.Item
            label="艺术家/作曲家"
            name="artist"
          >
            <Input placeholder="请输入艺术家或作曲家名称" />
          </Form.Item>

          <Form.Item
            label="曲谱类型"
            name="score_type"
            rules={[{ required: true, message: '请选择曲谱类型' }]}
          >
            <Select>
              <Option value="staff">五线谱</Option>
              <Option value="jianpu">简谱</Option>
            </Select>
          </Form.Item>

          <Form.Item
            label="分类"
            name="category"
            rules={[{ required: true, message: '请选择分类' }]}
          >
            <Select>
              <Option value="流行">流行</Option>
              <Option value="古典">古典</Option>
              <Option value="民谣">民谣</Option>
              <Option value="摇滚">摇滚</Option>
              <Option value="爵士">爵士</Option>
              <Option value="电子">电子</Option>
              <Option value="影视原声">影视原声</Option>
              <Option value="其他">其他</Option>
            </Select>
          </Form.Item>

          <Form.Item
            label="曲谱图像"
            required
          >
            <Dragger {...uploadProps}>
              <p className="ant-upload-drag-icon">
                <InboxOutlined />
              </p>
              <p className="ant-upload-text">点击或拖拽文件到此区域上传</p>
              <p className="ant-upload-hint">
                支持 PNG、JPG、JPEG、GIF、BMP 格式，单个文件大小不超过 16MB
              </p>
            </Dragger>
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={uploading} size="large">
              上传曲谱
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
}

export default UploadPage;