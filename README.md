# Koby - 链接管理工具

<p align="center">
  <img src="public/logo.svg" alt="Koby Logo" width="120" height="120">
</p>

Koby是一个简洁高效的链接管理工具，帮助您整理、分类和快速访问重要网页链接。无论是工作资料、学习资源还是个人收藏，Koby都能让您的网络书签井然有序。现在支持MySQL数据库存储，提供更可靠的数据管理能力。

## ✨ 功能特点

- **链接管理**：添加、编辑、删除和搜索您的网页链接
- **收藏夹分类**：创建自定义收藏夹，使用emoji图标和颜色进行个性化设置
- **快速访问**：首页展示最近添加的链接和收藏夹快捷入口
- **数据库存储**：所有数据安全存储在MySQL数据库中，提供可靠的数据持久化
- **数据导入导出**：支持数据备份和恢复功能
- **响应式设计**：适配各种设备屏幕尺寸
- **API接口**：提供RESTful API接口，支持前后端分离

## 🚀 快速开始

### 前提条件

- Node.js (>= 18.0.0)
- MySQL数据库

### 安装依赖

```bash
npm install
```

### 数据库设置

1. 创建MySQL数据库

```bash
mysql -u root -p
```

2. 在MySQL中执行初始化脚本

```sql
source db/init.sql
```

或者直接运行：

```bash
mysql -u root -p < db/init.sql
```

### 配置环境变量

编辑项目根目录下的`.env`文件，根据你的环境配置相应的变量：

```
# API URL配置
VITE_API_URL=http://localhost:3000/api

# 数据库配置
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=koby_db

# 服务器配置
PORT=3000
```

### 开发环境运行

```bash
# 同时启动前端和后端服务
npm run start

# 或者分别启动
npm run server  # 启动后端服务
npm run dev     # 启动前端开发服务器
```

### 构建生产版本

```bash
npm run build
```

### 预览生产构建

```bash
npm run preview
```

## 💻 技术栈

### 前端
- **前端框架**：Vue 3
- **状态管理**：Pinia
- **路由管理**：Vue Router
- **UI 框架**：Tailwind CSS
- **构建工具**：Vite
- **API通信**：Fetch API

### 后端
- **服务器框架**：Express
- **数据库**：MySQL
- **数据库驱动**：mysql2
- **中间件**：cors, body-parser
- **环境变量**：dotenv

## 📱 应用截图

*（此处可添加应用截图）*

## 🔧 主要功能说明

### 链接管理

- 添加新链接：输入URL、标题和可选描述
- 编辑现有链接：修改链接信息或所属收藏夹
- 删除链接：移除不再需要的书签

### 收藏夹管理

- 创建自定义收藏夹：设置名称、图标和颜色
- 编辑收藏夹：修改收藏夹属性
- 删除收藏夹：移除不需要的分类（链接会自动移至默认收藏夹）

### 数据导入导出

- 导出数据：将所有链接和收藏夹导出为JSON文件
- 导入数据：从备份文件中恢复数据

## 📄 许可证

[MIT](LICENSE)

## 🤝 贡献指南

欢迎提交问题和功能请求！如果您想为Koby做出贡献，请随时提交Pull Request。

---

使用 ❤️ 构建