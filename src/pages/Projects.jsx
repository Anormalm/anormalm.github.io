import ProjectCard from '../components/ProjectCard';
import { projects } from '../data/portfolio';
import { useLanguage } from '../context/LanguageContext';

const Projects = () => {
  const { isChinese } = useLanguage();
  return (
    <div className="min-h-screen projects-page">
      <section className="section">
        <header className="page-header">
          <h1 className="font-display text-4xl md:text-5xl">{isChinese ? '项目' : 'Projects'}</h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-[var(--muted)]">
            {isChinese
              ? '这里收录我近期在模型评测、智能体行为、图推理、多模态系统、几何学习和创意编程方面的部分工作。'
              : 'A curated set of current work across evaluation, agent behavior, graph reasoning, multimodal systems, geometric learning, and creative code.'}
          </p>
        </header>

        <div className="projects-list mt-10">
          {projects.map((project) => <ProjectCard key={project.title} {...project} />)}
        </div>
      </section>
    </div>
  );
};

export default Projects;
