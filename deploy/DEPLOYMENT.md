# 部署文档

本文档说明如何在服务器 139.9.116.238 上部署曲谱收集系统。

## 服务器要求

- 操作系统：Ubuntu 20.04+ 或 Debian 10+
- 内存：至少 1GB RAM
- 磁盘：至少 10GB 可用空间
- 网络：开放 80 和 443 端口

## 快速部署

### 方法一：自动部署脚本（推荐）

1. **登录服务器**

```bash
ssh root@139.9.116.238
```

2. **下载部署脚本**

```bash
# 如果是从头部署
git clone https://github.com/Terrency/musical_score.git /var/www/musical_score
cd /var/www/musical_score/deploy
chmod +x deploy.sh
./deploy.sh
```

部署脚本会自动完成：
- 安装系统依赖（Python、Node.js、Nginx等）
- 创建部署目录
- 配置Python虚拟环境
- 安装项目依赖
- 构建前端生产版本
- 配置Nginx
- 配置Systemd服务
- 启动所有服务

3. **验证部署**

访问 http://139.9.116.238 应该能看到系统首页。

### 方法二：手动部署

如果需要更多控制，可以按以下步骤手动部署：

#### 1. 安装系统依赖

```bash
apt-get update
apt-get install -y python3 python3-pip python3-venv nodejs npm nginx git
```

#### 2. 创建部署目录

```bash
mkdir -p /var/www/musical_score
cd /var/www/musical_score
```

#### 3. 克隆代码

```bash
git clone https://github.com/Terrency/musical_score.git .
```

#### 4. 配置后端

```bash
cd /var/www/musical_score/backend

# 创建虚拟环境
python3 -m venv venv
source venv/bin/activate

# 安装依赖
pip install --upgrade pip
pip install -r requirements.txt
pip install gunicorn

# 创建数据库
python -c "from app import create_app, db; app = create_app(); app.app_context().push(); db.create_all()"

deactivate

# 设置权限
chown -R www-data:www-data /var/www/musical_score/backend
chmod -R 755 /var/www/musical_score/backend/uploads
```

#### 5. 配置前端

```bash
cd /var/www/musical_score/frontend

# 安装依赖
npm install

# 构建生产版本
npm run build

# 设置权限
chown -R www-data:www-data /var/www/musical_score/frontend
```

#### 6. 配置Nginx

```bash
# 复制配置文件
cp /var/www/musical_score/deploy/nginx.conf /etc/nginx/sites-available/musical_score
ln -s /etc/nginx/sites-available/musical_score /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default

# 测试配置
nginx -t

# 重启Nginx
systemctl restart nginx
```

#### 7. 配置Systemd服务

```bash
# 复制服务文件
cp /var/www/musical_score/deploy/musical-score-backend.service /etc/systemd/system/

# 重新加载systemd
systemctl daemon-reload

# 启动服务
systemctl restart musical-score-backend
systemctl enable musical-score-backend
```

#### 8. 配置防火墙

```bash
# 如果使用ufw
ufw allow 80/tcp
ufw allow 443/tcp
ufw enable
```

## 配置说明

### 环境变量

后端服务使用以下环境变量（在 systemd 服务文件中配置）：

- `SECRET_KEY`: Flask密钥（生产环境必须修改）
- `DATABASE_URL`: 数据库连接字符串
- `FLASK_ENV`: 运行环境（production）

修改密钥：

```bash
# 生成随机密钥
python3 -c "import secrets; print(secrets.token_hex(32))"

# 编辑服务文件
nano /etc/systemd/system/musical-score-backend.service
# 修改 SECRET_KEY 的值

# 重启服务
systemctl daemon-reload
systemctl restart musical-score-backend
```

### Nginx配置

Nginx配置文件位于 `/etc/nginx/sites-available/musical_score`

主要配置：
- 前端静态文件：`/var/www/musical_score/frontend/build`
- 后端API代理：`http://127.0.0.1:5000`
- 上传文件访问：`/var/www/musical_score/backend/uploads`

修改配置后：

```bash
nginx -t  # 测试配置
systemctl restart nginx  # 重启服务
```

### 数据库

数据库文件：`/var/www/musical_score/backend/musical_score.db`

备份数据库：

```bash
cp /var/www/musical_score/backend/musical_score.db /backup/musical_score_$(date +%Y%m%d).db
```

## 服务管理

### 查看服务状态

```bash
# 后端服务状态
systemctl status musical-score-backend

# Nginx状态
systemctl status nginx
```

### 重启服务

```bash
# 重启后端
systemctl restart musical-score-backend

# 重启Nginx
systemctl restart nginx
```

### 停止服务

```bash
systemctl stop musical-score-backend
systemctl stop nginx
```

### 查看日志

