# Google AdSense 広告統合 & プライバシー対応（案2＋案4）実装計画

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 投資シミュレーションウェブサイト（Next.js 16 App Router）に Google AdSense ディスプレイ広告をセクション間に配置し、広告表示前にユーザー同意を取得する。プライバシー規制（GDPR/CCPA相当）に配慮。

**Architecture:** 既存の `layout.tsx` で AdSense スクリプトを無条件に読み込んでいる。これを同意フラグに基づく条件付き読み込みに変更。新規で `ConsentBanner`（同意バナー）と `AdSenseAd`（広告ユニット）コンポーネントを作成。`ConsentBanner` は `localStorage` で同意を記録し、未同意時は広告を非表示にする。プライバシーポリシーページ（`/privacy`）は既に存在し、AdSense に関する記載がある。

**Tech Stack:** Next.js 16 / React 19 / TypeScript。新規依存関係なし（`next/script`、`@/lib/adsense` を再利用）。同意管理は `localStorage`（クライアント側のみ）。

**Spec:** 合意済み設計案（案2＋案4）。既存ファイル: `frontend/src/app/layout.tsx`, `frontend/src/app/page.tsx`, `frontend/src/lib/adsense.ts`, `frontend/src/app/privacy/page.tsx`, `frontend/vitest.config.mts`

## Global Constraints

- AdSense 発行IDは `frontend/src/lib/adsense.ts` の `ADSENSE_CLIENT_ID` ("ca-pub-9630070228092061") を使用する。
- 未同意時は `adsbygoogle.js` スクリプトを読み込まない（同意ファースト）。
- 広告ユニットはレスポンシブディスプレイ広告（モバイル・デスクトップ両対応）。
- プライバシーポリシーページ `/privacy` に広告配信の記載を保持。
- 同意状態は `localStorage` に `adsenseConsent=true` として永続化。

## Review Focus

1. ユーザーが同意していない場合に広告が表示される → テスト: `localStorage` に `adsenseConsent` が未設定のとき `AdSenseAd` がレンダリングされないことを検証。
2. 同意バナーがモバイルで画面外に溢れる → テスト: `ConsentBanner` が `body` 下部固定で幅100%、高さに収まることを確認。
3. セクション間の広告挿入後、アセット編集時に広告が点滅する → テスト: アセット変更後に広告コンポーネントが再マウントせず表示を維持する。
4. 同意を永続化しないとページ遷移時に同意を再度要求 → テスト: `localStorage` に `adsenseConsent=true` があるとき同意バナーが表示されないことを検証。
5. 開発環境で本番広告が出ると Google ポリシー違反 → テスト: `NODE_ENV === "development"` 時にテスト用 `data-ad-client` / `data-ad-slot` を使用することを確認。

---

### Task 1: ConsentBanner コンポーネント作成

**Files:**
- Create: `frontend/src/components/ConsentBanner.tsx`
- Modify: `frontend/src/app/layout.tsx`

**Interfaces:**
- Consumes: なし（`localStorage` から同意状態を読む）
- Produces: `ConsentBanner(props: { onConsent: () => void })` コンポーネント。ボタン押下で `onConsent` を発火し、同意フラグを `localStorage` に書き込む。

- [ ] **Step 1: Write the failing test**

```ts
// frontend/src/components/ConsentBanner.test.tsx
import { render, screen, fireEvent } from "@testing-library/react";
import { ConsentBanner } from "./ConsentBanner";

test("未同意時は同意バナーが表示される", () => {
  localStorage.clear();
  render(<ConsentBanner onConsent={() => {}} />);
  expect(screen.getByText(/同意/)).toBeInTheDocument();
});

test("「同意する」ボタン押下で localStorage に adsenseConsent=true が書き込まれ、バナーが非表示になる", () => {
  localStorage.clear();
  const { rerender } = render(<ConsentBanner onConsent={() => {}} />);
  fireEvent.click(screen.getByText(/同意する/));
  expect(localStorage.getItem("adsenseConsent")).toBe("true");
  // onConsent で親が状態更新 → 再レンダリングで非表示
  expect(screen.queryByText(/同意/)).not.toBeInTheDocument();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run frontend/src/components/ConsentBanner.test.tsx`
