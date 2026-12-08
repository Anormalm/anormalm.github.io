import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

const WritingCard = ({ title, titleZh, excerpt, excerptZh, date, dateZh, readingTime, readingTimeZh, link }) => {
  const isExternal = link?.startsWith('http');
  const { isChinese } = useLanguage();
  const displayTitle = isChinese && titleZh ? titleZh : title;

  return (
    <article className="project-card writing-entry">
      <div className="writing-meta">
        <span>{isChinese && dateZh ? dateZh : date}</span>
        {readingTime && <span aria-hidden="true"> · </span>}
        {readingTime && <span>{isChinese && readingTimeZh ? readingTimeZh : readingTime}</span>}
      </div>
      <h2 className="font-display writing-title">{displayTitle}</h2>
      <p className="writing-excerpt">{isChinese && excerptZh ? excerptZh : excerpt}</p>
      <div className="writing-links">
        {isExternal ? (
          <a href={link} target="_blank" rel="noopener noreferrer" className="text-link">
            {isChinese ? '在 Medium 阅读' : 'Read on Medium'}
          </a>
        ) : (
          <Link to={link} className="text-link">
            {isChinese ? '阅读文章' : 'Read essay'}
          </Link>
        )}
      </div>
    </article>
  );
};

export default WritingCard;
