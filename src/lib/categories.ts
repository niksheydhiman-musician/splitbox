import {
  Utensils,
  Car,
  ShoppingBag,
  Receipt,
  Film,
  HeartPulse,
  Shapes,
  type LucideIcon,
} from 'lucide-react';
import type { ExpenseCategory } from '../types/database';

export interface CategoryMeta {
  name: ExpenseCategory;
  shortLabel: string;
  colorHex: string;
  badgeClass: string;
  iconBgClass: string;
  icon: LucideIcon;
}

export const EXPENSE_CATEGORIES: CategoryMeta[] = [
  {
    name: 'Food & Dining',
    shortLabel: 'Food',
    colorHex: '#10b981',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    iconBgClass: 'bg-emerald-100 text-emerald-700',
    icon: Utensils,
  },
  {
    name: 'Travel & Commute',
    shortLabel: 'Travel',
    colorHex: '#0ea5e9',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    iconBgClass: 'bg-sky-100 text-sky-700',
    icon: Car,
  },
  {
    name: 'Shopping',
    shortLabel: 'Shopping',
    colorHex: '#8b5cf6',
    badgeClass: 'bg-violet-50 text-violet-700 border-violet-200',
    iconBgClass: 'bg-violet-100 text-violet-700',
    icon: ShoppingBag,
  },
  {
    name: 'Bills & Utilities',
    shortLabel: 'Bills',
    colorHex: '#f59e0b',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    iconBgClass: 'bg-amber-100 text-amber-700',
    icon: Receipt,
  },
  {
    name: 'Entertainment',
    shortLabel: 'Fun',
    colorHex: '#ec4899',
    badgeClass: 'bg-pink-50 text-pink-700 border-pink-200',
    iconBgClass: 'bg-pink-100 text-pink-700',
    icon: Film,
  },
  {
    name: 'Health',
    shortLabel: 'Health',
    colorHex: '#ef4444',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    iconBgClass: 'bg-rose-100 text-rose-700',
    icon: HeartPulse,
  },
  {
    name: 'Other',
    shortLabel: 'Other',
    colorHex: '#64748b',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    iconBgClass: 'bg-slate-100 text-slate-700',
    icon: Shapes,
  },
];

const CATEGORY_MAP = new Map<string, CategoryMeta>(
  EXPENSE_CATEGORIES.map((cat) => [cat.name, cat]),
);

export function getCategoryMeta(category: string): CategoryMeta {
  return CATEGORY_MAP.get(category) ?? EXPENSE_CATEGORIES[EXPENSE_CATEGORIES.length - 1];
}
