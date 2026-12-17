# 香港 ECS 发布手册

## 生产基线

正式网站为 [www.travelxiaoyao.com](https://www.travelxiaoyao.com)，根域跳转到 www。GitHub 仓库为 `koujiao16/ai-xiaoyao-travel`。香港 ECS 的 Next.js 服务由 systemd 托管，Nginx 提供公网 HTTPS；Vercel 的原生产站与 `main` 保留用于回滚。

V2.0 上线时现行 ECS 发布目录为 `20261217T011244Z-33797-78892c673233`。原始基准提交为 `78892c673233ebc14420d99b98db28baf9be55c4`，发布时有十个显式覆盖文件（高德代理、三个目的地视频与封面及其调用代码）。归档将这些文件纳入提交，日常发布不需要再读取工作区覆盖。应用发布清单 SHA-256 为 `51525e2240deaa40e4c78072afbf809e87ecce881e62ec15e363b4163c2f3582`。

## 1. 本地开发与预览

从最近一次审核过的 ECS 归档提交继续开发。工作区有其他改动时，使用独立 checkout，避免批量暂存或回退。先用 `npm ci` 安装锁定依赖，再用 `npm run dev` 检查修改；验收时用 `npm run build` 和 `npm run start` 预览生产模式。提供用户可访问的预览地址，按改动检查中英文及手机端。

## 2. GitHub 存档

1. 将验收过的改动提交到 `codex/ecs-*` 分支。用 `git diff --cached --name-status` 和 `git diff --cached --check` 确认范围。仓库为公开仓库，提交中只保留可公开的源码、网页优化媒体、许可文件和必要的运维说明。密码、密钥、环境文件、数据库备份、未获授权的照片、原始素材、日志、缓存及私有报告留在仓库外。
2. 保留 `vercel.json` 的分支禁用规则。推送前检查远端 `main`、Vercel 生产分支和现行回滚部署，并确认没有 GitHub Actions 或其他外部任务部署该归档分支。只推送所选分支，例如 `git push origin HEAD:refs/heads/codex/ecs-v2-release`。归档无需合并到 `main`、触发 Vercel 构建或打开指向 `main` 的 PR。
3. 推送后用 `git ls-remote origin refs/heads/codex/ecs-v2-release refs/heads/main` 核对两条引用。需要固定版本时，使用已审核提交的完整 SHA。GitHub 存档与 ECS 发布分别执行。[Vercel Git 自动部署规则](https://vercel.com/docs/project-configuration/git-configuration)

## 3. ECS 发布

发布前取得正式操作授权。需要自定义连接时，在本机设置 `XIAOYAO_ECS_HOST` 和 `XIAOYAO_ECS_SSH_KEY`，沿用已验证的 SSH 指纹和安全组来源限制。构建与运行配置由 ECS 管理。

```bash
bash scripts/ecs-release.sh status
python3 scripts/ecs/package-release.py "$(git rev-parse REVIEWED_REF)" /tmp/xiaoyao-preview-package.tar.gz
bash scripts/ecs-release.sh deploy REVIEWED_REF
bash scripts/ecs-release.sh status
```

把 `REVIEWED_REF` 换成完整提交 SHA 或已审核的引用。第二条命令只生成本地包，可用 `tar -xOzf /tmp/xiaoyao-preview-package.tar.gz release-manifest.json` 核对。第三条命令会改动正式站，只有得到授权才执行。脚本按 Git 提交打包，在 ECS 独立目录构建，检查候选实例健康后才切换 `current`。切换失败会尝试恢复前一版本。发布后记录 Git SHA、源码清单摘要和 ECS 发布 ID，并用真实域名检查本轮影响的功能。网站发布不会执行 Supabase 迁移。

## 4. 回滚

```bash
bash scripts/ecs-release.sh status
bash scripts/ecs-release.sh verify RELEASE_ID
bash scripts/ecs-release.sh rollback RELEASE_ID
```

先选已知健康的发布 ID。`verify` 在隔离实例检查，不会切换流量。`rollback` 会切换正式流量，省略 ID 时使用上一可用版本。回滚后复查真实域名和服务状态。ECS 整体不可用且单独获准做 DNS 回滚时，将根域 A 恢复为 `216.198.79.1`，将 www A 替换为 CNAME `00506f11179cb1b9.vercel-dns-017.com.`，TTL 均为 600 秒，保留邮件记录。切换前重新验证 Vercel 回滚站仍健康。