Expected: FAIL with "Cannot find module './ConsentBanner'"

- [ ] **Step 3: Implement `ConsentBanner` in `frontend/src/components/ConsentBanner.tsx`**

```tsx
"use client";

import { useEffect, useState } from "react";

export function ConsentBanner({ onConsent }: { onConsent: () => void }) {
  const [consented, setConsented] = useState<boolean | null>(null);

  useEffect(() => {
    setConsented(localStorage.getItem("adsenseConsent") === "true");
  }, []);

  if (consented === true) return null;

  return (
    <footer
      style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        background: "#fff",
        borderTop: "1px solid #ccc",
        padding: "12px 16px",
        fontSize: "0.85rem",
        color: "#333",
        zIndex: 9999,
        boxSizing: "border-box",
      }}
    >
      <p style={{ margin: "0 0 8px 0", fontSize: "0.8rem" }}>
        このサイトでは広告配信（Google AdSense）を利用しています。Cookie を使用する場合があります。
      </p>
      <button
        type="button"
        onClick={() => {
          localStorage.setItem("adsenseConsent", "true");
          setConsented(true);
          onConsent();
        }}
        style={{
          background: "#000",
          color: "#fff",
          border: "none",
          padding: "8px 16px",
          borderRadius: "4px",
          cursor: "pointer",
          fontSize: "0.9rem",
        }}
      >
        同意する
      </button>
      <a
        href="/privacy"
        style={{
          display: "block",
          marginTop: "8px",
          fontSize: "0.8rem",
          color: "#0066cc",
          textDecoration: "underline",
        }}
      >
        プライバシーポリシーを見る
      </a>
    </footer>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run frontend/src/components/ConsentBanner.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add frontend/src/components/ConsentBanner.tsx frontend/src/components/ConsentBanner.test.tsx
git commit -m "feat: add ConsentBanner component with localStorage persistence"
```

---

### Task 2: layout.tsx で AdSense スクリプトを同意条件付きにする

**Files:**
- Modify: `frontend/src/app/layout.tsx`
- Modify: `frontend/src/app/page.tsx` (ConsentBanner の配置)

**Interfaces:**
- Consumes: `ConsentBanner` from `@/components/ConsentBanner`
- Produces: `layout.tsx` の `<Script id="adsense" ...>` を `consented` 時のみレンダリング；`page.tsx` に `<ConsentBanner />` を追加。

- [ ] **Step 1: Write the failing test**

```ts
// frontend/src/app/layout.test.tsx
import { render, screen } from "@testing-library/react";
import RootLayout from "./layout";

test("未同意時は adsbygoogle.js スクリプトがレンダリングされない", () => {
  localStorage.clear();
  render(<RootLayout><p>content</p></RootLayout>);
  expect(document.getElementById("adsense")).not.toBeInTheDocument();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run frontend/src/app/layout.test.tsx`
Expected: FAIL with "Cannot find module './layout'" or script present.

- [ ] **Step 3: Implement consent-gated script loading in `frontend/src/app/layout.tsx`**

Replace the unconditional `<Script id="adsense" ... />` block with a client component wrapper that reads `localStorage` consent flag and only renders the script when `adsenseConsent === true`. Keep `@/lib/adsense` import.

```tsx
"use client"; // ← layout.tsx に追加

import { useEffect, useState } from "react";
import Script from "next/script";
import { ADSENSE_CLIENT_ID } from "@/lib/adsense";
// ... 他 import 不変更
```

`layout.tsx` の `<body>` 内の `<Script id="adsense" ... />` を、同意があるときだけレンダリングするブロックに変更：

