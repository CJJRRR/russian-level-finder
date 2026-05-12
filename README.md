# 俄语 TRKI-3 / C1 备考题库

对外俄语三级备考工具：六格专项训练、综合语法、模拟考试、错题复习。

所有内容为原创模拟题，不包含任何真实考题原文。

## 功能

- **六格专项**：一格到六格，每格 100 道选择题（共 600 道）
- **综合语法**：体、运动动词、分词、副动词、复句等 200 道
- **模拟考试**：5 套原创模拟卷，含词汇语法、阅读、写作、听力、口语
- **错题复习**：自动记录错题，支持按格筛选复习
- **弱点分析**：首页展示薄弱格和薄弱知识点
- **水平测试**：Grammar + Vocabulary + Reading + Writing 全流程
- **数据备份**：导出/导入 localStorage 学习数据

## 快速开始

```bash
npm ci
npm run check    # 数据完整性检查
npm run dev      # 开发服务器
npm run build    # 生产构建
npm run preview  # 预览构建结果
```

## 部署

### GitHub Pages（自动部署）

1. 推送到 `main` 分支会自动触发 `.github/workflows/deploy.yml`
2. 工作流会运行 `npm ci` → `npm run check` → `npm run build` → 部署 `dist`
3. 默认 base path 为 `/russian-level-finder/`（适合 GitHub 项目页）
4. 在仓库 Settings → Pages 中启用 GitHub Actions 来源

### GitHub Pages（自定义域名）

1. 设置环境变量 `VITE_BASE_PATH=/`
2. 在仓库 Settings → Pages 中配置自定义域名
3. 工作流中的 `VITE_BASE_PATH` 需要改为 `/`

### 自部署静态服务器

```bash
VITE_BASE_PATH=/ npm run build
# 将 dist/ 目录部署到任何静态服务器（Nginx, Apache, Vercel, Netlify 等）
```

对于根路径部署（如 `https://example.com/`），设置 `VITE_BASE_PATH=/`。

## 配置

| 环境变量 | 默认值 | 说明 |
|---------|--------|------|
| `VITE_BASE_PATH` | `/` | 资源基础路径。GitHub 项目页设为 `/repo-name/`，自定义域名设为 `/` |

参见 `.env.example` 了解完整配置。

## 数据隐私

所有学习数据仅保存在浏览器 localStorage 中：

- 不上传到任何服务器
- 不使用云同步
- 不包含分析或追踪代码
- 可随时通过"数据管理"导出备份或清除

## 技术栈

- React 19 + Vite 8 + Tailwind CSS 4
- 纯前端静态应用，无需后端
- PWA 支持（离线缓存）
- GitHub Actions 自动部署

## 内容版权

- 所有题目、文章、模拟卷内容均为原创
- 官方样卷索引仅记录公开来源元数据，不包含原文
- 用户导入的材料仅保存在本地浏览器中
