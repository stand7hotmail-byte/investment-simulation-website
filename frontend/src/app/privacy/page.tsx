import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "プライバシーポリシー | 投資ポートフォリオ シミュレーション",
};

export default function PrivacyPage() {
  return (
    <main className="page" style={{ maxWidth: "800px" }}>
      <article className="card" style={{ padding: "32px 24px" }}>
        <h1 style={{ fontSize: "1.5rem", marginBottom: "20px" }}>プライバシーポリシー</h1>
        <p>
          本サイト（投資ポートフォリオ シミュレーション）における個人情報の取り扱いおよび広告配信について定めます。
        </p>

        <h2>広告の配信について</h2>
        <p>
          本サイトでは、第三者配信の広告サービス「Google AdSense」を利用しています。広告配信事業者は、ユーザーの興味に応じた広告を表示するために Cookie を使用することがあります。
        </p>
        <p>
          Cookie を使用することで、本サイトや他のサイトへのアクセス情報に基づいた広告配信が可能になります。パーソナライズ広告を無効にする方法や、Google によるデータ使用の詳細は以下をご確認ください。
        </p>
        <ul style={{ paddingLeft: "20px", margin: "12px 0" }}>
          <li>
            <a
              href="https://policies.google.com/technologies/partner-sites"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "var(--accent)" }}
            >
              Google のサービスを使用するサイトやアプリから収集した情報の Google による使用
            </a>
          </li>
          <li>
            <a
              href="https://www.google.com/settings/ads"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "var(--accent)" }}
            >
              Google 広告設定（パーソナライズ広告の無効化）
            </a>
          </li>
        </ul>

        <h2>アクセス解析について</h2>
        <p>
          本サイトでは Vercel Analytics によるアクセス解析を利用しています。トラフィックデータは匿名で収集されており、個人を特定する情報は収集しません。
        </p>

        <h2>免責事項</h2>
        <p>
          本サイトに掲載されているシミュレーション結果および情報は、投資判断の助言を目的としたものではありません。過去のデータに基づく試算であり、将来の運用成果を保証するものではありません。投資に関する最終決定はご自身の判断で行ってください。掲載内容および広告リンク先によって生じたいかなる損害についても、当サイトは一切の責任を負いません。
        </p>

        <h2>運営者情報・お問い合わせ</h2>
        <p>サイト名: 投資ポートフォリオ シミュレーション</p>
        <p>運営者: stand</p>
        <p>
          お問い合わせ窓口:{" "}
          <a
            href="https://github.com/stand7hotmail-byte/investment-simulation-website/issues"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: "var(--accent)" }}
          >
            GitHub Issues
          </a>
        </p>
      </article>
    </main>
  );
}
