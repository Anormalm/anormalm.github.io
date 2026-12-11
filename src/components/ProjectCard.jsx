import { useLanguage } from '../context/LanguageContext';

const ProjectCard = ({ title, titleZh, description, descriptionZh, link, live, additionalLinks = [], category, categoryZh, status, statusZh, tags = [], tagsZh, heading = 'h2' }) => {
  const { isChinese } = useLanguage();
  const displayTitle = isChinese && titleZh ? titleZh : title;
  const displayDescription = isChinese && descriptionZh ? descriptionZh : description;
  const displayCategory = isChinese && categoryZh ? categoryZh : category;
  const displayStatus = isChinese && statusZh ? statusZh : status;
  const displayTags = isChinese && tagsZh ? tagsZh : tags;
  const Heading = heading;

  return (
    <article className="project-card project-entry">
      <header className="project-entry-heading">
        <Heading translate="no" className="font-display project-title">{displayTitle}</Heading>
        <p className="project-meta">
          {displayCategory && <span>{displayCategory}</span>}
          {displayCategory && displayStatus && <span aria-hidden="true"> · </span>}
          {displayStatus && <span>{displayStatus}</span>}
        </p>
      </header>

      <div className="project-entry-body">
        <p className="project-description">{displayDescription}</p>
        {displayTags.length > 0 && (
          <ul className="project-topics" aria-label="Project topics">
            {displayTags.map((tag) => <li key={tag}>{tag}</li>)}
          </ul>
        )}

        <div className="project-links">
          <a
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            className="text-link"
            aria-label={isChinese ? `在 GitHub 查看 ${displayTitle}` : `View ${title} on GitHub`}
          >
            {isChinese ? '源码' : 'Source'}
          </a>
          {live && (
            <a
              href={live}
              target="_blank"
              rel="noopener noreferrer"
              className="text-link"
              aria-label={isChinese ? `打开 ${displayTitle} 在线项目` : `Open live ${title} project`}
            >
              {isChinese ? '在线' : 'Live'}
            </a>
          )}
          {additionalLinks.map((item) => (
            <a key={item.href} href={item.href} target="_blank" rel="noopener noreferrer" className="text-link">
              {isChinese && item.labelZh ? item.labelZh : item.label}
            </a>
          ))}
        </div>
      </div>
    </article>
  );
};

export default ProjectCard;
