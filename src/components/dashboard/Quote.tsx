/** The saying the website is named after, before everything else. */
export default function Quote() {
  return (
    <figure className="quote">
      <p className="arabic-text" lang="ar">
        حَاسِبُوا أَنْفُسَكُمْ قَبْلَ أَنْ تُحَاسَبُوا، وَزِنُوا أَعْمَالَكُمْ قَبْلَ أَنْ تُوزَنَ عَلَيْكُمْ
      </p>
      <i className="divider" aria-hidden="true" />
      <blockquote>
        “Hold yourselves accountable before you are held accountable, and weigh your deeds before they are weighed
        against you.”
      </blockquote>
      <figcaption>Umar ibn al-Khattab <span className="arabic-inline" lang="ar">رضي الله عنه</span></figcaption>
    </figure>
  );
}
