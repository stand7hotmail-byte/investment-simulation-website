# Portfolio Strategy & Asset Weights Synchronization Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Unify asset allocation presets and simulation strategies into a single synchronized system where selecting a strategy immediately updates asset sliders, and manual slider adjustments switch strategy to manual.

**Architecture:** Remove redundant preset buttons from `AssetEditor`. In `useSimulation`, introduce automated allocation application: when a strategy is selected or asset parameters change while a strategy is active, compute and set `assets[].weight` directly. When any asset weight is manually edited, revert `strategyId` to `undefined` ("手動入力").

**Tech Stack:** Next.js, React 19, TypeScript, Vitest.

**Spec:** User agreed on "案1（完全同期）": Eliminate confusing duplicate presets; unify under strategy selection with two-way sync between strategy dropdown and asset sliders.

## Global Constraints
- Clean responsive layout for both PC and mobile viewports.
- No discrepancy between asset slider UI values and simulation execution weights.
- Maintain existing test coverage (13 tests pass, add new tests for synchronization logic).

## Review Focus
1. Switching to a strategy updates `assets` weights and total weights sum to 100%.
2. Manually moving an asset slider resets `strategyId` to `undefined` ("手動入力").
3. Changing asset expectedReturn or volatility while a strategy (like Risk Parity) is active recalculates asset weights.
4. "初期状態に戻す" in AssetEditor resets assets and returns strategy to manual or default.
5. API failure fallback: if `/api/strategy/allocate` fails, gracefully fallback without breaking UI.

---

### Task 1: Add Unit Tests for Strategy & Weight Synchronization Logic

**Files:**
- Test: `frontend/tests/strategy-sync.test.ts`
- Consumes: `frontend/src/lib/defaults.ts`, `frontend/src/lib/types.ts`
- Produces: Test suite validating synchronization behavior and state transitions.

- [ ] **Step 1: Write test suite for weight sync and strategy state transitions**
- [ ] **Step 2: Run test suite to verify tests pass or check dependencies**
- [ ] **Step 3: Commit**

### Task 2: Implement Synchronization in `useSimulation` Hook and Update `AssetEditor`

**Files:**
- Modify: `frontend/src/hooks/useSimulation.ts`
- Modify: `frontend/src/components/AssetEditor.tsx`
- Modify: `frontend/src/app/page.tsx`

- [ ] **Step 1: Update `AssetEditor` to remove redundant presets** (remove "均等配分", "リスクパリティ", "株式重視", keep "初期状態に戻す" button).
- [ ] **Step 2: Update `useSimulation` hook with two-way sync**
  - Add `applyStrategy(strategyId)` or trigger allocate on strategy change and apply weights to `setAssets`.
  - When `setAssets` is called from manual slider/input edits, clear `strategyId`.
- [ ] **Step 3: Run Vitest and Next.js build to verify everything compiles and passes**
- [ ] **Step 4: Commit**

### Task 3: Verification & Integration Test

- [ ] **Step 1: Run full test suite with `npm test`**
- [ ] **Step 2: Verify live dev server behavior**
- [ ] **Step 3: Commit and summarize**
