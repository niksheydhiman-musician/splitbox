import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Calendar, Clock, Calculator, Rss } from 'lucide-react';
import { PublicShell } from '../components/PublicShell';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import { formatBlogDate, getBlogPostBySlug, getRelatedBlogPosts } from '../lib/blog';
import { NotFoundPage } from './NotFoundPage';

export function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();
  const post = slug ? getBlogPostBySlug(slug) : undefined;

  if (!post) {
    return <NotFoundPage />;
  }

  const relatedPosts = getRelatedBlogPosts(post.slug, 2);

  return (
    <PublicShell>
      <article className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <nav aria-label="Breadcrumb" className="text-xs font-semibold text-slate-600 flex flex-wrap items-center gap-2 mb-6">
          <Link to="/" className="hover:text-brand-700">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link to="/blog" className="hover:text-brand-700">
            Blog
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-slate-900 truncate max-w-[260px] sm:max-w-none">{post.title}</span>
        </nav>

        <header className="space-y-4 mb-8">
          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-brand-700" />
              Published {formatBlogDate(post.date)}
            </span>
            <span>Updated {formatBlogDate(post.updated)}</span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-brand-700" />
              {post.readTime}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 leading-tight">
            {post.title}
          </h1>

          <p className="text-lg text-slate-600 leading-relaxed">{post.excerpt}</p>
        </header>

        <div className="rounded-3xl overflow-hidden border border-slate-200 bg-slate-100 mb-8 shadow-xs">
          <img
            src={post.image}
            alt={post.title}
            width={1200}
            height={630}
            className="w-full h-auto aspect-[1200/630] object-cover"
          />
        </div>

        <MarkdownRenderer markdown={post.bodyMarkdown} />

        {/* Internal Product CTA */}
        <section className="mt-10 rounded-3xl bg-brand-900 text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <h2 className="text-xl font-extrabold">Try Splitbux on your next bill</h2>
            <p className="text-sm text-emerald-100 leading-relaxed">
              Calculate minimum transfers instantly or launch the full ad-free tracker.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link
              to="/tools/bill-splitter"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white text-brand-900 hover:bg-emerald-50 text-sm font-bold px-4 py-2.5 transition"
            >
              <Calculator className="w-4 h-4" />
              Bill Splitter
            </Link>
            <Link
              to="/app"
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-700 hover:bg-brand-600 border border-emerald-400/40 text-white text-sm font-bold px-4 py-2.5 transition"
            >
              Launch App
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>

        {/* Author Box */}
        <aside className="mt-8 rounded-3xl bg-white border border-slate-200 p-6 flex items-start gap-4">
          <img
            src="/images/founder-avatar.webp"
            alt={`${post.author} portrait`}
            width={64}
            height={64}
            className="w-14 h-14 rounded-2xl object-cover shrink-0"
          />
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider text-brand-700">Author</p>
            <h2 className="text-base font-extrabold text-slate-900">{post.author}</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Content strategist and web builder based in Delhi, India. Creator of Splitbux—a
              lightweight, zero-ads expense tracker and group bill splitter.{' '}
              <Link to="/about" className="font-semibold text-brand-700 hover:underline">
                Read the story
              </Link>
              .
            </p>
          </div>
        </aside>

        {/* Related Posts */}
        {relatedPosts.length > 0 && (
          <section className="mt-12 pt-8 border-t border-slate-200 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-extrabold text-slate-900">Related Guides</h2>
              <a
                href="/rss.xml"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-700 hover:underline"
              >
                <Rss className="w-3.5 h-3.5" />
                RSS Feed
              </a>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {relatedPosts.map((rel) => (
                <Link
                  key={rel.slug}
                  to={`/blog/${rel.slug}`}
                  className="rounded-2xl bg-white border border-slate-200 hover:border-brand-700 p-4 space-y-1.5 transition"
                >
                  <p className="text-xs font-semibold text-slate-600">{rel.readTime}</p>
                  <h3 className="text-base font-bold text-slate-900">{rel.title}</h3>
                  <p className="text-xs text-slate-600 line-clamp-2">{rel.excerpt}</p>
                </Link>
              ))}
            </div>
          </section>
        )}

        <div className="mt-8">
          <Link
            to="/blog"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 hover:text-brand-900"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to all articles
          </Link>
        </div>
      </article>
    </PublicShell>
  );
}