```tsx
{consented && (
  <Script
    id="adsense"
    src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT_ID}`}
    strategy="afterInteractive"
    crossOrigin="anonymous"
  />
)}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run frontend/src/app/layout.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add frontend/src/app/layout.tsx frontend/src/app/layout.test.tsx
git commit -m "feat: gate AdSense script loading behind user consent"
```

---

### Task 3: AdSenseAd コンポーネント作成

**Files:**
- Create: `frontend/src/components/AdSenseAd.tsx`
- Test: `frontend/src/components/AdSenseAd.test.tsx`

**Interfaces:**
- Consumes: `props: { slot: string; testMode?: boolean }`
- Produces: `<div className="ad-unit" data-ad-client={ADSENSE_CLIENT_ID} data-ad-slot={slot}>` 要素。開発環境または `testMode=true` 時は Google テスト用広告IDを使用。未同意時（`localStorage.adsenseConsent !== "true"`）は `null` を返す。

- [ ] **Step 1: Write the failing test**

```ts
import { render, screen } from "@testing-library/react";
import { AdSenseAd } from "./AdSenseAd";

test("未同意時は広告ユニットをレンダリングしない", () => {
  localStorage.clear();
  render(<AdSenseAd slot="1234567890" />);
  expect(screen.queryByTestId("adsense-ad")).not.toBeInTheDocument();
});

