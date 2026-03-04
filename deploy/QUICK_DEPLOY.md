# 服务器部署快速参考

## 一键部署到 139.9.116.238

### 步骤1：登录服务器

```bash
ssh root@139.9.116.238
```

### 步骤2：下载代码

```bash
git clone https://github.com/Terrency/musical_score.git /var/www/musical_score
```

### 步骤3：执行部署脚本

```bash
cd /var/www/musical_score/deploy
chmod +x deploy.sh
./deploy.sh
```

等待脚本执行完成（约5-10分钟）。

### 步骤4：验证部署

访问 http://139.9.116.238

应该能看到曲谱收集系统的首页。

---

## 常用管理命令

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

### 查看日志

```bash
# 后端日志（实时）
journalctl -u musical-score-backend -f

# Nginx访问日志
tail -f /var/log/nginx/musical_score_access.log

# Nginx错误日志
tail -f /var/log/nginx/musical_score_error.log
```

### 更新系统

```bash
cd /var/www/musical_score/deploy
./update.sh
```

---

## 文件位置

- **代码目录**: `/var/www/musical_score/`
- **后端目录**: `/var/www/musical_score/backend/`
- **前端目录**: `/var/www/musical_score/frontend/`
- **数据库**: `/var/www/musical_score/backend/musical_score.db`
- **上传文件**: `/var/www/musical_score/backend/uploads/`
- **Nginx配置**: `/etc/nginx/sites-available/musical_score`
- **服务配置**: `/etc/systemd/system/musical-score-backend.service`

---

## 故障排查

### 后端无法启动

```bash
# 查看详细错误
journalctl -u musical-score-backend -n 100

# 手动启动测试
cd /var/www/musical_score/backend
source venv/bin/activate
python run.py
```

### 前端无法访问

```bash
# 检查构建文件
ls -la /var/www/musical_score/frontend/build/

# 检查Nginx配置
nginx -t

# 重启Nginx
systemctl restart nginx
```

### 上传失败

```bash
# 检查uploads目录权限
ls -la /var/www/musical_score/backend/uploads/

# 修复权限
chown -R www-data:www-data /var/www/musical_score/backend/uploads/
chmod -R 755 /var/www/musical_score/backend/uploads/
```

---

## 安全建议

### 1. 修改密钥

```bash
# 生成新密钥
python3 -c "import secrets; print(secrets.token_hex(32))"

# 编辑服务文件
nano /etc/systemd/system/musical-score-backend.service
# 修改 SECRET_KEY 的值

# 重启服务
systemctl daemon-reload
systemctl restart musical-score-backend
```

### 2. 配置防火墙

```bash
ufw allow 80/tcp
ufw allow 443/tcp
ufw enable
```

### 3. 配置HTTPS（推荐）

如果有域名，建议配置SSL证书：

```bash
apt-get install certbot python3-certbot-nginx
certbot --nginx -d your-domain.com
```

---

## 性能优化

### 调整后端并发

编辑服务文件：

```bash
nano /etc/systemd/system/musical-score-backend.service
```

修改为使用Gunicorn多进程：

```ini
ExecStart=/var/www/musical_score/backend/venv/bin/gunicorn -w 4 -b 127.0.0.1:5000 app:create_app()
```

重启服务：

```bash
systemctl daemon-reload
systemctl restart musical-score-backend
```

---

## 备份

### 手动备份

```bash
# 备份数据库
cp /var/www/musical_score/backend/musical_score.db /root/backup_$(date +%Y%m%d).db

# 备份上传文件
tar -czf /root/uploads_$(date +%Y%m%d).tar.gz /var/www/musical_score/backend/uploads
```

### 自动备份

添加到crontab：

```bash
crontab -e
```

添加：

```cron
# 每天凌晨2点备份
0 2 * * * cp /var/www/musical_score/backend/musical_score.db /root/backup_$(date +\%Y\%m\%d).db
```

---

## 更多信息

详细部署文档：[DEPLOYMENT.md](DEPLOYMENT.md)

项目文档：[README.md](../README.md)