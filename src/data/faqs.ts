export interface FaqItem {
  question: string;
  answer: string;
}

export const LANDING_FAQS: FaqItem[] = [
  {
    question: 'Does Splitbux read my bank SMS or scrape my UPI inbox?',
    answer:
      'No. Splitbux never asks for SMS permissions, bank logins, or UPI inbox access. You log expenses manually in about three seconds so your OTPs and personal messages stay private.',
  },
  {
    question: 'Are there really zero ads and zero loan upsells inside Splitbux?',
    answer:
      'Yes. There are zero ad networks, zero credit-card banners, and zero personal loan popups anywhere in Splitbux.',
  },
  {
    question: 'How do friends join a group if they have not installed the app?',
    answer:
      'Share your group invite link directly on WhatsApp. Friends can open the link in their browser, enter a display name as an instant guest, or sign in with Google or an email link.',
  },
  {
    question: 'How does minimum-transfer debt simplification work?',
    answer:
      'Splitbux computes each member net balance in integer paise and matches top creditors with top debtors so the whole group settles up in the fewest possible UPI transfers.',
  },
  {
    question: 'Can I track personal expenses and group shares together in ₹?',
    answer:
      'Yes. Your home dashboard shows your personal spends plus your owed share of group bills in ₹ (with support for other currencies), without double-counting what friends owe you back.',
  },
  {
    question: 'Can I export or delete my Splitbux data anytime?',
    answer:
      'Yes. You can export your personal expenses to CSV anytime and delete your account and expense data directly from the in-app Account settings.',
  },
];

export const BILL_SPLITTER_FAQS: FaqItem[] = [
  {
    question: 'Does the online bill splitter send my numbers to a server?',
    answer:
      'No. All calculations happen locally in your browser. When you click Save & Share via Link, your people and expenses are encoded into the URL hash (#state=), which is never transmitted to our servers.',
  },
  {
    question: 'Can I split bills unequally or exclude someone from a specific item?',
    answer:
      'Yes. Switch any expense between Equal and Unequal split to enter exact ₹ amounts per person, or leave a participant share at ₹0 if they skipped that item.',
  },
  {
    question: 'How accurate are odd rupee splits like ₹100 divided by 3?',
    answer:
      'The calculator works in integer paise (₹1 = 100 paise) so ₹100 split 3 ways becomes ₹33.34, ₹33.33, and ₹33.33 with zero missing paise.',
  },
  {
    question: 'How do I save this calculation into my Splitbux groups?',
    answer:
      'Click Import into Splitbux App to open /app/groups with your bill splitter items preloaded so you can save them to a live group and share a WhatsApp invite.',
  },
];
