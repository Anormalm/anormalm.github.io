import { Link } from 'react-router-dom';
import { HomeCounter } from '../components/RetroCounter';
import ProjectCard from '../components/ProjectCard';
import GeoSignal from '../components/GeoSignal';
import { projects } from '../data/portfolio';
import { CURRENT_PROFILE } from '../data/profile';
import { useLanguage } from '../context/LanguageContext';

const FEATURED_PROJECTS = projects.filter((project) => project.featured);

const PRINCIPLES = [
  {
    verb: 'Make',
    verbZh: '构建',
    title: 'Build the whole loop',
    titleZh: '把整个闭环做出来',
    detail: 'Research gets interesting when the model, interface, and measurement path all work together.',
    detailZh: '当模型、界面与测量路径真正协同工作时，研究才开始变得有意思。',
  },
  {
    verb: 'Test',
    verbZh: '验证',
    title: 'Claims need evidence',
    titleZh: '主张需要证据',
    detail: 'I care about reproducible evaluation, honest boundaries, and finding out why a system works.',
    detailZh: '我重视可复现的评测、诚实的边界，以及弄清系统为什么有效。',
  },
  {
    verb: 'Wander',
    verbZh: '漫游',
    title: 'Keep strange ideas alive',
    titleZh: '给奇怪的想法留条活路',
    detail: 'The useful route is not always the obvious one. I leave room for puzzles, experiments, and detours.',
    detailZh: '有用的路线不总是最显眼的那条。我会给谜题、实验和绕路留出空间。',
  },
];

const INTRO_FACTS = [
  'My academic detours include a second major in Innovation & Design and a minor in Mathematics.',
  'One question I keep returning to is whether a model understands an actual graph—or merely the order in which someone wrote it down.',
  'I’ve also benchmarked quantized vision-language models on a Jetson Orin Nano Super: tiny hardware with surprisingly big opinions.',
  'My projects wander from DeFi detection and persistent memory systems to a natural-language programming language called Linguine.',
  'I like turning abstract ideas into things you can poke: simulations, evaluation harnesses, strange interfaces, and occasionally a hidden route.',
  'Outside the technical signal, I write about mathematics, AI, systems, and whatever sits uncomfortably between them.',
  'I reached Champion in GeoGuessr (world rank #456); road markings and utility poles have become a suspiciously useful hobby.',
  'The current soundtrack is Maurice Ravel’s Gaspard de la Nuit.',
  'My working rule is simple: follow curiosity, test the claim, and keep a little weirdness in the result.',
  'Or, in fewer words: I build and code whenever I want to.',
];

const INTRO_FACTS_ZH = [
  '同时修读创新与设计第二专业，以及数学辅修。',
  '我经常追问：模型真的理解了一张图，还是只记住了它被写下来的顺序？',
  '我也在 Jetson Orin Nano Super 上评测过量化视觉语言模型——硬件很小，脾气不小。',
  '我的项目从 DeFi 欺诈检测、持久记忆系统，一路走到名为 Linguine 的自然语言编程语言。',
  '我喜欢把抽象想法变成可以亲手摆弄的东西：模拟器、评测工具、奇怪界面，偶尔还有隐藏路线。',
  '技术之外，我会写数学、AI、系统，以及那些不太愿意被归类的交界问题。',
  '我在 GeoGuessr 达到 Champion（全球第 456 名）；道路标线和电线杆也因此成了可疑的爱好。',
  '最近的工作配乐是拉威尔的《夜之幽灵》。',
  '我的工作准则很简单：跟随好奇心，验证主张，并让结果保留一点怪。',
  '再短一点：想做就做，想写就写。',
];

