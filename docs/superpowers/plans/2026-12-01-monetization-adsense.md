# AdSense・アフィリエイト導入 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 既存の投資シミュレーションサイトに AdSense 広告スクリプトとアフィリエイト導線（PR表記付き）・プライバシーポリシーを追加し、収益化の基盤を整える。

**Architecture:** 設定は `frontend/src/lib/` に定数として集約し、UI は既存の App Router ページに最小限の挿入のみ行う。広告は auto ads 前提（スクリプト挿入のみ、手動枠なし）。アフィリエイトは ASP 未取得でも空設定でビルドが通る構造にする。

**Tech Stack:** Next.js 16 (App Router) / React 19 / TypeScript / Vitest

**Spec:** `docs/superpowers/specs/2026-12-01-monetization-adsense-design.md`

## Global Constraints

- 広告は auto ads 前提。手動広告枠（`<ins>`）は作らない。
- アフィリエイトリンクには必ず PR 表記と `rel="sponsored"` を付ける（ステマ規制対応）。
- ツール自体は無料のまま。有料化・ログイン・DB 追加は行わない。
- `ca-pub-` ID と ASP エントリは未取得のため、定数・配列は空/プレースホルダでコミットする。
- 既存の免責（`page.tsx` の `panel-info`）は変更しない。

## Review Focus

- AdSense スクリプトが SSR/ビルドを壊さないこと → Task 1 の `npm run build` で確認。
- PR 表記が必ず描画されること（ステマ規制）→ Task 2 の `renderToString` テストで確認。
- アフィリエイトリンクの `rel="sponsored"` → Task 2 のテストで確認。
- プライバシーポリシーが実際に到達可能であること → Task 4 でフッターからリンク。

---

### Task 1: AdSense スクリプト挿入

**Files:**
- Create: `frontend/src/lib/adsense.ts`
- Modify: `frontend/src/app/layout.tsx`

**Interfaces:**
- Consumes: なし
- Produces: `ADSENSE_CLIENT_ID: string`（Task 4 では未使用。将来の広告枠追加時に使う）

- [ ] **Step 1: 定数ファイルを作成**

`frontend/src/lib/adsense.ts`:
```ts
// AdSense 発行ID。審査承認後に実際の値へ置き換える。
export const ADSENSE_CLIENT_ID = "ca-pub-XXXXXXXXXXXXXXXX";
```

- [ ] **Step 2: `layout.tsx` にスクリプトを追加**

`next/script` の `Script` を import し、`<Analytics />` の前に追加:
```tsx
<Script
  id="adsense"
  src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT_ID}`}
  strategy="afterInteractive"
  crossOrigin="anonymous"
/>
```

- [ ] **Step 3: ビルドで検証**

Run: `cd frontend && npm run build`
Expected: ビルド成功（エラーなし）

- [ ] **Step 4: コミット**

```bash
git add frontend/src/lib/adsense.ts frontend/src/app/layout.tsx
git commit -m "feat: load adsense script"
```

### Task 2: アフィリエイト設定と AffiliateLink コンポーネント

**Files:**
- Create: `frontend/vitest.config.ts`
- Create: `frontend/src/lib/affiliate.ts`
- Create: `frontend/src/components/AffiliateLink.tsx`
- Test: `frontend/src/components/AffiliateLink.test.tsx`

**Interfaces:**
- Consumes: なし
- Produces:
  - `AffiliateEntry`（`{ id: string; label: string; href: string; description: string }`）
  - `AFFILIATE_ENTRIES: AffiliateEntry[]`（空配列で開始）
  - `AffiliateLink({ entry }: { entry: AffiliateEntry })`（React コンポーネント、フック不使用）

- [ ] **Step 1: Vitest 設定を作成**

`frontend/vitest.config.ts`（`@/` エイリアスを tsconfig に合わせる）:
```ts
import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  test: { environment: "node" },
});
```

- [ ] **Step 2: 失敗するテストを書く**

`frontend/src/components/AffiliateLink.test.tsx`:
```tsx
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AffiliateLink } from "@/components/AffiliateLink";

const entry = { id: "test", label: "テスト証券", href: "https://example.com", description: "テスト" };

describe("AffiliateLink", () => {
  it("PR表記とrel=sponsoredで描画する", () => {
    const html = renderToString(<AffiliateLink entry={entry} />);
    expect(html).toContain("PR");
    expect(html).toContain("テスト証券");
    expect(html).toContain('rel="sponsored');
    expect(html).toContain('href="https://example.com"');
  });
});
```

- [ ] **Step 3: テストが失敗することを確認**

Run: `cd frontend && npm test`
Expected: FAIL（`AffiliateLink` が未定義）

- [ ] **Step 4: 設定とコンポーネントを実装**

`frontend/src/lib/affiliate.ts`:
```ts
export type AffiliateEntry = {
  id: string;
  label: string;
  href: string;
  description: string;
};

// ASP 取得後にエントリを追加する。空の間は UI に何も表示しない。
export const AFFILIATE_ENTRIES: AffiliateEntry[] = [];
```

`frontend/src/components/AffiliateLink.tsx`（フック不使用。`renderToString` でテスト可能にする）:
```tsx
import type { AffiliateEntry } from "@/lib/affiliate";

