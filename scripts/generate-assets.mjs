import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = process.cwd();

async function ensureDir(dir) {
  await fs.mkdir(dir, { recursive: true });
}

const ogSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1200" y2="630" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#064E3B" />
      <stop offset="55%" stop-color="#047857" />
      <stop offset="100%" stop-color="#0F172A" />
    </linearGradient>
    <linearGradient id="card" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#059669" />
      <stop offset="100%" stop-color="#064E3B" />
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)" />
  <circle cx="1050" cy="120" r="220" fill="rgba(52,211,153,0.12)" />
  <circle cx="160" cy="560" r="180" fill="rgba(16,185,129,0.10)" />

  <rect x="76" y="76" width="76" height="76" rx="20" fill="#059669" stroke="rgba(255,255,255,0.22)" stroke-width="2" />
  <path d="M100 98h28M100 109h28M107 98c7 0 12 4 12 11s-5 11-12 11h-6l17 17" stroke="#ffffff" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round" fill="none" />
  <text x="172" y="126" fill="#FFFFFF" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="36" font-weight="800" letter-spacing="-0.5">Splitbux</text>

  <rect x="76" y="182" width="236" height="36" rx="18" fill="rgba(255,255,255,0.14)" />
  <text x="96" y="206" fill="#A7F3D0" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="16" font-weight="700">ZERO ADS • INDIA-FIRST PWA</text>

  <text x="76" y="286" fill="#FFFFFF" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="60" font-weight="800" letter-spacing="-1.5">Track Solo.</text>
  <text x="76" y="358" fill="#FFFFFF" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="60" font-weight="800" letter-spacing="-1.5">Split Smart.</text>
  <text x="76" y="430" fill="#6EE7B7" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="60" font-weight="800" letter-spacing="-1.5">Zero Ads.</text>

  <text x="76" y="492" fill="#E2E8F0" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="24" font-weight="500">No SMS reading. No loan upsells. Instant WhatsApp group invites.</text>
  <text x="76" y="556" fill="#94A3B8" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="20" font-weight="600">splitbux.com</text>

  <rect x="760" y="118" width="364" height="394" rx="32" fill="#FFFFFF" />
  <rect x="784" y="146" width="316" height="132" rx="22" fill="url(#card)" />
  <text x="808" y="182" fill="#A7F3D0" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="15" font-weight="700">GOA WEEKEND TRIP</text>
  <text x="808" y="232" fill="#FFFFFF" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="40" font-weight="800">₹14,400</text>
  <text x="808" y="260" fill="#D1FAE5" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="14" font-weight="600">4 friends • Minimum 2 transfers</text>

  <rect x="784" y="302" width="316" height="62" rx="16" fill="#F8FAFC" stroke="#E2E8F0" />
  <text x="804" y="328" fill="#0F172A" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="16" font-weight="700">Rohan pays Aarav</text>
  <text x="804" y="350" fill="#475569" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="13" font-weight="500">Settles villa + dinner share</text>
  <text x="1080" y="340" text-anchor="end" fill="#047857" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="18" font-weight="800">₹2,150</text>

  <rect x="784" y="380" width="316" height="62" rx="16" fill="#F8FAFC" stroke="#E2E8F0" />
  <text x="804" y="406" fill="#0F172A" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="16" font-weight="700">Meera pays Priya</text>
  <text x="804" y="428" fill="#475569" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="13" font-weight="500">Settles cab + ferry share</text>
  <text x="1080" y="418" text-anchor="end" fill="#047857" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="18" font-weight="800">₹1,450</text>

  <rect x="784" y="458" width="316" height="32" rx="10" fill="#ECFDF5" />
  <text x="942" y="479" text-anchor="middle" fill="#047857" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="13" font-weight="700">Simplified in 1 tap</text>
