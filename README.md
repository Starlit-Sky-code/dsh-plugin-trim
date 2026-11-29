# dsh-plugin-trim — 站点分支

本分支只承载 GitHub Pages 宣传站与可选的 Gitee 镜像，不含源码。

- 站点源码：`site/`（静态，无构建依赖）
- 部署：`.github/workflows/pages.yml`，push `site/**` 触发
- 线上：<https://starlit-sky-code.github.io/dsh-plugin-trim/>
- 源码、文档与 Issue：<https://github.com/Starlit-Sky-code/dsh-plugin-trim>

本地预览：

```bash
python3 -m http.server 4173 -d site
# open http://127.0.0.1:4173/
```

站点内容（开场、证据、产品、安全、安装、FAQ、关于）的结构说明见 [`site/README.md`](site/README.md)。
