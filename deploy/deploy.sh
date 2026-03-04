#!/bin/bash

# 曲谱收集系统部署脚本
# 适用于 Ubuntu 20.04+ / Debian 10+

set -e

echo "================================"
echo "曲谱收集系统部署脚本"
echo "================================"

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 打印函数
print_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# 检查是否为root用户
if [ "$EUID" -ne 0 ]; then
    print_error "请使用root权限运行此脚本"
    exit 1
fi

# 设置变量
DEPLOY_DIR="/var/www/musical_score"
BACKEND_DIR="$DEPLOY_DIR/backend"
FRONTEND_DIR="$DEPLOY_DIR/frontend"
DOMAIN="139.9.116.238"

print_info "部署目录: $DEPLOY_DIR"
print_info "服务器IP: $DOMAIN"

# 1. 安装系统依赖
print_info "安装系统依赖..."
apt-get update
apt-get install -y python3 python3-pip python3-venv nodejs npm nginx git

# 2. 创建部署目录
print_info "创建部署目录..."
mkdir -p $DEPLOY_DIR
mkdir -p /var/log/musical_score

# 3. 克隆或复制代码
if [ -d "$DEPLOY_DIR/.git" ]; then
    print_info "更新代码..."
    cd $DEPLOY_DIR
    git pull
else
    print_info "克隆代码仓库..."
    git clone https://github.com/Terrency/musical_score.git $DEPLOY_DIR
fi

# 4. 部署后端
print_info "部署后端..."
cd $BACKEND_DIR

# 创建虚拟环境
if [ ! -d "venv" ]; then
    print_info "创建Python虚拟环境..."
    python3 -m venv venv
fi

# 激活虚拟环境并安装依赖
print_info "安装Python依赖..."
source venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt
pip install gunicorn  # 生产服务器

deactivate

# 创建数据库
print_info "初始化数据库..."
cd $BACKEND_DIR
source venv/bin/activate
python -c "from app import create_app, db; app = create_app(); app.app_context().push(); db.create_all()"
deactivate

# 设置权限
chown -R www-data:www-data $BACKEND_DIR
chmod -R 755 $BACKEND_DIR/uploads

# 5. 部署前端
print_info "部署前端..."
cd $FRONTEND_DIR

# 安装依赖
print_info "安装Node.js依赖..."
npm install

# 构建生产版本
print_info "构建前端生产版本..."
npm run build

# 设置权限
chown -R www-data:www-data $FRONTEND_DIR

# 6. 配置Nginx
print_info "配置Nginx..."
cp $DEPLOY_DIR/deploy/nginx.conf /etc/nginx/sites-available/musical_score
ln -sf /etc/nginx/sites-available/musical_score /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default

# 测试Nginx配置
nginx -t

# 7. 配置Systemd服务
print_info "配置Systemd服务..."
cp $DEPLOY_DIR/deploy/musical-score-backend.service /etc/systemd/system/

# 重新加载systemd
systemctl daemon-reload

# 8. 启动服务
print_info "启动服务..."
systemctl restart musical-score-backend
systemctl enable musical-score-backend

systemctl restart nginx
systemctl enable nginx

# 9. 配置防火墙
print_info "配置防火墙..."
if command -v ufw &> /dev/null; then
    ufw allow 80/tcp
    ufw allow 443/tcp
    ufw --force enable
    print_info "防火墙已配置"
else
    print_warn "未检测到ufw，跳过防火墙配置"
fi

# 10. 检查服务状态
print_info "检查服务状态..."
sleep 3

if systemctl is-active --quiet musical-score-backend; then
    print_info "后端服务运行正常"
else
    print_error "后端服务启动失败"
    systemctl status musical-score-backend
fi

if systemctl is-active --quiet nginx; then
    print_info "Nginx服务运行正常"
else
    print_error "Nginx服务启动失败"
    systemctl status nginx
fi

# 完成
echo ""
echo "================================"
print_info "部署完成！"
echo "================================"
echo ""
echo "访问地址: http://$DOMAIN"
echo ""
echo "日志文件位置:"
echo "  - 后端日志: journalctl -u musical-score-backend -f"
echo "  - Nginx访问日志: /var/log/nginx/musical_score_access.log"
echo "  - Nginx错误日志: /var/log/nginx/musical_score_error.log"
echo ""
echo "管理命令:"
echo "  - 重启后端: systemctl restart musical-score-backend"
echo "  - 重启Nginx: systemctl restart nginx"
echo "  - 查看后端状态: systemctl status musical-score-backend"
echo ""
echo "数据库位置: $BACKEND_DIR/musical_score.db"
echo "上传文件位置: $BACKEND_DIR/uploads/"
echo ""