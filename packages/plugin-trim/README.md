# dsh-plugin-trim

DSH 插件成本审计与兼容性体检：哪个插件常驻贵、压缩链路是否打架、关掉之后实测省了多少。

只读扫描，先出草稿；`confirm` 只是提案标记，宿主审批 `allowed-once` 才写入；应用前写快照，负收益可一键回滚。

## 安装

```bash
npm i dsh-plugin-trim
```

装完打开 **设置 → 插件体检**；若入口没有出现，重启 DSH 并确认当前工作区已安装该依赖。

## 它能做什么

- **四维结论**：加载 / 兼容 / 上下文 / 压缩链路，给状态与可下钻证据，不压成 0–100 健康分。
- **上下文成本**：可归属 token（字符估算）按插件与类别归因；未归属单独标出。
- **压缩链路**：只读识别后端、工具结果裁剪、图像卸载、`/compact` 与阈值控制面；双后端、缺后端、阈值冲突告警，活跃后端受保护。
- **静态能力面**：shell / 文件写入 / 网络 / MCP / `!!js`，按工具名与 patch 哨兵推断，不是安全审计。
- **应用后实测收益**：应用前记录基线，重启后下一次体检结算差值；同窗口其他变化标“仅供参考”。
- **体检历史**：10 分钟节流、最多 60 条；只存插件名与 token 计数等元数据。
- **一键复制报告**：结论、上下文、压缩链路、能力面、兼容发现与实测收益导出为 Markdown。

## 工具

| 工具 | 读写 | 说明 |
|---|---|---|
| `trim_scan_plugins` | 只读 | 插件清单、上下文成本、使用统计、去重组、兼容性摘要 |
| `trim_analyze_compatibility` | 只读 | 兼容性矩阵：插件↔插件、插件↔DSH/Node/平台、Profile/工作区漂移 |
| `trim_suggest_profile` | 只写本地草稿 | 按当前任务生成 keep/enable/disable/review 建议与证据 |
| `trim_apply_profile` | 修改 profile | 提案 + 宿主审批 `allowed-once` 后应用低风险项 |
| `trim_rollback_profile` | 修改 profile | 宿主审批后恢复上一次应用 |

## 安全边界

- 默认只建议，不自动禁用。
- `trim_apply_profile` 必须 `confirm: true`，但默认还要宿主审批返回 `allowed-once` 才写入；`confirm` 只是提案标记。
- `trim_rollback_profile` 始终需要宿主审批。
- 只应用 `risk: low`、非受保护的 disable/enable 项；核心、管理、preset、固定项永不改。
- 版本豁免、插件升级、patch 编辑只报告，不自动执行。
- Web API 需要 DSH 连接认证、同源请求和 `x-dsh-trim-client: 1` 请求头；不提供跨站 CORS。
- 只读分析不执行 `!!js`、不 import 未加载插件、不联网；数据写在 `$DSH_HOME/experience-optimizer/`（`0700`/`0600`）。

## 兼容性

- DSH `>=0.2.2-rc.1 <0.3.0`，Node `>=20`。
- 兼容性规则与误报边界见 [docs/compatibility.md](../../docs/compatibility.md)。
- 许可证：MIT。

## 链接

- 源码与问题：<https://github.com/Starlit-Sky-code/dsh-plugin-trim>
- 安全：<https://github.com/Starlit-Sky-code/dsh-plugin-trim/blob/main/SECURITY.md>
