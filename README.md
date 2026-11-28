# 星环 ORBIT

追星社区 App 的可点击高保真 Web 草稿（第一刀）。按明星/组合分社区：搜索进入、加入后看首页更新，发图文或照片，在讨论与相册中互动，并切换最新/热门。

独立产品仓库（与泾流 `meandory`、AI 工作台分开）。首版不含关键事件日历（日历属首版产品但后置于下一刀）。

### 关联 Origin 正式仓库「ORBIT / 星环」

若当前仍是 **New Project 草稿**（远程形如 `tmp-********`），在 Cursor 为本 Agent **Create repo** 后，建议使用 slug **`orbit-xinghuan`**（显示名 ORBIT / 星环）。仓库创建好后在本机执行：

```bash
chmod +x scripts/link-orbit-origin-repo.sh
./scripts/link-orbit-origin-repo.sh orbit-xinghuan
```

将把 `main` 推送到 `carlos04020030/orbit-xinghuan`。也可传入其他 slug：`./scripts/link-orbit-origin-repo.sh <你的-slug>`。

## 本地运行

```bash
npm install
npm run dev
```

开发服务绑定 `127.0.0.1:48217`。浏览器打开：

http://127.0.0.1:48217/

## 建议走通路径

1. **社区** → 搜索「林澈」或「苏晚晚」→ 进入社区 → **加入**
2. **首页** → 看到已加入社区的更新
3. **发布** → 选社区，发图文或照片
4. 回到该社区的 **讨论** / **相册** 查看
5. 打开帖子 → **点赞 / 评论 / 回复**
6. 在讨论或相册切换 **最新** 与 **热门**

窄屏用底部五栏；宽屏为左侧导航（含常驻搜索）+ 中间阅读主列 + 右侧社区/已加入列表，路径相同。

## 技术栈

Vite · React · TypeScript · Tailwind CSS v4 · React Router · Phosphor Icons

提示词原文见根目录 `cursor-prompt.md`。
