'use client';

import { Fragment, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Bell, UserRound } from 'lucide-react';
import { logoutAction } from '@/features/auth/actions';
import type { AppNotification } from '@/app/(dashboard)/layout';
import { MENU, TAB_BAR, findPage } from './menu';

type OpenMenu = 'alerts' | 'account' | 'more' | null;

function Alerts({ notifications }: { notifications: AppNotification[] }) {
  if (notifications.length === 0) return <p className="text-on-surface-variant">Nothing needs you right now.</p>;
  return notifications.map(item => (
    <Link
      key={`${item.type}-${item.title}`}
      href={item.type === 'ISLAMIC_EVENT' ? '/religious' : '/tasks'}
      className="menu-row"
    >
      {item.title}
      <small>
        {item.type === 'ISLAMIC_EVENT'
          ? `${item.statusLabel}, ${item.dayLabel}. ${item.description}`
          : `Last done ${item.days} days ago`}
      </small>
    </Link>
  ));
}

/** Moves the open tab into the strip on a narrow screen. */
const showTab = (tab: HTMLElement | null) => {
  const strip = tab?.parentElement;
  if (tab && strip) strip.scrollLeft = tab.offsetLeft - (strip.clientWidth - tab.offsetWidth) / 2;
};

export default function Navigation({ notifications }: { notifications: AppNotification[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState<OpenMenu>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const current = findPage(pathname);
  const isToday = pathname === '/';
  const hasPages = current !== null && current.group.pages.length > 1;
  const inTabBar = TAB_BAR.some(group => group === current?.group);

  useEffect(() => setOpen(null), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null);
    const onPress = (e: MouseEvent) => {
      if (open !== 'more' && !menuRef.current?.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onPress);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onPress);
    };
  }, [open]);

  const toggle = (menu: OpenMenu) => setOpen(open === menu ? null : menu);

  return (
    <>
      <header className="site-header">
        <div className="site-header-row">
          <Link href="/" className="wordmark">Muhasabah</Link>
          <nav className="group-links" aria-label="Main">
            {MENU.map(group => (
              <Fragment key={group.label}>
                <Link
                  href={group.pages[0].href}
                  className={group === current?.group ? 'active' : ''}
                  aria-current={group === current?.group && group.pages.length === 1 ? 'page' : undefined}
                >
                  {group.label}
                </Link>
                {group === current?.group && group.pages.length > 1 && (
                  <span className="side-pages">
                    {group.pages.map(page => (
                      <Link
                        key={page.href}
                        href={page.href}
                        className={page === current.page ? 'active' : ''}
                        aria-current={page === current.page ? 'page' : undefined}
                      >
                        {page.label}
                      </Link>
                    ))}
                  </span>
                )}
              </Fragment>
            ))}
          </nav>
          <div className="header-actions" ref={menuRef}>
            <button
              type="button"
              className="round-btn"
              onClick={() => toggle('alerts')}
              aria-expanded={open === 'alerts'}
              aria-label={notifications.length ? `Alerts, ${notifications.length} waiting` : 'Alerts'}
            >
              <Bell size={20} />
              {notifications.length > 0 && <span className="alert-dot" />}
            </button>
            <button
              type="button"
              className="round-btn"
              onClick={() => toggle('account')}
              aria-expanded={open === 'account'}
              aria-label="Account"
            >
              <UserRound size={20} />
            </button>
            {open === 'alerts' && (
              <div className="header-menu">
                <Alerts notifications={notifications} />
              </div>
            )}
            {open === 'account' && (
              <div className="header-menu" style={{ width: '200px', paddingBlock: '8px' }}>
                <Link href="/profile" className="menu-row">Profile</Link>
                <button type="button" className="menu-row" onClick={() => logoutAction()}>Sign out</button>
              </div>
            )}
          </div>
        </div>
      </header>

      {!isToday && (
        <div className="page-band">
          <div className="page-band-inner">
            {hasPages && <p className="kicker">{current.group.label}</p>}
            <h1>{hasPages ? current.page.label : current?.group.label ?? 'Profile'}</h1>
            {hasPages && (
              <nav className="page-tabs" aria-label={current.group.label}>
                {current.group.pages.map(page => (
                  <Link
                    key={page.href}
                    href={page.href}
                    ref={page === current.page ? showTab : undefined}
                    className={page === current.page ? 'active' : ''}
                    aria-current={page === current.page ? 'page' : undefined}
                  >
                    {page.label}
                  </Link>
                ))}
              </nav>
            )}
          </div>
        </div>
      )}

      {open === 'more' && (
        <div className="more-sheet">
          {MENU.filter(group => !TAB_BAR.includes(group)).map(group => (
            <section key={group.label}>
              <h2>{group.label}</h2>
              {group.pages.map(page => <Link key={page.href} href={page.href}>{page.label}</Link>)}
            </section>
          ))}
          <section>
            <h2>Account</h2>
            <Link href="/profile">Profile</Link>
            <button type="button" onClick={() => logoutAction()}>Sign out</button>
          </section>
        </div>
      )}
      <nav className="tab-bar" aria-label="Main">
        {TAB_BAR.map(group => (
          <Link
            key={group.label}
            href={group.pages[0].href}
            className={open !== 'more' && group === current?.group ? 'active' : ''}
            onClick={() => setOpen(null)}
          >
            {group.label}
          </Link>
        ))}
        <button
          type="button"
          className={open === 'more' || !inTabBar ? 'active' : ''}
          onClick={() => toggle('more')}
          aria-expanded={open === 'more'}
        >
          More
        </button>
      </nav>
    </>
  );
}
