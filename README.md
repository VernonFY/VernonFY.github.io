# VernonFY.github.io

VernonFY 的个人博客：学习笔记与心得 + 全球黑客攻击动态（仅高危真实数据快照）。

- 首页：`index.html`（文章列表，可搜索）
- 文章：`posts/`（共 193 篇，由原 Hexo `_posts` 迁移，内容不变，已去除原账号信息）
- 攻击地图：`attack-map/index.html`（2026-12-02 真实数据快照，高危 only）

## 本地查看

直接用浏览器打开 `index.html`，或在本站目录运行：

```
python3 -m http.server 8000
```

然后访问 http://localhost:8000/

## 部署到 GitHub Pages

1. 在 GitHub 上新建公开仓库，仓库名必须是 `VernonFY.github.io`（用户名 VernonFY）。
2. 把本站所有文件推送到该仓库的 `main` 分支：
   ```
   git remote add origin https://github.com/VernonFY/VernonFY.github.io.git
   git push -u origin main
   ```
3. 仓库 Settings → Pages → Source 选择 `Deploy from a branch`，分支 `main`、目录 `/ (root)`，保存。
4. 稍等几分钟，访问 https://vernonfy.github.io/ 即可看到博客，攻击地图在 https://vernonfy.github.io/attack-map/