export function AffiliateLink({ entry }: { entry: AffiliateEntry }) {
  return (
    <a
      href={entry.href}
      target="_blank"
      rel="sponsored noopener"
      style={{ color: "var(--accent)", textDecoration: "none", fontWeight: 600 }}
    >
      <span
        style={{
          fontSize: "0.7rem",
          background: "#fef3c7",
          color: "#92400e",
          borderRadius: "3px",
          padding: "1px 5px",
          marginRight: "6px",
        }}
      >
        PR
      </span>
      {entry.label}
    </a>
  );
}
```

- [ ] **Step 5: テストが通ることを確認**

Run: `cd frontend && npm test`
Expected: PASS

- [ ] **Step 6: コミット**

```bash
git add frontend/vitest.config.ts frontend/src/lib/affiliate.ts frontend/src/components/AffiliateLink.tsx frontend/src/components/AffiliateLink.test.tsx
git commit -m "feat: add affiliate link component with PR label"
```

### Task 3: プライバシーポリシーページ

**Files:**
- Create: `frontend/src/app/privacy/page.tsx`

**Interfaces:**
- Consumes: なし
- Produces: `/privacy` ルート（Task 4 でフッターからリンク）

- [ ] **Step 1: ページを作成**

`frontend/src/app/privacy/page.tsx`（既存の `columns/[slug]/page.tsx` のスタイルに合わせ、`page` / `card` クラスを使う）:
```tsx
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "プライバシーポリシー | 投資ポートフォリオ シミュレーション",
};

export default function PrivacyPage() {
  return (
    <main className="page" style={{ maxWidth: "800px" }}>
      <article className="card" style={{ padding: "32px 24px" }}>
        <h1 style={{ fontSize: "1.5rem", marginBottom: "20px" }}>プライバシーポリシー</h1>
        <p>本サイト（投資ポートフォリオ シミュレーション）における個人情報の取り扱いについて定めます。</p>
        <h2>広告配信について</h2>
        <p>本サイトでは第三者配信の広告サービス（Google AdSense）を利用しています。広告配信事業者は、ユーザーの興味に応じた広告を表示するために Cookie を使用することがあります。Cookie を無効にする設定はお使いのブラウザから行えます。</p>
        <h2>アクセス解析について</h2>
        <p>本サイトでは Vercel Analytics によるアクセス解析を利用しています。個人を特定する情報は収集しません。</p>
        <h2>免責事項</h2>
        <p>本サイトは教育目的のシミュレーションであり、投資判断助言ではありません。掲載内容・広告リンクの利用により生じたいかなる損害についても責任を負いかねます。</p>
        <h2>お問い合わせ</h2>
        <p>本ポリシーに関するお問い合わせは、サイト運営者までご連絡ください。</p>
      </article>
    </main>
  );
}
```

- [ ] **Step 2: ビルドで検証**

Run: `cd frontend && npm run build`
Expected: ビルド成功

- [ ] **Step 3: コミット**

```bash
git add frontend/src/app/privacy/page.tsx
git commit -m "feat: add privacy policy page"
```

### Task 4: 配置（結果直後のアフィリエイト導線とフッターリンク）

**Files:**
- Modify: `frontend/src/app/page.tsx`

**Interfaces:**
- Consumes: `AFFILIATE_ENTRIES`（Task 2）、`/privacy` ルート（Task 3）
- Produces: なし

- [ ] **Step 1: アフィリエイトセクションを挿入**

`page.tsx` の `SimulationResults` を描画しているフラグメント内、その直後に追加:
```tsx
{AFFILIATE_ENTRIES.length > 0 && (
  <section className="card" style={{ marginTop: "16px", padding: "16px" }}>
    <h2 style={{ fontSize: "1rem", margin: "0 0 8px" }}>関連する証券口座・投資サービス</h2>
    {AFFILIATE_ENTRIES.map((entry) => (
      <div key={entry.id} style={{ marginBottom: "8px" }}>
        <AffiliateLink entry={entry} />
        <span style={{ color: "var(--muted)", fontSize: "0.8rem", marginLeft: "8px" }}>
          {entry.description}
        </span>
      </div>
    ))}
  </section>
)}
```
import を追加: `import { AFFILIATE_ENTRIES } from "@/lib/affiliate";` と `import { AffiliateLink } from "@/components/AffiliateLink";`

- [ ] **Step 2: フッターにプライバシーポリシーリンクを追加**

`page.tsx` の `<footer>` 内、既存の `投資コラム一覧を見る →` リンクの横に追加:
```tsx
{" ・ "}
<Link href="/privacy" style={{ color: "var(--accent)", textDecoration: "none" }}>
  プライバシーポリシー
</Link>
```

- [ ] **Step 3: テストとビルドで検証**

Run: `cd frontend && npm test && npm run build`
Expected: テスト PASS、ビルド成功

- [ ] **Step 4: コミット**

```bash
git add frontend/src/app/page.tsx
git commit -m "feat: place affiliate links and privacy link"
```