```bash
# 后端日志
journalctl -u musical-score-backend -f

# Nginx访问日志
tail -f /var/log/nginx/musical_score_access.log

# Nginx错误日志
tail -f /var/log/nginx/musical_score_error.log
```

## 更新系统

使用更新脚本：

```bash
cd /var/www/musical_score/deploy
chmod +x update.sh
./update.sh
```

或手动更新：

```bash
cd /var/www/musical_score
git pull

# 更新后端
cd backend
source venv/bin/activate
pip install -r requirements.txt
deactivate

# 更新前端
cd ../frontend
npm install
npm run build

# 重启服务
systemctl restart musical-score-backend
systemctl restart nginx
```

## 性能优化

### 1. 启用Gzip压缩

编辑Nginx配置：

```bash
nano /etc/nginx/nginx.conf
```

添加：

```nginx
gzip on;
gzip_vary on;
gzip_min_length 1024;
gzip_types text/plain text/css text/xml text/javascript application/x-javascript application/xml+rss application/json;
```

### 2. 配置缓存

在Nginx配置中添加缓存设置：

```nginx
location ~* \.(jpg|jpeg|png|gif|ico|css|js)$ {
    expires 30d;
    add_header Cache-Control "public, immutable";
}
```

### 3. 调整并发连接

编辑后端服务文件，使用Gunicorn多进程：

```bash
nano /etc/systemd/system/musical-score-backend.service
```

修改ExecStart：

```ini
ExecStart=/var/www/musical_score/backend/venv/bin/gunicorn -w 4 -b 127.0.0.1:5000 app:create_app()
```

## 安全加固

### 1. 配置HTTPS（推荐）

使用Let's Encrypt免费证书：

```bash
# 安装Certbot
apt-get install certbot python3-certbot-nginx

# 获取证书（需要域名）
certbot --nginx -d your-domain.com

# 自动续期
certbot renew --dry-run
```

### 2. 修改默认密钥

```bash
# 生成新密钥
python3 -c "import secrets; print(secrets.token_hex(32))"

# 更新服务文件
nano /etc/systemd/system/musical-score-backend.service
```

### 3. 限制文件上传大小

在Nginx配置中：

```nginx
client_max_body_size 16M;
```

### 4. 配置防火墙

```bash
ufw allow 80/tcp
ufw allow 443/tcp
ufw enable
```

## 故障排查

### 后端无法启动

1. 检查日志：
```bash
journalctl -u musical-score-backend -n 50
```

2. 检查数据库权限：
```bash
ls -la /var/www/musical_score/backend/musical_score.db
```

3. 检查Python环境：
```bash
cd /var/www/musical_score/backend
source venv/bin/activate
python run.py  # 手动运行查看错误
```

### Nginx 502错误

1. 检查后端服务是否运行：
```bash
systemctl status musical-score-backend
```

2. 检查端口监听：
```bash
netstat -tlnp | grep 5000
```

3. 检查SELinux（如果启用）：
```bash
setsebool -P httpd_can_network_connect 1
```

### 前端无法访问

1. 检查构建文件：
```bash
ls -la /var/www/musical_score/frontend/build/
```

2. 检查Nginx配置：
```bash
nginx -t
```

3. 检查文件权限：
```bash
chown -R www-data:www-data /var/www/musical_score/frontend/build
```

## 监控和备份

### 设置自动备份

创建备份脚本：

```bash
nano /usr/local/bin/backup_musical_score.sh
```

内容：

```bash
#!/bin/bash
BACKUP_DIR="/backup/musical_score"
DATE=$(date +%Y%m%d_%H%M%S)

mkdir -p $BACKUP_DIR

# 备份数据库
cp /var/www/musical_score/backend/musical_score.db $BACKUP_DIR/db_$DATE.db

# 备份上传文件
tar -czf $BACKUP_DIR/uploads_$DATE.tar.gz /var/www/musical_score/backend/uploads

# 删除30天前的备份
find $BACKUP_DIR -type f -mtime +30 -delete

echo "Backup completed: $DATE"
```

设置定时任务：

```bash
chmod +x /usr/local/bin/backup_musical_score.sh
crontab -e
```

添加：

```cron
# 每天凌晨2点备份
0 2 * * * /usr/local/bin/backup_musical_score.sh >> /var/log/musical_score/backup.log 2>&1
```

## 常见问题

**Q: 上传文件失败？**
A: 检查uploads目录权限和磁盘空间

**Q: 前端页面空白？**
A: 检查前端构建是否成功，查看浏览器控制台错误

**Q: API请求超时？**
A: 增加Nginx代理超时时间，检查后端服务状态

**Q: 数据库锁定？**
A: SQLite不支持高并发，考虑升级到PostgreSQL或MySQL

## 技术支持

- 项目仓库：https://github.com/Terrency/musical_score
- 问题反馈：https://github.com/Terrency/musical_score/issues