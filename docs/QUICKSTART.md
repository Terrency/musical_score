# 快速启动指南

本文档将帮助您快速启动曲谱收集系统。

## 环境要求

- Python 3.9+
- Node.js 16+
- npm 或 yarn

## 后端启动

### 1. 创建Python虚拟环境

```bash
cd backend
python -m venv venv
```

### 2. 激活虚拟环境

**Windows:**
```bash
venv\Scripts\activate
```

**Linux/Mac:**
```bash
source venv/bin/activate
```

### 3. 安装依赖

```bash
pip install -r requirements.txt
```

### 4. 启动后端服务

```bash
python run.py
```

后端服务将在 http://localhost:5000 启动

### 5. 验证后端

访问 http://localhost:5000/api/health 应该看到：
```json
{
  "status": "ok",
  "message": "Service is running"
}
```

## 前端启动

### 1. 安装依赖

打开新的终端窗口：

```bash
cd frontend
npm install
```

### 2. 启动前端应用

```bash
npm start
```

前端应用将在 http://localhost:3000 自动打开

## 功能测试

### 1. 上传曲谱

1. 访问 http://localhost:3000
2. 点击导航栏的"上传曲谱"
3. 填写曲谱信息：
   - 曲谱标题（必填）
   - 艺术家/作曲家（可选）
   - 曲谱类型（五线谱/简谱）
   - 分类（流行、古典、民谣等）
4. 拖拽或点击上传曲谱图片
5. 点击"上传曲谱"按钮

### 2. 查看曲谱

1. 在首页可以看到所有上传的曲谱
2. 使用搜索框搜索曲谱
3. 使用分类筛选器筛选特定分类
4. 点击曲谱卡片查看详情

### 3. 下载元数据

1. 在曲谱详情页点击"下载元数据"按钮
2. 系统将下载JSON格式的曲谱元数据

### 4. 删除曲谱

1. 在曲谱详情页点击"删除"按钮
2. 确认删除操作

## API文档

### 曲谱管理

#### 上传曲谱
```
POST /api/scores/upload
Content-Type: multipart/form-data

参数:
- file: 曲谱图片文件
- title: 曲谱标题
- artist: 艺术家（可选）
- category: 分类
- score_type: 曲谱类型 (jianpu/staff)
```

#### 获取曲谱列表
```
GET /api/scores?page=1&per_page=20&category=流行&search=关键词
```

#### 获取曲谱详情
```
GET /api/scores/<id>
```

#### 下载曲谱元数据
```
GET /api/scores/<id>/download?format=json
```

#### 删除曲谱
```
DELETE /api/scores/<id>
```

### 分类管理

#### 获取分类列表
```
GET /api/categories
```

## 常见问题

### 1. 后端启动失败

检查Python版本：
```bash
python --version
```

确保版本 >= 3.9

### 2. 前端启动失败

检查Node.js版本：
```bash
node --version
```

确保版本 >= 16

尝试删除node_modules重新安装：
```bash
rm -rf node_modules
npm install
```

### 3. 上传失败

- 检查文件格式（支持PNG、JPG、JPEG、GIF、BMP）
- 检查文件大小（最大16MB）
- 检查后端服务是否正常运行
- 查看浏览器控制台错误信息

### 4. 跨域问题

后端已配置CORS，如果仍有问题，检查：
- 后端服务是否正常运行在5000端口
- 前端API配置是否正确（frontend/.env）

## 开发说明

### 项目结构

```
musical_score/
├── backend/              # 后端Flask应用
│   ├── app/
│   │   ├── models.py    # 数据库模型
│   │   ├── routes/      # API路由
│   │   └── services/    # 业务逻辑
│   ├── uploads/         # 上传文件存储
│   └── run.py           # 应用入口
├── frontend/             # 前端React应用
│   ├── src/
│   │   ├── pages/       # 页面组件
│   │   └── services/    # API服务
│   └── package.json
└── README.md
```

### 数据库

项目使用SQLite数据库，数据库文件位于：
```
backend/musical_score.db
```

首次启动时会自动创建数据库和表结构。

### 曲谱解析

当前版本的曲谱解析功能返回模拟数据。要实现真实的曲谱解析：

1. 安装Audiveris（用于五线谱识别）
2. 配置Audiveris路径到 `backend/app/services/score_parser.py`
3. 实现简谱OCR解析逻辑

详细说明请参考 `backend/app/services/score_parser.py` 中的TODO注释。

## 下一步

- [ ] 集成真实的曲谱OCR解析
- [ ] 实现五线谱渲染（VexFlow）
- [ ] 实现简谱渲染组件
- [ ] 添加用户认证功能
- [ ] 添加曲谱编辑功能
- [ ] 添加MIDI播放功能

## 技术支持

如有问题，请访问项目仓库提交Issue：
https://github.com/Terrency/musical_score/issues