import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { marked } from "marked";

const COLUMNS_DIR = path.join(process.cwd(), "content", "columns");

// marked はデフォルトで HTML をサニタイズしないが、
// 現在のマークダウン内容は見出し/テーブル/画像のみなので安全です。
// 将来的に HTML が含まれるようになる場合は DOMPurify などでサニタイズしてください。
marked.setOptions({
  sanitize: true,
});

export interface ColumnPost {
  slug: string;
  title: string;
  date: string;
  description: string;
  contentHtml?: string;
}

export function getAllColumns(): ColumnPost[] {
  if (!fs.existsSync(COLUMNS_DIR)) {
    return [];
  }
  const fileNames = fs.readdirSync(COLUMNS_DIR).filter((f) => f.endsWith(".md"));

  const posts = fileNames.map((fileName) => {
    const slug = fileName.replace(/\.md$/, "");
    const fullPath = path.join(COLUMNS_DIR, fileName);
    const fileContents = fs.readFileSync(fullPath, "utf-8");
    const { data } = matter(fileContents);

    return {
      slug,
      title: (data.title as string) || slug,
      date: (data.date as string) || "",
      description: (data.description as string) || "",
    };
  });

  return posts.sort((a, b) => (a.date < b.date ? 1 : -1));
}

export async function getColumnBySlug(slug: string): Promise<ColumnPost | null> {
  const fullPath = path.join(COLUMNS_DIR, `${slug}.md`);
  if (!fs.existsSync(fullPath)) {
    return null;
  }
  const fileContents = fs.readFileSync(fullPath, "utf-8");
  const { data, content } = matter(fileContents);
  const contentHtml = await marked.parse(content);

  return {
    slug,
    title: (data.title as string) || slug,
    date: (data.date as string) || "",
    description: (data.description as string) || "",
    contentHtml,
  };
}