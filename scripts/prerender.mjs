import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const SITE_URL = 'https://splitbux.com';
const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.png`;
const BUILD_DATE = new Date().toISOString().slice(0, 10);

const root = process.cwd();
const distDir = path.join(root, 'dist');
const ssrDir = path.join(root, 'dist-ssr');
const ssrEntryUrl = pathToFileURL(path.join(ssrDir, 'entry-server.js')).href;

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function makeTitle(baseTitle) {
  const withSuffix = `${baseTitle} | Splitbux`;
  return withSuffix.length < 60 ? withSuffix : baseTitle;
}

function buildPersonJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: 'Nikshey Dhiman',
    jobTitle: 'Content Strategist and Web Builder',
    url: `${SITE_URL}/about`,
    email: 'niksheydhiman@gmail.com',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Delhi',
      addressCountry: 'IN',
    },
  };
}

function buildOrgJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Splitbux',
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}/pwa-512x512.png`,
    founder: {
      '@type': 'Person',
      name: 'Nikshey Dhiman',
      url: `${SITE_URL}/about`,
    },
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Delhi',
      addressCountry: 'IN',
    },
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      email: 'niksheydhiman@gmail.com',
    },
  };
}

function buildWebSiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Splitbux',
    url: `${SITE_URL}/`,
    inLanguage: 'en-IN',
  };
}

function buildSoftwareAppJsonLd(urlPath, description) {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Splitbux',
    applicationCategory: 'FinanceApplication',
    operatingSystem: 'Web, Android, iOS',
    url: `${SITE_URL}${urlPath}`,
    description,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'INR',
    },
  };
}

function buildBreadcrumbJsonLd(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}

function buildFaqJsonLd(faqs) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

