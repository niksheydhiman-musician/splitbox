import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { PwaInstallProvider } from './contexts/PwaInstallContext';
import App from './App';
import { BLOG_POSTS_PER_PAGE, getAllBlogPosts } from './lib/blog';
import { BILL_SPLITTER_FAQS, LANDING_FAQS } from './data/faqs';

export function render(url: string): string {
  return renderToString(
    <StaticRouter location={url}>
      <PwaInstallProvider>
        <App isServer />
      </PwaInstallProvider>
    </StaticRouter>,
  );
}

export { BLOG_POSTS_PER_PAGE, getAllBlogPosts, BILL_SPLITTER_FAQS, LANDING_FAQS };
