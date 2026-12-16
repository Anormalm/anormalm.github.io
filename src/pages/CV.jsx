import { useRef, useState } from 'react';
import { AnimatePresence, motion as Motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FiArrowLeft, FiArrowRight, FiExternalLink } from 'react-icons/fi';
import { publications, researchProjects } from '../data/portfolio';
import { CURRENT_PROFILE } from '../data/profile';
import { useLanguage } from '../context/LanguageContext';

const EXPERIENCE = [
  {
    role: 'Machine Learning Engineer Intern',
    roleZh: '机器学习工程实习生',
    place: 'TikTok · BRIC',
  },
  {
    role: 'Research Assistant',
    roleZh: '研究助理',
    place: 'National University of Singapore · DistDNA',
    placeZh: '新加坡国立大学 · DistDNA',
  },
  {
    role: 'Digital Developer Intern',
    roleZh: '数字开发实习生',
    place: 'MAHLE Thermal Systems',
    placeZh: '马勒热管理系统',
  },
];

const SKILLS = [
  'Python',
  'C/C++',
  'PyTorch',
  'Graph ML',
  'Multimodal AI',
  'Distributed Systems',
  'Edge AI',
  'Docker',
];

const SKILLS_ZH = ['Python', 'C/C++', 'PyTorch', '图机器学习', '多模态 AI', '分布式系统', '边缘 AI', 'Docker'];

const CV_PHOTOS = [
  {
    src: '/lifan-signal.webp',
    alt: 'Lifan Hu standing in a garden at Sentosa, Singapore',
    caption: 'Sentosa, Singapore',
    context: 'September 2026',
    width: 1600,
    height: 1200,
  },
  {
    src: '/photos/danube-parliament.jpg',
    alt: 'Lifan Hu by the Danube, with the Hungarian Parliament lit up at night',
    caption: 'Across the Danube · Hungarian Parliament',
    context: 'Budapest, Hungary',
    width: 1707,
    height: 1280,
  },
  {
    src: '/photos/emnlp-2026-first-poster.jpg',
    alt: 'Lifan Hu beside his first conference poster at EMNLP 2026',
    caption: 'My first conference and poster session',
    context: 'EMNLP 2026',
    width: 1280,
    height: 1707,
  },
  {
    src: '/photos/tiktok-team-building.jpg',
    alt: 'Lifan Hu with colleagues from his TikTok sub-department at a team-building outing',
    caption: 'Team building with my TikTok sub-department',
    width: 1707,
    height: 1280,
  },
  {
    src: '/photos/high-school-visit.jpg',
    alt: 'Lifan Hu giving a talk during a visit to his former high school',
    caption: 'Back at my high school for a visit and talk',
    width: 1276,
    height: 1276,
  },
];

const Publication = ({ publication }) => {
  const content = (
    <>
      <h2 translate="no" className="font-display text-lg transition group-hover:text-[var(--accent)]">
        {publication.title}
      </h2>
      <div className="font-mono mt-1 inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">
        {publication.venue} {publication.link && <FiExternalLink />}
      </div>
    </>
  );

  if (!publication.link) return <article>{content}</article>;

  return (
    <a href={publication.link} target="_blank" rel="noopener noreferrer" className="group block">
      {content}
    </a>
  );
};

