export interface MenuPage {
  href: string;
  label: string;
}

export interface MenuGroup {
  label: string;
  pages: MenuPage[];
}

/** Every page, in the eight groups of the menu. The first page of a group is where its link goes. */
export const MENU: MenuGroup[] = [
  { label: 'Today', pages: [{ href: '/', label: 'Today' }] },
  {
    label: 'Deen',
    pages: [
      { href: '/religious', label: 'Prayers' },
      { href: '/religious/azkaar/morning-evening', label: 'Morning & evening' },
      { href: '/religious/azkaar/sleeping', label: 'Before sleep' },
      { href: '/dua', label: 'Duas' },
    ],
  },
  { label: 'Tasks', pages: [{ href: '/tasks', label: 'Weekend & care' }, { href: '/goals', label: 'Goals' }] },
  { label: 'Money', pages: [{ href: '/transactions', label: 'Transactions' }, { href: '/debts', label: 'Ledger' }] },
  {
    label: 'Journal',
    pages: [
      { href: '/journal/religious', label: 'Religious' },
      { href: '/journal/learning', label: 'Career' },
      { href: '/journal/office', label: 'Office' },
      { href: '/journal/misc', label: 'Misc' },
    ],
  },
  {
    label: 'Library',
    pages: [
      { href: '/notes', label: 'Notes' },
      { href: '/books', label: 'Books' },
      { href: '/documents', label: 'Documents' },
    ],
  },
  { label: 'Body', pages: [{ href: '/fitness', label: 'Fitness' }, { href: '/relapse', label: 'Recovery' }] },
  { label: 'Time', pages: [{ href: '/timetable', label: 'Timetable' }, { href: '/tools', label: 'Focus' }] },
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