const Home = () => {
  const { isChinese } = useLanguage();
  const introFacts = isChinese ? INTRO_FACTS_ZH : INTRO_FACTS;

  return (
    <div className="home-page portfolio-home">
      <section className="section home-intro" aria-labelledby="home-title">
        <div className="home-heading">
          <h1 id="home-title" className="home-title">
            {isChinese ? '我构建会思考、会行动的系统。' : 'I build systems that think and move.'}
          </h1>
          <HomeCounter />
        </div>
        <div className="home-intro-copy">
          <p className="home-name">{isChinese ? '我是胡立凡。' : 'I’m Lifan Hu.'}</p>
          <p>{isChinese ? '我是新加坡国立大学计算机工程专业的学生。' : 'I’m a Computer Engineering student at NUS in Singapore.'}</p>
          <p>{isChinese ? CURRENT_PROFILE.introZh : CURRENT_PROFILE.intro}</p>
          <p>{isChinese ? '我的研究也涉及图智能、基于图证据的语言模型、边缘 AI 和分布式系统。' : 'My research also spans graph intelligence, grounded language models, edge AI, and distributed systems.'}</p>
          <div className="home-actions">
            <Link to="/projects" className="button-primary">{isChinese ? '浏览项目' : 'Explore work'}</Link>
            <Link to="/cv" className="button-secondary">{isChinese ? '查看履历' : 'View CV'}</Link>
            <Link to="/contact" className="text-link">{isChinese ? '联系' : 'Contact'}</Link>
          </div>
          <details className="home-about">
            <summary>{isChinese ? '更多关于我' : 'More about me'}</summary>
            <div className="home-about-copy">
              {introFacts.map((fact) => <p key={fact}>{fact}</p>)}
            </div>
          </details>
        </div>
      </section>

      <section id="selected-work" className="section selected-work" aria-labelledby="selected-work-title">
        <div className="section-title-row">
          <h2 id="selected-work-title">{isChinese ? '精选研究' : 'Selected research'}</h2>
          <Link to="/projects" className="text-link">{isChinese ? '全部项目' : 'All projects'}</Link>
        </div>
        <div className="projects-list">
          {FEATURED_PROJECTS.map((project) => <ProjectCard key={project.title} {...project} heading="h3" />)}
        </div>
      </section>

      <GeoSignal />

      <section className="section home-notes" aria-labelledby="home-notes-title">
        <h2 id="home-notes-title">{isChinese ? '想做就做，想写就写。' : 'I build and code whenever I want to.'}</h2>
        <div className="home-principles">
          {PRINCIPLES.map((principle) => (
            <article key={principle.title}>
              <h3>{isChinese ? principle.titleZh : principle.title}</h3>
              <p>{isChinese ? principle.detailZh : principle.detail}</p>
            </article>
          ))}
        </div>
        <p className="home-listening" id="now-playing">
          {isChinese ? '最近的工作配乐是拉威尔的《夜之幽灵》。' : 'The current soundtrack is Maurice Ravel’s Gaspard de la Nuit.'}
        </p>
      </section>

      <section className="section home-contact" aria-labelledby="home-contact-title">
        <div>
          <h2 id="home-contact-title">{isChinese ? '一起做点奇怪的东西。' : 'Let’s make something strange.'}</h2>
          <p>{isChinese ? '研究想法、智能系统、有野心的原型——或一个怎么也放不进现成框架的问题。' : 'Research ideas, intelligent systems, ambitious prototypes—or a problem that refuses to fit neatly.'}</p>
        </div>
        <Link to="/contact" className="button-secondary">{isChinese ? '开始交流' : 'Start a conversation'}</Link>
      </section>

      <footer className="section portfolio-footer">
        <span translate="no">© {new Date().getFullYear()} Lifan Hu · Anormalm</span>
        <div className="portfolio-footer-links">
          <a href="https://github.com/Anormalm" target="_blank" rel="noreferrer" translate="no">GitHub</a>
          <a href="https://www.linkedin.com/in/anormalm/" target="_blank" rel="noreferrer" translate="no">LinkedIn</a>
          <a href="https://medium.com/@hulifan55555" target="_blank" rel="noreferrer" translate="no">Medium</a>
          <a href="mailto:anormalm@outlook.com">{isChinese ? '邮箱' : 'Email'}</a>
          <Link to="/privacy">{isChinese ? '隐私' : 'Privacy'}</Link>
        </div>
      </footer>
    </div>
  );
};

export default Home;
