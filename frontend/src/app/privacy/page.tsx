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
        <p>本サイトでは第三者配信の広告サービス（Google AdSense）を利用しています。広告配信事業者は、ユーザーの興味に応じた広告を表示するために Cookie を使用することがあります。広告表示には Cookie を含む技術を用い、ユーザーの同意に基づいて配信を行っています。同意はブラウザのローカルストレージに記録され、同意しない場合は広告は表示されません。Cookie を無効にする設定はお使いのブラウザから行えます。</p>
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