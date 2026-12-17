# 爱逍遥旅游｜Ai Xiaoyao Travel

中英文中国入境地接官网，使用 Next.js、Tailwind CSS 和 Supabase。正式站运行在香港 ECS，GitHub 用于版本存档，Vercel 保留为独立回滚站。

## 本地开发

```bash
npm ci
npm run dev
```

打开 [英文首页](http://localhost:3000) 或 [中文首页](http://localhost:3000/zh)。开发配置参见 [.env.example](.env.example)，凭据放在本地 Git 忽略的 `.env.local`。Admin 初始设置参见 [ADMIN_SETUP.md](ADMIN_SETUP.md)；现有环境的日常发布无需执行初始化、seed 或数据库迁移。

公开页面包括中英文首页、目的地详情、旅行产品、案例和 About。行程及报价工具分别为 `/xingcheng`、`/baojia`，管理员入口为 `/admin/login`。

## 版本与发布

按照[香港 ECS 发布手册](docs/deployment-ecs.md)执行本地预览、GitHub 存档、发布和回滚。以用户验收的提交为发布输入，正式操作前核对提交和现行版本。归档分支禁用 Vercel Git 自动部署，保留 GitHub `main` 及其 Vercel 回滚目标。
