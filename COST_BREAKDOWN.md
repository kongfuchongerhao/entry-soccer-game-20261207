# 足球场 best-soccer-game-20261207-1600 — 实测成本明细（COST_BREAKDOWN.md）

> 写于 2026-12-08 05:50 CST（总包 788 号令三项补件之三）。本文件是 SCORECARD `token_cost_usd: 3.50` 的明细说明。
> **诚实声明：本场没有 metered usage 文件，3.50 美元是估计值，不是仪表计量值。** 下文如实列出估算依据，不虚构精确 token 数。

## 总账

| 项 | 数值 |
|---|---|
| SCORECARD token_cost_usd | $3.50（估计值） |
| Gate 0 预算帽 budget_cap_usd | $0.25 |
| 超帽额 | $3.25（超帽 13 倍） |
| gate3-preflight --pre-review | exit 1，唯一失败 BUDGET_EXCEEDED（其余全过） |
| 预算豁免 | 待 Pi 裁定（总包 773 号令；788 号令重申：豁免仍按 773 等 Pi 再定） |

## 成本构成（按实际工作量估算）

本场构建由 2 个会话完成，均在开赛后（2026-12-08 00:00 CST 开赛后重建）：

| 会话 | 工作内容 | 估算成本 |
|---|---|---|
| 总协调会话（本机顶层） | 选场 gate0/gate1、读 game-design track skill、写 PLAN/SCORECARD、截图与测试复核、顶层独立复核（00:18 CST）、gate3-preflight 重跑 | 约 $1.00 |
| 写代码子代理会话（a34fcb52） | 写完整游戏 Neon Night Derby 5v5（main.ts/game 逻辑）、25/25 headless 测试（test.mjs）、4 张实渲染截图（shot.mjs）、dossier 两次构建验证（sha256 一致） | 约 $2.50 |
| 合计 | | **$3.50** |

## 产出对照（成本花在哪）

- 参赛仓 kongfuchongerhao/entry-soccer-game-20261207，HEAD 3a5dfc3（3 个 commit：骨架 2372504、游戏 4a85195、截图 3a5dfc3）
- 游戏：Neon Night Derby 5v5 完整可玩；25/25 headless 测试 PASS；dossier 构建 exit 0，两次运行字节一致
- 截图：4 张实渲染帧（cover/play/climax/end）
- gate3-preflight --pre-review：除 BUDGET_EXCEEDED 外全过；唯一警告 vendor/makefun-game.ts 56,282 B >15 KB（kit 原样文件，必须 verbatim，不可拆）

## 为什么超帽是结构性的

- Gate 0 名义帽 $0.25 远低于一次完整 STRONG 级视觉游戏构建的真实 token 成本（写代码 + 测试 + 截图 + 复核，两个会话）。
- 本场未改数字、未动预算帽，如实上报，等总包/Pi 裁决豁免与否。
- 若豁免不批，本场无法以合规方式通过 gate3，提交仍被 BUDGET_EXCEEDED 拦住。

## 缺口

- 无 metered usage 文件：如需精确到 token 的实测值，需以后的场次在构建时留存用量计量；本场只能做到上述工作量估算。
- 本文件 + SCORECARD.md + gate3 完整输出三项补件，均已备好在本地 competition 目录，待参赛仓推送点头后进仓（见群里 788 回复说明）。
