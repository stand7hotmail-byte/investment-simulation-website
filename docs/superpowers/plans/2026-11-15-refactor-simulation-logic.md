# [Refactor Simulation Logic] Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Separate UI and simulation logic to improve maintainability and testability.

**Architecture:**
1. Create `frontend/src/hooks/useSimulation.ts` to manage simulation state and API interaction.
2. Decompose `frontend/src/app/page.tsx` into smaller components (`PortfolioSummary.tsx`, `SimulationResults.tsx`).
3. Update `page.tsx` to use the hook and new components.

**Tech Stack:** React, Next.js, TypeScript

**Spec:** The current state of `frontend/src/app/page.tsx`

---

## Global Constraints
- React/Next.js/TypeScript standards as currently used.
- No changes to existing API interfaces in `frontend/src/lib/api.ts` or `frontend/src/lib/types.ts`.

## Review Focus
1. State synchronization: Ensure the `useSimulation` hook correctly updates all simulation results (`portfolio`, `projection`, `monteCarlo`) when dependencies (`assets`, `correlations`, `settings`) change.
2. Loading state: The `busy` state must be correctly handled during asynchronous `run` operations.
3. Error handling: Ensure errors in `run` are captured and displayed to the user.
4. Component prop drilling: Minimize unnecessary passing of props by keeping state in `useSimulation`.
5. Component decomposition: Ensure the split components (`PortfolioSummary`, `SimulationResults`) are logically separated.

---

### Task 1: Create `useSimulation` Hook

**Files:**
- Create: `frontend/src/hooks/useSimulation.ts`

**Interfaces:**
- Produces: `useSimulation` hook, exporting state (`assets`, `correlations`, `settings`, `strategies`, `portfolio`, `projection`, `monteCarlo`, `busy`, `error`) and actions (`setAssets`, `setCorrelations`, `setSettings`, `run`).

- [ ] **Step 1: Create `frontend/src/hooks/useSimulation.ts` with logic moved from `page.tsx`**
- [ ] **Step 2: Commit**

### Task 2: Create UI Components

**Files:**
- Create: `frontend/src/components/PortfolioSummary.tsx`
- Create: `frontend/src/components/SimulationResults.tsx`

**Interfaces:**
- Consumes: `useSimulation` hook results.

- [ ] **Step 1: Create `PortfolioSummary.tsx` for Portfolio properties and asset contributions**
- [ ] **Step 2: Create `SimulationResults.tsx` for ScatterChart, ProjectionChart, MonteCarloChart, and HistogramChart sections**
- [ ] **Step 3: Commit**

### Task 3: Refactor `page.tsx`

**Files:**
- Modify: `frontend/src/app/page.tsx`

- [ ] **Step 1: Replace internal state & logic in `page.tsx` with `useSimulation` hook and render `PortfolioSummary` & `SimulationResults`**
- [ ] **Step 2: Verify application build & functionality**
- [ ] **Step 3: Commit**
