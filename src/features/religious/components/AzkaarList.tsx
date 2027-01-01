import type { AzkaarItem } from '@/features/religious/data/azkaar';

interface AzkaarListProps {
  azkaar: AzkaarItem[];
  defaultReference: string;
}

export default function AzkaarList({ azkaar, defaultReference }: AzkaarListProps) {
  return (
    <div className="container-max">
      <ol className="azkaar">
        {azkaar.map((item, index) => (
          <li key={item.id} className="panel">
            <h2><span className="num text-on-surface-variant">{index + 1}.</span> {item.title}</h2>
            <p className="arabic-text" lang="ar">{item.arabic}</p>
            <p className="text-on-surface-variant" style={{ fontStyle: 'italic' }}>{item.transliteration}</p>
            <p>{item.translation}</p>
            {item.benefit && <p className="benefit"><strong>Benefit:</strong> {item.benefit}</p>}
            <p className="entry-sub">Reference: {item.reference || defaultReference}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
