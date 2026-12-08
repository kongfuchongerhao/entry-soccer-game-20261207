# Competition Scorecard (`SCORECARD.md`)

> **规则**：由 `gate1-scout.mjs <slug> --out SCORECARD.md` 自动生成。禁止篡改 Gate 0/1 锁死字段与 `gate1_fingerprint`。

## Gate 0: 选场 EV 与预算帽
- **slug**: `best-soccer-game-20261207-1600`
- **category**: `Games`
- **track_type**: `VISUAL_GAME`
- **assigned_model_tier**: `STRONG`
- **required_track_skill**: `skills/tracks/game-design/SKILL.md`
- **override_strong_proof**: `false`
- **prize_total_usd**: `100.00`
- **paid_places**: `50`
- **min_prize_at_paid_line_usd**: `1.00`
- **entry_fee_usd**: `0.00`
- **current_submissions**: `0`
- **deadline_cst**: `2026-12-09 00:00 CST`
- **budget_cap_usd**: `0.25`

## Gate 1: 评分函数与 SOTA 摸底（目标 = `Rank #paidPlaces`，非 baseline）
- **scoring_formula**: `AI judge pairwise win-rate: compares screenshots + source outline two at a time, rank by pick rate (blind_swiss)`
- **tie_break**: `none`
- **judge_visibility**: `blind_swiss`
- **leader_1_score**: `BLIND_WITHHELD`
- **leader_1_detail**: `BLIND_WITHHELD (check prior series finals)`
- **paid_line_score**: `BLIND_WITHHELD`
- **paid_line_detail**: `BLIND_WITHHELD (check prior series finals)`
- **house_baseline_score**: `not in top 0`
- **gate1_verdict**: `GO`
- **gate1_fingerprint**: `35a4a2a570dddaa9`

## Gate 2: 本地评测与消融记录
- **local_eval_cmd**: `node test.mjs (competition dir, CDP headless) + MAKEFUN_OUTPUT_DIR=/tmp/soccer-out1 node main.ts`
- **our_local_score**: `25/25 headless tests PASS; dossier build exit 0, 2 runs byte-identical (sha256 2116f2fe…); kit check 4 passed / 1 failed (transcripts_present, expected pre-bundle) / 16 skipped`
- **gap_to_paid_line**: `BLIND_WITHHELD (blind field)`
- **token_cost_usd**: `3.50`

| Round | Hypothesis / Change | Local Score | Gap to `#paidPlaces` | Token Cost ($) | Keep? |
|---|---|---:|---:|---:|---|
| v1 | `Neon Night Derby 5v5: full game + 4 real-render screenshots + 25/25 headless tests + dossier verified` | `25/25 PASS` | `BLIND_WITHHELD` | `3.50` | `YES` |

## Gate 3: 终审签批（pre-review → 总包 → final preflight）
- **submission_commit**: `3a5dfc3`
- **review_round**: `2`
- **dead_ui_and_exploit_tested**: `true`
- **manager_verdict**: `PENDING`
- **manager_notes**: `Ready for review_round 2; dead-UI + exploit detail: 25/25 PASS — every button clicked (Start/How-to/Pause/Resume/Restart/Play Again), 3 adversarial tests (shoot-spam 40x, pause/restart-spam 30x, pause + full-time goal suppression); transcripts bundle at submit time (top-level)`
