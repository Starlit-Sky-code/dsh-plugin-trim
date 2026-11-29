# 发布历史（已合并）

2026-11-29 把 `v0.3.1`–`v0.5.9` 的 20 个 tag 与 Release 合并为一次 `v0.5.11` 发布：
仓库在 20 天里发了 28 个版本，Release 页面的碎版本曲线会把“维护活跃”读成“发布失控”，
而 npm 上这些版本不可撤销、代码历史也保留在提交里。

合并只发生在 **git tag / GitHub Release** 层：

- npm 上 `0.3.0`–`0.5.9` 仍然存在且可安装（npm 不允许删除已发布版本）。
- 详细变更仍保留在 [`CHANGELOG.md`](../CHANGELOG.md)。
- 需要找回某个旧 tag 时，按下表在对应 commit 上重新打 tag 即可：

```bash
git tag -a v0.5.3 <commit> -m "v0.5.3"
git push origin v0.5.3
```

## 映射表

| tag | commit | 日期 | 提交标题 |
|---|---|---|---|
| `v0.3.1` | `cb4c5f8027` | 2026-11-20 | feat: adopt AGPL-3.0 and expand the web console |
| `v0.3.2` | `2575587a70` | 2026-11-21 | feat: make disable suggestions evidence-first |
| `v0.3.4` | `fcbb30341a` | 2026-11-21 | feat: add tutorial and settings pages, localize UI |
| `v0.3.5` | `a470222ef0` | 2026-11-21 | feat: add onboarding, English UI, about page, and UI polish |
| `v0.3.6` | `aafed60bab` | 2026-11-21 | feat: add collapsible cards, layout controls, and About hero |
| `v0.3.7` | `9e972474bc` | 2026-11-21 | feat: refine two-column content, add update check and install guide |
| `v0.3.8` | `4fb18c6faa` | 2026-11-21 | release: v0.3.8 |
| `v0.3.9` | `7bf3ca4ab7` | 2026-11-21 | release: v0.3.9 |
| `v0.3.10` | `717f3ca18a` | 2026-11-22 | release: v0.3.10 security and stability |
| `v0.4.0` | `ebdde0652c` | 2026-11-22 | release: v0.4.0 freeze workflow recipe |
| `v0.5.0` | `a72adb7474` | 2026-11-22 | feat: add checkup verdict and compaction stack audit |
| `v0.5.1` | `a5f5767007` | 2026-11-22 | feat: add apply verification and capability surface |
| `v0.5.2` | `c358c47488` | 2026-11-22 | feat: add checkup history sparkline and diff |
| `v0.5.3` | `963181cf09` | 2026-11-22 | feat: add category rollup, host baseline and report copy |
| `v0.5.4` | `96f089c62f` | 2026-11-22 | fix: optional peers, optional platform severity and real UI screenshots |
| `v0.5.5` | `d52d5d3a38` | 2026-11-22 | release: v0.5.5 install receipt and attribution |
| `v0.5.6` | `dceaaaed73` | 2026-11-22 | release: v0.5.6 one-click draft and i18n polish |
| `v0.5.7` | `f80e642507` | 2026-11-22 | release: v0.5.7 simple view, savings preview and effective backend |
| `v0.5.8` | `89faea4fc4` | 2026-11-22 | release: v0.5.8 context budget and sticky apply |
| `v0.5.9` | `331f139c83` | 2026-11-22 | release: v0.5.9 transition preview and strong selection |

## 关于 0.5.10

0.5.10 曾作为合并发布的版本号，但发布时 npm registry 反复返回 409（“previously
published / previously staged”）。该版本号后来在 registry 里出现（01:24 短暂发布，无对应
release），随后以 0.5.11 重新发布；仓库里没有 0.5.10 的 tag。安装请用 latest（0.5.11）。

## 保留的 tag

- `v0.1.0`、`v0.2.0`–`v0.2.7`：合并范围之前的历史，保留原样。
- `v0.5.11`：合并后的当前版本，tag 与 npm 版本一致。
