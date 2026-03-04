# 曲谱收集系统

一个完整的曲谱收集、解析、展示和管理系统。

## 功能特性

- 📤 **曲谱上传**: 支持简谱和五线谱图像上传
- 🔍 **自动解析**: 使用OCR技术自动解析曲谱图像并提取元数据
- 🎼 **双模式展示**: 支持五线谱和简谱两种展示样式
- 📂 **分类管理**: 按主流歌曲分类（流行、古典、民谣等）组织曲谱
- 📥 **元数据下载**: 提供JSON和MusicXML格式的元数据下载API
- 🔎 **搜索功能**: 快速搜索和筛选曲谱

## 技术栈

### 前端
- React 18
- React Router v6
- VexFlow (五线谱渲染)
- Ant Design (UI组件库)
- Axios (HTTP客户端)

### 后端
- Python 3.9+
- Flask
- SQLAlchemy
- Audiveris (光学音乐识别)
- Pillow (图像处理)

### 数据库
- SQLite

## 项目结构

```
musical_score/
├── frontend/                # React前端应用
│   ├── public/
│   ├── src/
│   │   ├── components/     # React组件
│   │   ├── pages/          # 页面组件
│   │   ├── services/       # API调用服务
│   │   ├── utils/          # 工具函数
│   │   └── App.js
│   └── package.json
├── backend/                 # Flask后端应用
│   ├── app/
│   │   ├── __init__.py
│   │   ├── models.py       # 数据模型
│   │   ├── routes/         # API路由
│   │   ├── services/       # 业务逻辑
│   │   └── utils/          # 工具函数
│   ├── uploads/            # 上传的图像文件
│   ├── requirements.txt
│   └── run.py
├── docs/                    # 文档
└── README.md
```

## 快速开始

### 环境要求

- Python 3.9+
- Node.js 16+
- Audiveris (可选，用于曲谱解析)

### 后端安装

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
python run.py
```

后端服务将在 http://localhost:5000 启动

### 前端安装

```bash
cd frontend
npm install
npm start
```

前端应用将在 http://localhost:3000 启动

## API文档

### 曲谱管理

- `POST /api/scores/upload` - 上传曲谱图像
- `GET /api/scores` - 获取曲谱列表
- `GET /api/scores/<id>` - 获取曲谱详情
- `GET /api/scores/<id>/download` - 下载曲谱元数据
- `DELETE /api/scores/<id>` - 删除曲谱

### 分类管理

- `GET /api/categories` - 获取曲谱分类列表

## 部署

### 生产环境部署

系统已部署在 **http://139.9.116.238**

详细部署文档请参考：[部署文档](deploy/DEPLOYMENT.md)

#### 快速部署到服务器

```bash
# 登录服务器
ssh root@139.9.116.238

# 克隆代码
git clone https://github.com/Terrency/musical_score.git /var/www/musical_score
cd /var/www/musical_score/deploy

# 执行部署脚本
chmod +x deploy.sh
./deploy.sh
```

部署脚本会自动完成：
- 安装系统依赖
- 配置Python和Node.js环境
- 构建前后端应用
- 配置Nginx和Systemd服务
- 启动所有服务

## 开发计划

- [x] 项目初始化
- [x] 后端核心功能开发
- [x] 前端核心功能开发
- [x] 部署配置
- [ ] 曲谱解析集成（Audiveris）
- [ ] 五线谱渲染（VexFlow）
- [ ] 简谱渲染组件
- [ ] 测试和优化

## 许可证

MIT License

## 贡献

欢迎提交Issue和Pull Request！

## 联系方式

项目地址: https://github.com/Terrency/musical_score