</svg>`;

const mobileShotSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="540" height="960" viewBox="0 0 540 960">
  <rect width="540" height="960" fill="#F8FAFC" />
  <rect width="540" height="84" fill="#FFFFFF" />
  <line x1="0" y1="84" x2="540" y2="84" stroke="#E2E8F0" />
  <rect x="28" y="24" width="38" height="38" rx="11" fill="#059669" />
  <text x="47" y="51" text-anchor="middle" fill="#FFFFFF" font-family="system-ui, sans-serif" font-size="22" font-weight="800">₹</text>
  <text x="80" y="50" fill="#0F172A" font-family="system-ui, sans-serif" font-size="22" font-weight="800">Splitbux</text>

  <rect x="24" y="108" width="492" height="214" rx="28" fill="#064E3B" />
  <text x="50" y="148" fill="#A7F3D0" font-family="system-ui, sans-serif" font-size="14" font-weight="700">THIS MONTH SPEND</text>
  <text x="50" y="200" fill="#FFFFFF" font-family="system-ui, sans-serif" font-size="44" font-weight="800">₹18,450</text>
  <rect x="50" y="226" width="440" height="10" rx="5" fill="rgba(255,255,255,0.2)" />
  <rect x="50" y="226" width="276" height="10" rx="5" fill="#34D399" />
  <text x="50" y="264" fill="#D1FAE5" font-family="system-ui, sans-serif" font-size="14" font-weight="600">62% of ₹30,000 monthly budget</text>
  <text x="50" y="294" fill="#6EE7B7" font-family="system-ui, sans-serif" font-size="14" font-weight="700">Personal ₹11,200  •  Group Share ₹7,250</text>

  <rect x="24" y="346" width="236" height="58" rx="18" fill="#FFFFFF" stroke="#E2E8F0" />
  <text x="142" y="381" text-anchor="middle" fill="#0F172A" font-family="system-ui, sans-serif" font-size="16" font-weight="700">+ Log Expense</text>
  <rect x="280" y="346" width="236" height="58" rx="18" fill="#047857" />
  <text x="398" y="381" text-anchor="middle" fill="#FFFFFF" font-family="system-ui, sans-serif" font-size="16" font-weight="700">Split Group Bill</text>

  <text x="28" y="446" fill="#0F172A" font-family="system-ui, sans-serif" font-size="18" font-weight="800">Recent Activity</text>

  <rect x="24" y="468" width="492" height="86" rx="22" fill="#FFFFFF" stroke="#E2E8F0" />
  <text x="48" y="505" fill="#0F172A" font-family="system-ui, sans-serif" font-size="17" font-weight="700">Groceries &amp; Produce</text>
  <text x="48" y="531" fill="#475569" font-family="system-ui, sans-serif" font-size="14">Personal • Today</text>
  <text x="492" y="518" text-anchor="end" fill="#0F172A" font-family="system-ui, sans-serif" font-size="18" font-weight="800">₹1,240</text>

  <rect x="24" y="570" width="492" height="86" rx="22" fill="#FFFFFF" stroke="#E2E8F0" />
  <text x="48" y="607" fill="#0F172A" font-family="system-ui, sans-serif" font-size="17" font-weight="700">Coorg Homestay Split</text>
  <text x="48" y="633" fill="#475569" font-family="system-ui, sans-serif" font-size="14">Group Trip • Yesterday</text>
  <text x="492" y="620" text-anchor="end" fill="#047857" font-family="system-ui, sans-serif" font-size="18" font-weight="800">₹3,200</text>

  <rect x="24" y="672" width="492" height="86" rx="22" fill="#FFFFFF" stroke="#E2E8F0" />
  <text x="48" y="709" fill="#0F172A" font-family="system-ui, sans-serif" font-size="17" font-weight="700">Metro &amp; Auto Commute</text>
  <text x="48" y="735" fill="#475569" font-family="system-ui, sans-serif" font-size="14">Personal • 2 days ago</text>
  <text x="492" y="722" text-anchor="end" fill="#0F172A" font-family="system-ui, sans-serif" font-size="18" font-weight="800">₹380</text>

  <rect x="0" y="882" width="540" height="78" fill="#FFFFFF" />
  <line x1="0" y1="882" x2="540" y2="882" stroke="#E2E8F0" />
  <text x="72" y="928" text-anchor="middle" fill="#047857" font-family="system-ui, sans-serif" font-size="15" font-weight="700">Home</text>
  <text x="204" y="928" text-anchor="middle" fill="#475569" font-family="system-ui, sans-serif" font-size="15" font-weight="600">Personal</text>
  <text x="336" y="928" text-anchor="middle" fill="#475569" font-family="system-ui, sans-serif" font-size="15" font-weight="600">Groups</text>
  <text x="468" y="928" text-anchor="middle" fill="#475569" font-family="system-ui, sans-serif" font-size="15" font-weight="600">Account</text>
</svg>`;

const desktopShotSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
  <rect width="1280" height="720" fill="#F8FAFC" />
  <rect width="1280" height="76" fill="#FFFFFF" />
  <line x1="0" y1="76" x2="1280" y2="76" stroke="#E2E8F0" />
  <rect x="80" y="20" width="36" height="36" rx="10" fill="#059669" />
  <text x="98" y="45" text-anchor="middle" fill="#FFFFFF" font-family="system-ui, sans-serif" font-size="20" font-weight="800">₹</text>
  <text x="128" y="45" fill="#0F172A" font-family="system-ui, sans-serif" font-size="22" font-weight="800">Splitbux</text>
  <rect x="1060" y="19" width="140" height="38" rx="19" fill="#047857" />
  <text x="1130" y="43" text-anchor="middle" fill="#FFFFFF" font-family="system-ui, sans-serif" font-size="15" font-weight="700">Launch App</text>

  <rect x="80" y="116" width="540" height="530" rx="28" fill="#064E3B" />
  <text x="120" y="172" fill="#A7F3D0" font-family="system-ui, sans-serif" font-size="16" font-weight="700">PERSONAL &amp; GROUP DASHBOARD</text>
  <text x="120" y="236" fill="#FFFFFF" font-family="system-ui, sans-serif" font-size="54" font-weight="800">₹18,450</text>
  <text x="120" y="274" fill="#D1FAE5" font-family="system-ui, sans-serif" font-size="18">Monthly spend tracked with zero ads</text>
  <rect x="120" y="320" width="460" height="120" rx="20" fill="rgba(255,255,255,0.12)" />
  <text x="148" y="366" fill="#A7F3D0" font-family="system-ui, sans-serif" font-size="15" font-weight="700">GROUP BALANCES</text>
  <text x="148" y="410" fill="#FFFFFF" font-family="system-ui, sans-serif" font-size="28" font-weight="800">Minimum transfers calculated live</text>
  <rect x="120" y="470" width="460" height="120" rx="20" fill="rgba(255,255,255,0.12)" />
  <text x="148" y="516" fill="#A7F3D0" font-family="system-ui, sans-serif" font-size="15" font-weight="700">PRIVACY FIRST</text>
  <text x="148" y="560" fill="#FFFFFF" font-family="system-ui, sans-serif" font-size="28" font-weight="800">No SMS reading. No loan upsells.</text>

  <rect x="656" y="116" width="544" height="530" rx="28" fill="#FFFFFF" stroke="#E2E8F0" />
  <text x="696" y="172" fill="#0F172A" font-family="system-ui, sans-serif" font-size="24" font-weight="800">Simplified Settlements</text>
  <rect x="696" y="204" width="464" height="92" rx="18" fill="#F8FAFC" stroke="#E2E8F0" />
  <text x="724" y="244" fill="#0F172A" font-family="system-ui, sans-serif" font-size="20" font-weight="700">Rohan → Aarav</text>
  <text x="724" y="272" fill="#475569" font-family="system-ui, sans-serif" font-size="15">Goa Weekend Villa</text>
  <text x="1132" y="258" text-anchor="end" fill="#047857" font-family="system-ui, sans-serif" font-size="24" font-weight="800">₹2,150</text>
  <rect x="696" y="318" width="464" height="92" rx="18" fill="#F8FAFC" stroke="#E2E8F0" />
  <text x="724" y="358" fill="#0F172A" font-family="system-ui, sans-serif" font-size="20" font-weight="700">Meera → Priya</text>
  <text x="724" y="386" fill="#475569" font-family="system-ui, sans-serif" font-size="15">Airport Cab &amp; Ferry</text>
  <text x="1132" y="372" text-anchor="end" fill="#047857" font-family="system-ui, sans-serif" font-size="24" font-weight="800">₹1,450</text>
  <rect x="696" y="438" width="464" height="68" rx="18" fill="#ECFDF5" />
  <text x="928" y="479" text-anchor="middle" fill="#047857" font-family="system-ui, sans-serif" font-size="18" font-weight="700">Invite friends via WhatsApp in 1 tap</text>
