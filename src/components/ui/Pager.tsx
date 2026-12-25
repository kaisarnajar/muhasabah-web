import Link from 'next/link';

type PagerProps = { page: number; totalPages: number } & (
  | { onPage: (page: number) => void; href?: never }
  | { href: (page: number) => string; onPage?: never }
);

/** Previous and next, as buttons for lists kept in the page or as links for lists in the URL. */
export default function Pager({ page, totalPages, onPage, href }: PagerProps) {
  if (totalPages <= 1) return null;
  const step = (label: string, target: number) => {
    if (target < 1 || target > totalPages) return <span style={{ minWidth: '96px' }} />;
    return href ? (
      <Link href={href(target)} className="secondary-btn">{label}</Link>
    ) : (
      <button type="button" className="secondary-btn" onClick={() => onPage(target)}>{label}</button>
    );
  };
  return (
    <nav className="pager" aria-label="Pages">
      {step('Previous', page - 1)}
      <span className="num">{page} of {totalPages}</span>
      {step('Next', page + 1)}
    </nav>
  );
}
