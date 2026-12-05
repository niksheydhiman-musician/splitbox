import { useState } from 'react';
import { Share2, Copy, Check, MessageCircle } from 'lucide-react';

interface ShareInviteButtonProps {
  inviteCode: string;
  groupName: string;
  compact?: boolean;
}

export function ShareInviteButton({
  inviteCode,
  groupName,
  compact = false,
}: ShareInviteButtonProps) {
  const [copied, setCopied] = useState(false);

  const shareUrl = `https://splitbux.com/join/${inviteCode}`;
  const shareText = `Join "${groupName}" on Splitbux to split bills & settle up easily: ${shareUrl}`;

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for restricted webviews
      const input = document.createElement('input');
      input.value = shareUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `Join ${groupName} on Splitbux`,
          text: `Split bills together in "${groupName}" on Splitbux`,
          url: shareUrl,
        });
        return;
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') return;
      }
    }
    await copyToClipboard();
  };

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  if (compact) {
    return (
      <div className="flex items-center gap-1.5">
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3 py-2 transition"
        >
          <MessageCircle className="w-3.5 h-3.5" />
          WhatsApp
        </a>
        <button
          type="button"
          onClick={handleNativeShare}
          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold px-3 py-2 transition"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              Copied
            </>
          ) : (
            <>
              <Share2 className="w-3.5 h-3.5" />
              Share
            </>
          )}
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-2">
      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold py-2.5 px-3 transition"
      >
        <MessageCircle className="w-4 h-4" />
        Share via WhatsApp
      </a>
      <button
        type="button"
        onClick={handleNativeShare}
        className="flex items-center justify-center gap-2 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold py-2.5 px-3 transition"
      >
        {copied ? (
          <>
            <Check className="w-4 h-4 text-emerald-600" />
            Link Copied
          </>
        ) : (
          <>
            <Copy className="w-4 h-4" />
            Copy / Share Link
          </>
        )}
      </button>
    </div>
  );
}
