#!/bin/bash

# 更新脚本 - 用于更新已部署的系统

set -e

DEPLOY_DIR="/var/www/musical_score"
BACKEND_DIR="$DEPLOY_DIR/backend"
FRONTEND_DIR="$DEPLOY_DIR/frontend"

echo "================================"
echo "更新曲谱收集系统"
echo "================================"

# 拉取最新代码
echo "[1/6] 拉取最新代码..."
cd $DEPLOY_DIR
git pull

# 更新后端
echo "[2/6] 更新后端依赖..."
cd $BACKEND_DIR
source venv/bin/activate
pip install -r requirements.txt
deactivate

# 更新前端
echo "[3/6] 更新前端依赖..."
cd $FRONTEND_DIR
npm install

echo "[4/6] 构建前端..."
npm run build

# 重启服务
echo "[5/6] 重启后端服务..."
systemctl restart musical-score-backend

echo "[6/6] 重启Nginx..."
systemctl restart nginx

echo "================================"
echo "更新完成！"
echo "================================"

# 检查状态
sleep 2
systemctl status musical-score-backend --no-pager -l
systemctl status nginx --no-pager -l