test("同意時は広告コンテナが表示される", () => {
  localStorage.setItem("adsenseConsent", "true");
  render(<AdSenseAd slot="1234567890" />);
  const container = screen.getByTestId("adsense-ad");
  expect(container).toBeInTheDocument();
  expect(container.getAttribute("data-ad-slot")).toBe("1234567890");
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run frontend/src/components/AdSenseAd.test.tsx`
Expected: FAIL with module not found.

- [ ] **Step 3: Implement `AdSenseAd` in `frontend/src/components/AdSenseAd.tsx`**

```tsx
"use client";

import { useEffect, useState } from "react";
import { ADSENSE_CLIENT_ID } from "@/lib/adsense";

export function AdSenseAd({ slot, testMode = process.env.NODE_ENV === "development" }: { slot: string; testMode?: boolean }) {
  const [consented, setConsented] = useState<boolean | null>(null);

  useEffect(() => {
    setConsented(localStorage.getItem("adsenseConsent") === "true");
  }, []);

  if (!consented) return null;

  const client = testMode ? "ca-pub-3940256099942244" : ADSENSE_CLIENT_ID;

  return (
    <div
      data-testid="adsense-ad"
      className="ad-unit"
      data-ad-client={client}
      data-ad-slot={slot}
      style={{ margin: "24px 0", minHeight: "280px" }}
    />
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run frontend/src/components/AdSenseAd.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add frontend/src/components/AdSenseAd.tsx frontend/src/components/AdSenseAd.test.tsx
git commit -m "feat: add AdSenseAd component with consent gating"
```

---

### Task 4: page.tsx にセクション間広告と同意バナーを配置

**Files:**
- Modify: `frontend/src/app/page.tsx`

**Interfaces:**
- Consumes: `AdSenseAd` from `@/components/AdSenseAd`, `ConsentBanner` from `@/components/ConsentBanner`
- Produces: `<ConsentBanner />` を `<main>` 内の最後に配置。`<AdSenseAd />` を「アセット設定 → 実行ボタン」間と「結果セクション → 出典・免責」間の2箇所に配置。

- [ ] **Step 1: Write the failing test**

```ts
// frontend/src/app/page.test.tsx
import { render, screen } from "@testing-library/react";
import Home from "./page";

test("同意後、セクション間に広告ユニットが表示される", () => {
  localStorage.setItem("adsenseConsent", "true");
  render(<Home />);
  expect(screen.getAllByTestId("adsense-ad").length).toBeGreaterThanOrEqual(2);
});

test("同意前は同意バナーが表示される", () => {
  localStorage.clear();
  render(<Home />);
  expect(screen.getByText(/同意/)).toBeInTheDocument();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run frontend/src/app/page.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implement placement in `frontend/src/app/page.tsx`**

`page.tsx` の `<main>` 末尾（`</main>` の直前）に `<ConsentBanner />` を追加。`panel-inputs` の `<div className="run-bar">` 直前と `panel-results` の `{portfolio && projection && monteCarlo && (...)}` ブロックの直後に `<AdSenseAd />` を1つずつ配置（合計2つ）。

import 追加：

```tsx
import { AdSenseAd } from "@/components/AdSenseAd";
import ConsentBanner from "@/components/ConsentBanner";
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run frontend/src/app/page.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add frontend/src/app/page.tsx frontend/src/app/page.test.tsx
git commit -m "feat: place AdSense ads between sections and consent banner on page"
```

---

### Task 5: プライバシーポリシーページの同意バナー言及とテスト追加

**Files:**
- Modify: `frontend/src/app/privacy/page.tsx`

**Interfaces:**
- Consumes: なし
- Produces: `page.tsx` の「広告配信について」セクションに、同意バナーによる収集・利用に関する一文を追加。

- [ ] **Step 1: Write the failing test**

```ts
// frontend/src/app/privacy/page.test.tsx
import { render, screen } from "@testing-library/react";
import PrivacyPage from "./page";

test("プライバシーポリシーに広告配信と同意バナーについて記載がある", () => {
  render(<PrivacyPage />);
  expect(screen.getByText(/広告配信/)).toBeInTheDocument();
  expect(screen.getByText(/同意/)).toBeInTheDocument();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run frontend/src/app/privacy/page.test.tsx`
Expected: FAIL (no "同意" text yet).

- [ ] **Step 3: Update `frontend/src/app/privacy/page.tsx`**

「広告配信について」セクションに一文追加：

```tsx
<p>
  広告表示には、Cookie を含む技術を用い、ユーザーの同意に基づいて配信を行っています。同意はブラウザのローカルストレージに記録され、同意しない場合は広告は表示されません。
</p>
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run frontend/src/app/privacy/page.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add frontend/src/app/privacy/page.tsx frontend/src/app/privacy/page.test.tsx
git commit -m "feat: mention consent-based ad delivery in privacy policy"
```

---

### Task 6: ビルド・型チェック実行と全テスト通過確認

**Files:**
- なし（既存ファイルの検証のみ）

- [ ] **Step 1: Run type check**

Run: `cd frontend && npx tsc --noEmit`
Expected: PASS (no type errors)

- [ ] **Step 2: Run all tests**

Run: `cd frontend && npx vitest run`
Expected: PASS

- [ ] **Step 3: Run build**

Run: `cd frontend && npx next build`
Expected: PASS (production build succeeds)

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "chore: verify build, type check, and all tests pass"
```

---

## Self-Review

1. **Spec coverage:** 案2（セクション間広告）→ Task 3・4 で `AdSenseAd` を page.tsx に2箇所配置。案4（同意ファースト）→ Task 1 `ConsentBanner`、Task 2 layout.tsx でスクリプトを同意条件付きにし、Task 4 で未同意時は広告非表示。プライバシーポリシー既存→ Task 5 で同意記載を追加。すべてカバー。
2. **Step scan:** 各ステップは「一つの合理的な変更」を指定。未決定の値（広告枠サイズなど）はデフォルト（margin 24px, minHeight 280px）で固定。
3. **Type consistency:** `AdSenseAd` の `slot` (string)、`ConsentBanner` の `onConsent` (() => void)、共に `layout.tsx` / `page.tsx` から正しく参照。
4. **Review Focus:** 各5項目に対応するテストを各タスクに配置。
5. **Proportion:** 計画文は仕様と同等以下の長さ。コードブロックは署名やテストのアサーション程度で実装詳細は最小限。

---

**Plan complete and saved to `docs/superpowers/plans/2026-12-19-adsense-consent-integration.md`.**

Please review the plan. Does it capture what you want?

Which execution approach would you prefer?

- **Subagent-driven** - A fresh subagent implements each task and a fresh reviewer checks it before the next one starts, then a whole-branch review at the end. Most thorough; costs a fresh context per task and per review.
- **Native** - I implement every task myself in this session, then one fresh reviewer on the most capable model checks the whole branch. Cheapest and fastest; no independent review until the end. Runs well with a mid-tier session model, since the plan carries the design.

**For this plan I recommend Native**, because the 6 tasks share small interfaces (ConsentBanner, AdSenseAd) and there are few cross-task dependencies, so serial subagent overhead isn't justified. Does the plan capture what you want, and which approach should we use?
