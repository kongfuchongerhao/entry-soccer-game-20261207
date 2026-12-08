# gate3-preflight --pre-review 完整输出（review_round 2）

- 命令：`node gate3-preflight.mjs . --pre-review`（总部仓 `muse-fleet-hq/skills/scripts/gate3-preflight.mjs`）
- 运行时间：2026-12-08 11:54 JST / 10:54 CST（`checked_at: 2026-12-08T02:54:49.526Z`）
- 运行状态：补件进仓前、提交前，工作树含 `SCORECARD.md` + `COST_BREAKDOWN.md`，`HEAD = 3a5dfc3`（与 SCORECARD `submission_commit` 一致）
- 退出码：`exit 1`，唯一失败 `BUDGET_EXCEEDED`（其余全过）；预算豁免待 Pi 在 round 2 送审时裁定。未改数字、未动预算帽。

```json
{
  "ok": false,
  "checked_at": "2026-12-08T02:54:49.526Z",
  "repo_dir": "/home/hatch/workspace/goals/muse/hidden_files/repos/entry-soccer-game-20261207-r2",
  "submission_commit": "3a5dfc3",
  "review_round": "2",
  "our_local_score": "25/25 headless tests PASS; dossier build exit 0, 2 runs byte-identical (sha256 2116f2fe…); kit check 4 passed / 1 failed (transcripts_present, expected pre-bundle) / 16 skipped",
  "token_cost_usd": "3.50",
  "tiebreak_size_enforced": false,
  "total_files": 22,
  "total_bytes": 403171,
  "failures": [
    "BUDGET_EXCEEDED: token_cost_usd ($3.50) > budget_cap_usd ($0.25)"
  ],
  "warnings": [
    "LARGE_SOURCE_FILE: vendor/makefun-game.ts is 56282B (>15000B); split by responsibility for cleaner dossier outline"
  ]
}
```

- 警告说明：`vendor/makefun-game.ts` 为 kit 原样文件，必须 verbatim，不可拆（同 round 1）。
- 说明：本输出生成时 `GATE3_PREFLIGHT.md` 本文件尚未写入工作树，故 `total_files` 计 22；补件提交后以本文件为准，三项补件齐全。