</svg>`;

function makeBlogSvg(eyebrow, titleLine1, titleLine2, metricText) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1200" y2="630" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0F172A" />
      <stop offset="60%" stop-color="#064E3B" />
      <stop offset="100%" stop-color="#047857" />
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#g)" />
  <circle cx="1040" cy="140" r="240" fill="rgba(52,211,153,0.12)" />
  <rect x="84" y="96" width="260" height="40" rx="20" fill="rgba(255,255,255,0.14)" />
  <text x="108" y="122" fill="#A7F3D0" font-family="system-ui, sans-serif" font-size="16" font-weight="700">${eyebrow}</text>
  <text x="84" y="246" fill="#FFFFFF" font-family="system-ui, sans-serif" font-size="54" font-weight="800" letter-spacing="-1">${titleLine1}</text>
  <text x="84" y="318" fill="#6EE7B7" font-family="system-ui, sans-serif" font-size="54" font-weight="800" letter-spacing="-1">${titleLine2}</text>
  <rect x="84" y="392" width="440" height="86" rx="22" fill="rgba(255,255,255,0.1)" stroke="rgba(255,255,255,0.18)" />
  <text x="114" y="444" fill="#FFFFFF" font-family="system-ui, sans-serif" font-size="24" font-weight="700">${metricText}</text>
  <text x="84" y="556" fill="#CBD5E1" font-family="system-ui, sans-serif" font-size="20" font-weight="600">Splitbux Journal • splitbux.com/blog</text>
</svg>`;
}

const founderSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">
  <defs>
    <linearGradient id="fg" x1="0" y1="0" x2="256" y2="256" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#059669" />
      <stop offset="100%" stop-color="#064E3B" />
    </linearGradient>
  </defs>
  <rect width="256" height="256" rx="64" fill="url(#fg)" />
  <circle cx="128" cy="100" r="40" fill="#ECFDF5" />
  <path d="M58 214c10-40 36-60 70-60s60 20 70 60" fill="#A7F3D0" />
</svg>`;

await ensureDir(path.join(root, 'public/screenshots'));
await ensureDir(path.join(root, 'public/images'));

await sharp(Buffer.from(ogSvg)).png({ compressionLevel: 9 }).toFile(path.join(root, 'public/og-image.png'));
await sharp(Buffer.from(ogSvg)).webp({ quality: 86 }).toFile(path.join(root, 'public/og-image.webp'));
await sharp(Buffer.from(mobileShotSvg)).webp({ quality: 86 }).toFile(path.join(root, 'public/screenshots/mobile-home.webp'));
await sharp(Buffer.from(desktopShotSvg)).webp({ quality: 86 }).toFile(path.join(root, 'public/screenshots/desktop-home.webp'));

await sharp(Buffer.from(makeBlogSvg('GROUP TRIPS', 'Split Group Trip Bills', 'Without Awkwardness', 'Equal, exact &amp; selected shares in ₹')))
  .webp({ quality: 86 })
  .toFile(path.join(root, 'public/images/blog-trip-splits.webp'));

await sharp(Buffer.from(makeBlogSvg('PRIVACY &amp; UPI', 'Track Daily UPI Spends', 'Without SMS Permissions', 'Zero SMS reading • Zero loan upsells')))
  .webp({ quality: 86 })
  .toFile(path.join(root, 'public/images/blog-upi-privacy.webp'));

await sharp(Buffer.from(makeBlogSvg('DEBT MATH', 'Minimum-Transfer', 'Simplification Explained', 'Fewer UPI payments to settle up')))
  .webp({ quality: 86 })
  .toFile(path.join(root, 'public/images/blog-debt-simplification.webp'));

await sharp(Buffer.from(founderSvg)).webp({ quality: 90 }).toFile(path.join(root, 'public/images/founder-avatar.webp'));

console.log('Generated all PNG & WebP assets successfully.');
