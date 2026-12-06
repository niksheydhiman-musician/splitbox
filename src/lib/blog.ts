export interface BlogPost {
  title: string;
  slug: string;
  excerpt: string;
  date: string;
  updated: string;
  readTime: string;
  author: string;
  image: string;
  bodyMarkdown: string;
}

const rawFiles = import.meta.glob('../content/blogs/*.md', {
  query: '?raw',
  eager: true,
  import: 'default',
}) as Record<string, string>;

export function parseBlogMarkdown(raw: string): BlogPost {
  const normalized = raw.replace(/\r\n/g, '\n');
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) {
    throw new Error('Blog post is missing YAML frontmatter delimited by ---');
  }

  const [, frontmatterBlock, bodyMarkdown] = match;
  const fields: Record<string, string> = {};

  for (const line of frontmatterBlock.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const colonIndex = trimmed.indexOf(':');
    if (colonIndex === -1) continue;
    const key = trimmed.slice(0, colonIndex).trim();
    let val = trimmed.slice(colonIndex + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    fields[key] = val;
  }

  const required = ['title', 'slug', 'excerpt', 'date', 'updated', 'readTime', 'author', 'image'] as const;
  for (const key of required) {
    if (!fields[key]) {
      throw new Error(`Blog post frontmatter missing required field: ${key}`);
    }
  }

  return {
    title: fields.title,
    slug: fields.slug,
    excerpt: fields.excerpt,
    date: fields.date,
    updated: fields.updated,
    readTime: fields.readTime,
    author: fields.author,
    image: fields.image,
    bodyMarkdown: bodyMarkdown.trim(),
  };
}

const ALL_POSTS: BlogPost[] = Object.values(rawFiles)
  .map((raw) => parseBlogMarkdown(raw))
  .sort((a, b) => b.date.localeCompare(a.date));

export const BLOG_POSTS_PER_PAGE = 2;

export function getAllBlogPosts(): BlogPost[] {
  return ALL_POSTS;
}

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return ALL_POSTS.find((post) => post.slug === slug);
}

export function getRelatedBlogPosts(currentSlug: string, limit = 2): BlogPost[] {
  return ALL_POSTS.filter((post) => post.slug !== currentSlug).slice(0, limit);
}

export function getPaginatedBlogPosts(page = 1): {
  posts: BlogPost[];
  page: number;
  totalPages: number;
} {
  const totalPages = Math.max(1, Math.ceil(ALL_POSTS.length / BLOG_POSTS_PER_PAGE));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * BLOG_POSTS_PER_PAGE;
  return {
    posts: ALL_POSTS.slice(start, start + BLOG_POSTS_PER_PAGE),
    page: safePage,
    totalPages,
  };
}

export function formatBlogDate(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const dt = new Date(Date.UTC(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])));
  return dt.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
