import {
  ArrowLeftRight, BookHeart, BookOpen, BriefcaseBusiness, Coins, Dumbbell, FileText, GraduationCap, House, Leaf, ListChecks,
  MoonStar, NotebookPen, NotebookText, PencilLine, Scale, Sprout, StickyNote, SunMoon, Sunrise, Timer, type LucideIcon,
} from 'lucide-react';

export interface MenuPage {
  href: string;
  label: string;
  icon: LucideIcon;
}

export interface MenuGroup {
  label: string;
  icon: LucideIcon;
  pages: MenuPage[];
}

/** Every page, in the eight groups of the menu. The first page of a group is where its button on a phone goes. */
export const MENU: MenuGroup[] = [
  { label: 'Today', icon: House, pages: [{ href: '/', label: 'Today', icon: House }] },
  {
    label: 'Deen',
    icon: MoonStar,
    pages: [
      { href: '/religious', label: 'Prayers', icon: SunMoon },
      { href: '/religious/azkaar/morning-evening', label: 'Morning & evening', icon: Sunrise },
      { href: '/religious/azkaar/sleeping', label: 'Before sleep', icon: MoonStar },
      { href: '/dua', label: 'Duas', icon: BookHeart },
    ],
  },
  { label: 'Tasks', icon: ListChecks, pages: [{ href: '/tasks', label: 'Weekend & care', icon: ListChecks }] },
  { label: 'Money', icon: Coins, pages: [{ href: '/transactions', label: 'Transactions', icon: ArrowLeftRight }, { href: '/debts', label: 'Ledger', icon: Scale }] },
  {
    label: 'Journal',
    icon: NotebookPen,
    pages: [
      { href: '/journal/religious', label: 'Religious', icon: Leaf },
      { href: '/journal/learning', label: 'Career', icon: GraduationCap },
      { href: '/journal/office', label: 'Office', icon: BriefcaseBusiness },
      { href: '/journal/misc', label: 'Misc', icon: PencilLine },
    ],
  },
  {
    label: 'Library',
    icon: NotebookText,
    pages: [
      { href: '/notes', label: 'Notes', icon: StickyNote },
      { href: '/books', label: 'Books', icon: BookOpen },
      { href: '/documents', label: 'Documents', icon: FileText },
    ],
  },
  { label: 'Body', icon: Dumbbell, pages: [{ href: '/fitness', label: 'Fitness', icon: Dumbbell }, { href: '/relapse', label: 'Recovery', icon: Sprout }] },
  { label: 'Time', icon: Timer, pages: [{ href: '/tools', label: 'Focus', icon: Timer }] },
];

/** The groups in the bar at the bottom of a phone; the rest are under More. */
export const TAB_BAR = MENU.slice(0, 4);

/** The page a path belongs to: the longest link it starts with, so /debts/3 is the Ledger. */
export function findPage(pathname: string): { group: MenuGroup; page: MenuPage } | null {
  const matches = MENU.flatMap(group => group.pages.map(page => ({ group, page })))
    .filter(({ page }) => pathname === page.href || (page.href !== '/' && pathname.startsWith(`${page.href}/`)))
    .sort((a, b) => b.page.href.length - a.page.href.length);
  return matches[0] ?? null;
}
