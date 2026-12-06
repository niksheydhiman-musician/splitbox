import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Calendar, Clock, Rss } from 'lucide-react';
import { PublicShell } from '../components/PublicShell';
import { formatBlogDate, getPaginatedBlogPosts } from '../lib/blog';

export function BlogIndexPage() {
  const { page: pageParam } = useParams<{ page?: string }>();
  const parsedPage = pageParam ? Number.parseInt(pageParam, 10) : 1;
  const { posts, page, totalPages } = getPaginatedBlogPosts(
    Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1,
  );

  return (
    <PublicShell>
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
        <nav aria-label="Breadcrumb" className="text-xs font-semibold text-slate-600 flex items-center gap-2">
          <Link to="/" className="hover:text-brand-700">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-slate-900">Blog</span>
          {page > 1 && (
            <>
              <span aria-hidden="true">/</span>
              <span className="text-slate-900">Page {page}</span>
            </>
          )}
        </nav>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-6">
          <div className="space-y-2 max-w-2xl">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
              Splitbux Guides &amp; Blog
            </h1>
            <p className="text-base text-slate-600 leading-relaxed">
              Practical guides on splitting group expenses in ₹, tracking UPI spends privately, and
              settling up with minimum transfers.
            </p>
          </div>

          <a
            href="/rss.xml"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-800 self-start sm:self-auto"
          >
            <Rss className="w-4 h-4 text-brand-700" />
            Subscribe RSS
          </a>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {posts.map((post) => (
            <article
              key={post.slug}
              className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden flex flex-col"
            >
              <Link to={`/blog/${post.slug}`} className="block overflow-hidden bg-slate-100">
                <img
                  src={post.image}
                  alt={post.title}
                  width={1200}
                  height={630}
                  loading="lazy"
                  className="w-full h-auto aspect-[1200/630] object-cover hover:scale-[1.02] transition duration-300"
                />
              </Link>
              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-600">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-brand-700" />
                      {formatBlogDate(post.date)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-brand-700" />
                      {post.readTime}
                    </span>
                  </div>
                  <h2 className="text-xl font-extrabold text-slate-900 leading-snug">
                    <Link to={`/blog/${post.slug}`} className="hover:text-brand-700 transition">
                      {post.title}
                    </Link>
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">{post.excerpt}</p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold">
                  <span className="text-slate-700">By {post.author}</span>
                  <Link
                    to={`/blog/${post.slug}`}
                    className="inline-flex items-center gap-1 text-brand-700 hover:text-brand-900"
                  >
                    Read article
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>

        {totalPages > 1 && (
          <nav aria-label="Blog pagination" className="flex items-center justify-between pt-4 border-t border-slate-200">
            {page > 1 ? (
              <Link
                to={page === 2 ? '/blog' : `/blog/page/${page - 1}`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-4 py-2 text-sm font-bold text-slate-800"
              >
                <ArrowLeft className="w-4 h-4" />
                Newer posts
              </Link>
            ) : (
              <span />
            )}

            <span className="text-xs font-bold text-slate-600">
              Page {page} of {totalPages}
            </span>

            {page < totalPages ? (
              <Link
                to={`/blog/page/${page + 1}`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-4 py-2 text-sm font-bold text-slate-800"
              >
                Older posts
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <span />
            )}
          </nav>
        )}
      </section>
    </PublicShell>
  );
}