const CV = () => {
  const { isChinese, language, t } = useLanguage();
  const [activePhoto, setActivePhoto] = useState(0);
  const photoDragStart = useRef(null);

  const changePhoto = (direction) => {
    setActivePhoto((current) => (current + direction + CV_PHOTOS.length) % CV_PHOTOS.length);
  };

  const photo = CV_PHOTOS[activePhoto];

  const onPhotoPointerDown = (event) => {
    if (CV_PHOTOS.length < 2 || event.button !== 0 || event.target.closest('button')) return;
    photoDragStart.current = event.clientX;
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const onPhotoPointerUp = (event) => {
    if (photoDragStart.current === null) return;
    const distance = event.clientX - photoDragStart.current;
    photoDragStart.current = null;
    if (Math.abs(distance) > 45) changePhoto(distance > 0 ? -1 : 1);
  };

  return (
    <div className="min-h-screen bg-grid">
      <section className="section">
        <div className="page-hero-panel cv-hero-panel tech-panel rounded-3xl p-7 md:p-9" data-page="CV">
          <div className="cv-hero-copy">
            <div>
              <div className="eyebrow">{isChinese ? '个人履历' : 'Curriculum vitae'}</div>
              <h1 translate="no" className="font-display mt-3 text-4xl md:text-5xl">{isChinese || language === 'zh-TW' ? '胡立凡' : 'Hu Lifan'}</h1>
              <p className="mt-4 max-w-3xl text-sm leading-6 text-[var(--muted)] md:text-base">
                {isChinese ? '新加坡国立大学计算机工程专业，专注机器学习研究与系统。' : 'Computer Engineering at NUS. Working across machine learning research and systems.'}
              </p>
            </div>
            <div className="cv-hero-actions">
              <button type="button" disabled className="button-secondary disabled:cursor-not-allowed disabled:opacity-70">
                {isChinese ? '履历更新中' : 'CV update in progress'}
              </button>
            </div>
          </div>

          <figure className="cv-photo-album">
            <div
              className="cv-profile-photo"
              role="region"
              tabIndex="0"
              aria-label={isChinese ? '履历照片档案' : 'CV photo archive'}
              data-cursor="swipe"
              onPointerDown={onPhotoPointerDown}
              onPointerUp={onPhotoPointerUp}
              onPointerCancel={() => { photoDragStart.current = null; }}
              onKeyDown={(event) => {
                if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
                  event.preventDefault();
                  changePhoto(event.key === 'ArrowLeft' ? -1 : 1);
                }
              }}
            >
              <AnimatePresence initial={false} mode="wait">
                <Motion.img
                  key={photo.src}
                  src={photo.src}
                  alt={t(photo.alt)}
                  width={photo.width}
                  height={photo.height}
                  draggable={false}
                  decoding="async"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                />
              </AnimatePresence>
              <span className="cv-photo-label">{isChinese ? '现场记录' : 'Field notes'}</span>
              <div className="cv-photo-controls" aria-label={isChinese ? '照片档案控制项' : 'Photo archive controls'}>
                <button
                  type="button"
                  onClick={() => changePhoto(-1)}
                  disabled={CV_PHOTOS.length === 1}
                  aria-label={isChinese ? '上一张照片' : 'Previous photo'}
                >
                  <FiArrowLeft />
                </button>
                <button
                  type="button"
                  onClick={() => changePhoto(1)}
                  disabled={CV_PHOTOS.length === 1}
                  aria-label={isChinese ? '下一张照片' : 'Next photo'}
                >
                  <FiArrowRight />
                </button>
              </div>
            </div>
            <figcaption className="cv-photo-caption">
              <strong className="cv-photo-title" aria-live="polite">{t(photo.caption)}</strong>
              <div className="cv-photo-meta">
                <span>{photo.context && <>{t(photo.context)} · </>}{isChinese ? '档案' : 'LOG'} {String(activePhoto + 1).padStart(2, '0')} / {String(CV_PHOTOS.length).padStart(2, '0')}</span>
                <span className="cv-photo-dots" aria-label={isChinese ? '照片索引' : 'Photo index'}>
                  {CV_PHOTOS.map((item, index) => (
                    <button
                      key={item.src}
                      type="button"
                      className={index === activePhoto ? 'is-active' : ''}
                      onClick={() => setActivePhoto(index)}
                      aria-label={isChinese ? `查看照片 ${index + 1}` : `View photo ${index + 1}`}
                      aria-current={index === activePhoto ? 'true' : undefined}
                    />
                  ))}
                </span>
              </div>
            </figcaption>
          </figure>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <section className="tech-panel rounded-3xl p-6 md:p-7">
            <div className="mb-7 border-b border-[var(--line)] pb-7">
              <div className="eyebrow">{isChinese ? '当前关联机构' : 'Current affiliation'}</div>
              <h2 translate="no" className="font-display mt-4 text-xl">{CURRENT_PROFILE.affiliation}</h2>
              <a href={CURRENT_PROFILE.affiliationUrl} target="_blank" rel="noopener noreferrer" translate="no" className="mt-2 inline-block text-sm leading-6 text-[var(--accent)] hover:underline">
                {CURRENT_PROFILE.affiliationName}
              </a>
              <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{isChinese ? CURRENT_PROFILE.researchZh : CURRENT_PROFILE.research}</p>
            </div>
            <div className="eyebrow">{isChinese ? '经历' : 'Experience'}</div>
            <div className="mt-6 space-y-4">
              {EXPERIENCE.map((item) => (
                <article key={`${item.role}-${item.place}`} className="border-l border-[var(--line)] py-1 pl-5">
                  <h2 className="font-display text-xl">{isChinese ? item.roleZh : item.role}</h2>
                  <div className="font-mono mt-1 text-[11px] uppercase tracking-[0.16em] text-[var(--accent)]">
                    {isChinese ? (item.placeZh || item.place) : item.place}
                  </div>
                </article>
              ))}
            </div>
          </section>

          <div className="grid gap-6">
            <section className="tech-panel rounded-3xl p-6 md:p-7">
              <div className="eyebrow">{isChinese ? '教育' : 'Education'}</div>
              <h2 className="font-display mt-4 text-xl">{isChinese ? '新加坡国立大学' : 'National University of Singapore'}</h2>
              <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                {isChinese ? <>计算机工程学士<br />创新与设计第二专业 · 数学辅修</> : <>B.Eng. in Computer Engineering<br />Second Major in Innovation &amp; Design · Minor in Mathematics</>}
              </p>
              <div className="mt-5 border-t border-[var(--line)] pt-5">
                <h3 className="font-display text-lg">{isChinese ? '上海交通大学' : 'Shanghai Jiao Tong University'}</h3>
                <p className="mt-2 text-sm text-[var(--muted)]">
                  {isChinese ? '暑期学校 · 代数与统计推断' : 'Summer School · Algebra and Statistical Inference'}
                </p>
              </div>
            </section>

            <section className="tech-panel rounded-3xl p-6 md:p-7">
              <div className="eyebrow">{isChinese ? '部分荣誉' : 'Selected recognition'}</div>
              <ul className="mt-4 space-y-3 text-sm leading-6 text-[var(--muted)]">
                <li>{isChinese ? 'CDE 创新与研究奖 · 优异奖' : 'CDE Innovation & Research Award · Merit Award'}</li>
                <li>{isChinese ? '美国大学生数学建模竞赛 · 荣誉奖' : 'Mathematical Contest in Modeling · Honorable Mention'}</li>
                <li>{isChinese ? '美国大学生数学建模竞赛 · 优异奖（Meritorious Winner）' : 'Mathematical Contest in Modeling · Meritorious Winner'}</li>
                <li>{isChinese ? 'WorldQuant BRAIN 挑战赛 · 银牌' : 'WorldQuant BRAIN Challenge · Silver Medal'}</li>
              </ul>
            </section>
          </div>

          <section id="research" aria-labelledby="research-heading" className="tech-panel rounded-3xl p-6 md:p-7 lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 id="research-heading" className="eyebrow">{isChinese ? '研究项目' : 'Selected research'}</h2>
              <Link to="/projects" className="text-sm text-[var(--accent)] hover:underline">{isChinese ? '查看完整索引' : 'See the full index'}</Link>
            </div>
            <p className="mt-5 border-l-2 border-[var(--accent)] pl-4 text-base leading-7">
              <span className="block text-sm text-[var(--muted)]">{isChinese ? '当前信号' : 'Current signal'}</span>
              <strong className="font-medium">{isChinese ? CURRENT_PROFILE.researchZh : CURRENT_PROFILE.research}</strong>
            </p>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {researchProjects.map((project) => {
                const title = isChinese && project.titleZh ? project.titleZh : project.title;
                return (
                  <article key={project.title} className="flex flex-col rounded-2xl border border-[var(--line)] bg-[var(--paper)]/70 p-5">
                    <h3 translate="no" className="font-display text-xl">{title}</h3>
                    <p className="mt-2 text-xs text-[var(--accent)]">{isChinese && project.statusZh ? project.statusZh : project.status}</p>
                    <p className="mt-3 flex-1 text-base leading-7 text-[var(--muted)]">{isChinese ? project.descriptionZh : project.description}</p>
                    <div className="mt-5 flex flex-wrap gap-5 text-sm text-[var(--accent)]">
                      <a href={project.link} target="_blank" rel="noopener noreferrer" className="hover:underline" aria-label={isChinese ? `在 GitHub 查看 ${title}` : `View ${project.title} on GitHub`}>
                        {isChinese ? '源码' : 'Source'}
                      </a>
                      {project.live && <a href={project.live} target="_blank" rel="noopener noreferrer" className="hover:underline" aria-label={isChinese ? `打开 ${title} 在线项目` : `Open live ${project.title} project`}>
                        {isChinese ? '在线' : 'Live'}
                      </a>}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          <section className="tech-panel rounded-3xl p-6 md:p-7">
            <div className="eyebrow">{isChinese ? '论文' : 'Publications'}</div>
            <div className="mt-5 space-y-5">
              {publications.map((publication) => (
                <Publication key={publication.title} publication={publication} />
              ))}
            </div>
          </section>

          <div className="grid gap-6">
            <section className="tech-panel rounded-3xl p-6 md:p-7">
              <div className="eyebrow">{isChinese ? '学术服务' : 'Academic service'}</div>
              <ul className="mt-4 space-y-3 text-sm leading-6 text-[var(--muted)]">
                <li>{isChinese ? '受邀审稿人 · EMNLP 2026 GroundLM 工作坊' : 'Invited Reviewer · EMNLP 2026 Workshop GroundLM'}</li>
                <li>{isChinese ? '受邀审稿人 · NeurIPS 2026 VLM4RWD 工作坊' : 'Invited Reviewer · NeurIPS 2026 Workshop VLM4RWD'}</li>
              </ul>
            </section>

            <section className="tech-panel rounded-3xl p-6 md:p-7">
              <div className="eyebrow">{isChinese ? '核心工具' : 'Core toolkit'}</div>
              <div className="mt-5 flex flex-wrap gap-2">
                {(isChinese ? SKILLS_ZH : SKILLS).map((skill) => (
                  <span key={skill} className="tag tag-large">
                    {skill}
                  </span>
                ))}
              </div>
            </section>
          </div>
        </div>
      </section>

    </div>
  );
};

export default CV;
