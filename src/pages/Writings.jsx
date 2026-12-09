import WritingCard from '../components/WritingCard';
import { writings } from '../data/portfolio';
import { useLanguage } from '../context/LanguageContext';

const Writings = () => {
  const { isChinese } = useLanguage();
  return (
    <div className="min-h-screen writings-page">
      <section className="section">
        <header className="page-header">
          <h1 className="font-display text-4xl md:text-5xl">{isChinese ? '文章' : 'Writing'}</h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-[var(--muted)]">
            {isChinese
              ? '关于模型架构、生产判断、拓扑学，以及连接研究与工程实践的那些想法。'
              : 'Essays on model architecture, production judgment, topology, and the ideas that connect research to engineering practice.'}
          </p>
          <a
            href="https://medium.com/@hulifan55555"
            target="_blank"
            rel="noopener noreferrer"
            className="text-link mt-5 inline-block"
          >
            {isChinese ? 'Medium 主页' : 'Medium'}
          </a>
        </header>

        <div className="writings-list mt-10">
          {writings.map((writing) => <WritingCard key={writing.title} {...writing} />)}
        </div>
      </section>
    </div>
  );
};

export default Writings;
