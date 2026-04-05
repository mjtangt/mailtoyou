import fs from "fs/promises";
import path from "path";
import matter from "gray-matter";
import { remark } from "remark";
import remarkHtml from "remark-html";
import remarkGfm from "remark-gfm";
import type { Lang } from "../app/[lang]/strings";

const BLOG_DIR = path.join(process.cwd(), "content", "blog");

export type BlogPostMeta = {
  slug: string;
  lang: Lang;
  title: string;
  description: string;
  date: string;
  tags: string[];
  readingTime: number;
};

export type BlogPost = BlogPostMeta & {
  contentHtml: string;
};

type FrontMatter = {
  title: string;
  description: string;
  date: string;
  tags?: string[];
  slug?: string;
};

function isValidFrontMatter(data: Record<string, unknown>): data is FrontMatter {
  return (
    typeof data.title === "string" &&
    typeof data.description === "string" &&
    typeof data.date === "string"
  );
}

function estimateReadingTime(content: string): number {
  const words = content.replace(/<[^>]*>/g, '').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

async function getMarkdownFiles(dir: string): Promise<string[]> {
  try {
    const entries = (await fs.readdir(dir, { withFileTypes: true })) as import("fs").Dirent[];
    return entries
      .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
      .map((entry) => entry.name);
  } catch {
    return [];
  }
}

export async function getAllPosts(lang: Lang): Promise<BlogPostMeta[]> {
  const langDir = path.join(BLOG_DIR, lang);
  const files = await getMarkdownFiles(langDir);

  const posts: BlogPostMeta[] = (await Promise.all(
    files.map(async (fileName: string) => {
      const fullPath = path.join(langDir, fileName);
      const file = await fs.readFile(fullPath, "utf8");
      const { data, content } = matter(file);
      if (!isValidFrontMatter(data)) {
        console.warn(`Invalid frontmatter in ${fileName}, skipping`);
        return null;
      }
      const frontMatter = data;
      const slug = frontMatter.slug || fileName.replace(/\.md$/, "");

      return {
        slug,
        lang,
        title: frontMatter.title,
        description: frontMatter.description,
        date: frontMatter.date,
        tags: frontMatter.tags ?? [],
        readingTime: estimateReadingTime(content)
      } satisfies BlogPostMeta;
    })
  )).filter((post): post is BlogPostMeta => post !== null);

  return posts.sort((a, b) => (a.date < b.date ? 1 : -1));
}

export async function getPostBySlug(lang: Lang, slug: string): Promise<BlogPost | null> {
  const langDir = path.join(BLOG_DIR, lang);
  const filePath = path.join(langDir, `${slug}.md`);

  try {
    const file = await fs.readFile(filePath, "utf8");
    const { data, content } = matter(file);
    if (!isValidFrontMatter(data)) return null;
    const frontMatter = data;
    const processed = await remark().use(remarkGfm).use(remarkHtml).process(content);
    const contentHtml = processed.toString();

    return {
      slug: frontMatter.slug || slug,
      lang,
      title: frontMatter.title,
      description: frontMatter.description,
      date: frontMatter.date,
      tags: frontMatter.tags ?? [],
      readingTime: estimateReadingTime(content),
      contentHtml
    };
  } catch {
    return null;
  }
}
