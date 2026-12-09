import { useLanguage } from '../context/LanguageContext';

const CHANNELS = [
  {
    label: 'GitHub',
    value: '@Anormalm',
    href: 'https://github.com/Anormalm',
  },
  {
    label: 'LinkedIn',
    value: '/in/anormalm',
    href: 'https://www.linkedin.com/in/anormalm/',
  },
  {
    label: 'Medium',
    value: '@hulifan55555',
    href: 'https://medium.com/@hulifan55555',
  },
];

const Contact = () => {
  const { isChinese } = useLanguage();
  return (
    <div className="min-h-screen contact-page">
      <section className="section">
        <header className="page-header">
          <h1 className="font-display text-4xl md:text-5xl">{isChinese ? '联系' : 'Contact'}</h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-[var(--muted)]">
            {isChinese
              ? '如果你在做模型评测、智能系统、应用机器学习，或任何真正有意思的相关问题，欢迎来信。'
              : 'If you’re working on model evaluation, intelligent systems, applied ML, or a genuinely interesting adjacent problem, I’d be glad to hear from you.'}
          </p>
        </header>

        <div className="contact-layout mt-10">
          <section className="contact-details">
            <h2 className="font-display text-2xl">{isChinese ? '邮箱' : 'Email'}</h2>
            <a href="mailto:anormalm@outlook.com" className="text-link contact-email">anormalm@outlook.com</a>
            <p className="mt-5 text-base leading-7 text-[var(--muted)]">
              {isChinese
                ? '告诉我你正在构建或研究什么、我们有哪些兴趣交集，以及怎样的交流最有帮助。'
                : 'Tell me what you’re building or investigating, where you think our interests overlap, and what kind of conversation would be useful.'}
            </p>
            <p className="contact-topics mt-4 text-base leading-7 text-[var(--muted)]">
              {isChinese
                ? '研究合作、实验设计、可信原型的工程实现，或深入讨论 AI 系统仍会在哪里失效。'
                : 'Research collaboration, experimental design, engineering a credible prototype, or a thoughtful conversation about where AI systems still fail.'}
            </p>
            <p className="contact-location mt-6 text-base text-[var(--muted)]">{isChinese ? '新加坡' : 'Singapore'}</p>
          </section>

          <aside className="contact-platforms">
            <h2 className="font-display text-2xl">{isChinese ? '其他平台' : 'Elsewhere'}</h2>
            <ul className="contact-links mt-5">
              {CHANNELS.map(({ label, value, href }) => (
                <li key={label}>
                  <a href={href} target="_blank" rel="noopener noreferrer" className="text-link">{label}</a>
                  <span translate="no">{value}</span>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </section>
    </div>
  );
};

export default Contact;