function buildHeadTags(page) {
  const canonicalUrl = `${SITE_URL}${page.urlPath}`;
  const ogImage = page.ogImage ? `${SITE_URL}${page.ogImage}` : DEFAULT_OG_IMAGE;
  const lines = [
    `<title>${escapeHtml(page.title)}</title>`,
    `<meta name="description" content="${escapeHtml(page.description)}" />`,
    `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
  ];

  if (page.robots) {
    lines.push(`<meta name="robots" content="${escapeHtml(page.robots)}" />`);
  }

  lines.push(
    `<meta property="og:type" content="${page.ogType ?? 'website'}" />`,
    `<meta property="og:site_name" content="Splitbux" />`,
    `<meta property="og:locale" content="en_IN" />`,
    `<meta property="og:title" content="${escapeHtml(page.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(page.description)}" />`,
    `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`,
    `<meta property="og:image" content="${escapeHtml(ogImage)}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(page.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(page.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(ogImage)}" />`,
  );

  for (const schema of page.jsonLd ?? []) {
    lines.push(`<script type="application/ld+json">${JSON.stringify(schema)}</script>`);
  }

  return lines.join('\n    ');
}

function injectPageHtml(templateHtml, appHtml, page, analyticsToken) {
  // Strip baseline SEO tags from dist/index.html template so per-route metadata is exact and never duplicated
  let html = templateHtml
    .replace(/<html[^>]*>/i, '<html lang="en-IN">')
    .replace(/<title>[\s\S]*?<\/title>\s*/i, '')
    .replace(/<meta\s+name="description"[^>]*>\s*/gi, '')
    .replace(/<link\s+rel="canonical"[^>]*>\s*/gi, '')
    .replace(/<meta\s+property="og:[^"]+"[^>]*>\s*/gi, '')
    .replace(/<meta\s+name="twitter:[^"]+"[^>]*>\s*/gi, '')
    .replace(/<meta\s+name="robots"[^>]*>\s*/gi, '')
    .replace(/<script\s+type="application\/ld\+json">[\s\S]*?<\/script>\s*/gi, '');

  const headTags = buildHeadTags(page);
  html = html.replace('</head>', `    ${headTags}\n  </head>`);
  html = html.replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);

  if (analyticsToken) {
    const beacon = `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='${JSON.stringify({ token: analyticsToken })}'></script>`;
    html = html.replace('</body>', `    ${beacon}\n  </body>`);
  }

  return html;
}

function validateGeneratedPage(html, page) {
  const errors = [];

  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  if (!titleMatch || !titleMatch[1].trim()) {
    errors.push('missing <title>');
  } else if (titleMatch[1].trim().length >= 60) {
    errors.push(`<title> is ${titleMatch[1].trim().length} chars (must be < 60)`);
  }

  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
  if (!descMatch || !descMatch[1].trim()) {
    errors.push('missing <meta name="description">');
  } else if (descMatch[1].trim().length >= 160) {
    errors.push(`meta description is ${descMatch[1].trim().length} chars (must be < 160)`);
  }

  const canonicalMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i);
  if (!canonicalMatch || !canonicalMatch[1].startsWith(SITE_URL)) {
    errors.push('missing or invalid <link rel="canonical">');
  }

  const h1Matches = html.match(/<h1[\s>]/gi) ?? [];
  if (h1Matches.length === 0) {
    errors.push('missing <h1> element');
  } else if (h1Matches.length > 1) {
    errors.push(`expected single <h1>, found ${h1Matches.length}`);
  }

  if (errors.length > 0) {
    throw new Error(`Prerender validation failed for ${page.urlPath}: ${errors.join('; ')}`);
  }
}

async function writeRouteFile(outRelPath, html) {
  const fullPath = path.join(distDir, outRelPath);
  await fs.mkdir(path.dirname(fullPath), { recursive: true });
  await fs.writeFile(fullPath, html, 'utf8');
}

async function main() {
  const templateHtml = await fs.readFile(path.join(distDir, 'index.html'), 'utf8');
  const ssrMod = await import(ssrEntryUrl);
  const { render, getAllBlogPosts, BLOG_POSTS_PER_PAGE, LANDING_FAQS, BILL_SPLITTER_FAQS } = ssrMod;

  const posts = getAllBlogPosts();
  const totalBlogPages = Math.max(1, Math.ceil(posts.length / BLOG_POSTS_PER_PAGE));
  const analyticsToken =
    process.env.VITE_CF_ANALYTICS_TOKEN || process.env.CF_WEB_ANALYTICS_TOKEN || '';

  const pages = [
    {
      urlPath: '/',
      outFile: 'index.html',
      title: 'Splitbux — Track Solo. Split Smart. Zero Ads.',
      description:
        'Track personal spends in ₹ and split group bills with minimum transfers. Zero ads, zero SMS reading, zero loan upsells.',
      lastmod: BUILD_DATE,
      indexable: true,
      jsonLd: [
        buildOrgJsonLd(),
        buildWebSiteJsonLd(),
        buildSoftwareAppJsonLd(
          '/',
          'Track personal spends in ₹ and split group bills cleanly with zero ads.',
        ),
        buildFaqJsonLd(LANDING_FAQS),
      ],
    },
    {
      urlPath: '/tools/bill-splitter',
      outFile: 'tools/bill-splitter/index.html',
      title: 'Free Online Bill Splitter in ₹ | Splitbux',
      description:
        'Split group bills equally or unequally in ₹, calculate minimum transfers locally, and share state via URL hash.',
      lastmod: BUILD_DATE,
      indexable: true,
      jsonLd: [
        buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Bill Splitter', path: '/tools/bill-splitter' },
        ]),
        buildSoftwareAppJsonLd(
          '/tools/bill-splitter',
          'Client-side group bill splitter and minimum-transfer debt calculator in ₹.',
        ),
        buildFaqJsonLd(BILL_SPLITTER_FAQS),
      ],
    },
    {
      urlPath: '/blog',
      outFile: 'blog/index.html',
      title: 'Splitbux Blog — Bill Splitting & UPI Guides',
      description:
        'Practical guides on group trip splits, private UPI expense tracking without SMS permissions, and debt simplification.',
      lastmod: posts[0]?.updated ?? BUILD_DATE,
      indexable: true,
      jsonLd: [
        buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Blog', path: '/blog' },
        ]),
      ],
    },
    {
      urlPath: '/privacy',
      outFile: 'privacy/index.html',
      title: 'Privacy Policy (DPDP Act) | Splitbux',
      description:
        'Zero SMS reading, zero bank scraping, Supabase encryption in transit and at rest, and DPDP Act grievance details.',
      lastmod: BUILD_DATE,
      indexable: true,
      jsonLd: [
        buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Privacy Policy', path: '/privacy' },
        ]),
      ],
    },
    {
      urlPath: '/terms',
      outFile: 'terms/index.html',
      title: 'Terms of Service | Splitbux',
      description:
        'Terms of service for Splitbux personal expense tracker and group bill-splitting calculator.',
      lastmod: BUILD_DATE,
      indexable: true,
      jsonLd: [
        buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Terms of Service', path: '/terms' },
        ]),
      ],
    },
    {
      urlPath: '/about',
      outFile: 'about/index.html',
      title: 'About Splitbux — Built by Nikshey Dhiman',
      description:
        'Why Nikshey Dhiman built Splitbux in 2026: a zero-ad, privacy-first PWA for solo budgets and link-based group splits.',
      lastmod: BUILD_DATE,
      indexable: true,
      jsonLd: [
        buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'About', path: '/about' },
        ]),
        buildPersonJsonLd(),
      ],
    },
    {
      urlPath: '/contact',
      outFile: 'contact/index.html',
      title: 'Contact Splitbux — Support & DPDP Grievance',
      description:
        'Contact Splitbux for product support, feedback, or DPDP Act data erasure requests.',
      lastmod: BUILD_DATE,
      indexable: true,
      jsonLd: [
        buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Contact', path: '/contact' },
        ]),
      ],
    },
    // Non-indexable static app entry shells and 404
    {
      urlPath: '/app',
      outFile: 'app/index.html',
      title: 'Splitbux App — Personal & Group Expenses',
      description: 'Launch the Splitbux personal and group expense dashboard.',
      robots: 'noindex',
      indexable: false,
    },
    {
      urlPath: '/join',
      outFile: 'join/index.html',
      title: 'Join Group on Splitbux',
      description: 'Accept a Splitbux group invite link to track and split bills together.',
      robots: 'noindex, nofollow',
      indexable: false,
    },
    {
      urlPath: '/404',
      outFile: '404.html',
      title: 'Page Not Found (404) | Splitbux',
      description: 'The requested Splitbux page could not be found.',
      robots: 'noindex, nofollow',
      indexable: false,
    },
  ];

  for (let p = 2; p <= totalBlogPages; p += 1) {
    pages.push({
      urlPath: `/blog/page/${p}`,
      outFile: `blog/page/${p}/index.html`,
      title: `Splitbux Blog — Page ${p}`,
      description: `Page ${p} of Splitbux guides on personal expense tracking and group bill splitting.`,
      lastmod: posts[0]?.updated ?? BUILD_DATE,
      indexable: true,
      jsonLd: [
        buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Blog', path: '/blog' },
          { name: `Page ${p}`, path: `/blog/page/${p}` },
        ]),
      ],
    });
  }

  for (const post of posts) {
    pages.push({
      urlPath: `/blog/${post.slug}`,
      outFile: `blog/${post.slug}/index.html`,
      title: makeTitle(post.title),
      description: post.excerpt,
      ogType: 'article',
      ogImage: post.image,
      lastmod: post.updated || post.date,
      indexable: true,
      jsonLd: [
        buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Blog', path: '/blog' },
          { name: post.title, path: `/blog/${post.slug}` },
        ]),
        {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: post.title,
          description: post.excerpt,
          image: [`${SITE_URL}${post.image}`],
          datePublished: post.date,
          dateModified: post.updated || post.date,
          author: {
            '@type': 'Person',
            name: post.author,
            url: `${SITE_URL}/about`,
          },
          publisher: {
            '@type': 'Organization',
            name: 'Splitbux',
            logo: {
              '@type': 'ImageObject',
              url: `${SITE_URL}/pwa-512x512.png`,
            },
          },
          mainEntityOfPage: `${SITE_URL}/blog/${post.slug}`,
        },
      ],
    });
  }

  const seenTitles = new Map();
  const seenDescriptions = new Map();

  for (const page of pages) {
    const appHtml = render(page.urlPath);
    const fullHtml = injectPageHtml(templateHtml, appHtml, page, analyticsToken);
    validateGeneratedPage(fullHtml, page);

    if (seenTitles.has(page.title)) {
      throw new Error(
        `Duplicate <title> "${page.title}" on ${page.urlPath} and ${seenTitles.get(page.title)}`,
      );
    }
    seenTitles.set(page.title, page.urlPath);

    if (seenDescriptions.has(page.description)) {
      throw new Error(
        `Duplicate meta description on ${page.urlPath} and ${seenDescriptions.get(page.description)}`,
      );
    }
    seenDescriptions.set(page.description, page.urlPath);

    await writeRouteFile(page.outFile, fullHtml);
  }

  // Generate sitemap.xml (public indexable pages ONLY)
  const sitemapEntries = pages
    .filter((p) => p.indexable)
    .map(
      (p) => `  <url>
    <loc>${escapeXml(`${SITE_URL}${p.urlPath}`)}</loc>
    <lastmod>${escapeXml(p.lastmod ?? BUILD_DATE)}</lastmod>
  </url>`,
    )
    .join('\n');

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapEntries}
</urlset>
`;
  await fs.writeFile(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf8');

  // Generate robots.txt (Allow all, Sitemap line, do NOT disallow /app or /join so noindex is observable)
  const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`;
  await fs.writeFile(path.join(distDir, 'robots.txt'), robotsTxt, 'utf8');

  // Generate rss.xml
  const rssItems = posts
    .map(
      (post) => `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(`${SITE_URL}/blog/${post.slug}`)}</link>
      <guid isPermaLink="true">${escapeXml(`${SITE_URL}/blog/${post.slug}`)}</guid>
      <pubDate>${new Date(`${post.date}T00:00:00Z`).toUTCString()}</pubDate>
      <description>${escapeXml(post.excerpt)}</description>
    </item>`,
    )
    .join('\n');

  const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Splitbux Blog</title>
    <link>${SITE_URL}/blog</link>
    <description>Practical guides on personal expense tracking in ₹ and group bill splitting.</description>
    <language>en-in</language>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
${rssItems}
  </channel>
</rss>
`;
  await fs.writeFile(path.join(distDir, 'rss.xml'), rssXml, 'utf8');

  // Clean up temporary dist-ssr build folder
  await fs.rm(ssrDir, { recursive: true, force: true });

  console.log(`Prerendered ${pages.length} routes + sitemap.xml + robots.txt + rss.xml.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
