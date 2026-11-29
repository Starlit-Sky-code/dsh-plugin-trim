# v0.5.11 — 统一为 dsh-plugin-trim，拆出 recipe，合并 0.3.1–0.5.9

这是 2026-11-20 至 11-22 之间 20 个碎版本的合并发布。仓库在 20 天里发了 28 个版本，
碎版本曲线会把“维护活跃”读成“发布失控”，因此把 `v0.3.1`–`v0.5.9` 的 tag 与 Release
合并为一次 `v0.5.11`；npm 上这些旧版本仍然存在且可安装，映射表见
[`docs/release-history.md`](https://github.com/Starlit-Sky-code/dsh-plugin-trim/blob/main/docs/release-history.md)。

## 为什么是 0.5.11

原本计划发布 0.5.10，但发布过程中 npm registry 反复返回 409（“previously published /
previously staged”）。该版本号随后被以 0.5.11 重新发布，0.5.10 在 registry 里留下了一个
短暂发布、没有 release 对应的空壳版本；**安装请用 latest（0.5.11）**，不要固定到 0.5.10。

## 安装

```bash
npm i dsh-plugin-trim
```

装完打开 **设置 → 插件体检**；如果没出现，重启 DSH 并确认当前工作区已安装该依赖。

## 本次变化

- **改名**：GitHub 仓库统一为 `dsh-plugin-trim`（旧链接自动重定向）；README、文档、
  市场索引、宣传站全部换到新名字与新 URL。内部 API 前缀与数据目录保持不变，
  已有安装、快照和审计历史不受影响。
- **拆仓**：工作流蓝图 `dsh-plugin-recipe` 迁到
  [独立仓库](https://github.com/Starlit-Sky-code/dsh-plugin-recipe)，冻结在 `0.3.11`；
  主仓不再构建、不再发布该包。
- **发布治理**：`pnpm verify` 增加命名检查；release 工作流增加 tag 与包版本一致性检查。

## 0.3.1–0.5.9 的主要用户可见变化

- 四维体检结论驾驶舱（加载 / 兼容 / 上下文 / 压缩链路），结论可点击下钻。
- 只读压缩链路审计：双后端、缺后端、阈值冲突直接告警，活跃后端受保护。
- 应用后实测收益：应用前记录基线，重启后结算差值；负收益标“优化后反而增加”并可一键回滚。
- 体检历史趋势、类别构成、宿主基线、一键复制 Markdown 报告。
- 上下文预算、后台更新、5 步教程、简洁 / 完整视图。
- 默认 `conservative` 建议策略；应用仍需 `confirm` + 宿主审批 `allowed-once`。

## 兼容性

- DSH `>=0.2.2-rc.1 <0.3.0`，Node `>=20`，许可证 AGPL-3.0-only。
- 内部 API（`/api/dsh-experience-optimizer/*`）与数据目录（`$DSH_HOME/experience-optimizer/`）
  未变，旧版本写入的快照与审计继续可读。
