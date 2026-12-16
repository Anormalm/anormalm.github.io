import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion as Motion, useReducedMotion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { FiArrowRight, FiCommand, FiCornerDownLeft, FiSearch, FiX } from 'react-icons/fi';
import { useLanguage } from '../context/LanguageContext';
import { keepItemVisible } from '../lib/browserInteractions';

const NAV_COMMANDS = [
  ['Home', '首页', '/', 'home start'],
  ['Projects', '项目', '/projects', 'work projects research'],
  ['Writing', '文章', '/writings', 'essays medium writing'],
  ['Lab', '实验室', '/lab', 'lab physics canvas'],
  ['CV', '履历', '/cv', 'resume cv experience'],
  ['Contact', '联系', '/contact', 'email contact'],
  ['Hidden node', '隐藏节点', '/node', 'secret node ghost'],
  ['Visitor counts', '访客统计', '/visitors', 'visitors analytics traffic stats counts'],
];

const CommandPalette = ({ onToggleGlitch }) => {
  const navigate = useNavigate();
  const { isChinese, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);
  const dialogRef = useRef(null);
  const listRef = useRef(null);
  const reduceMotion = useReducedMotion();

  const commands = useMemo(() => [
    ...NAV_COMMANDS.map(([label, labelZh, path, keywords]) => ({
      id: path,
      label: isChinese ? labelZh : label,
      meta: isChinese ? '前往页面' : 'Go to page',
      keywords,
      run: () => navigate(path),
    })),
    {
      id: 'ghost',
      label: isChinese ? '唤醒幽灵信号' : 'Wake the ghost signal',
      meta: isChinese ? '首页彩蛋' : 'Home easter egg',
      keywords: 'ghost home signal',
      run: () => {
        sessionStorage.setItem('anormalm-ghost-on-arrival', '1');
        navigate('/');
        window.dispatchEvent(new Event('anormalm:ghost'));
      },
    },
    {
      id: 'chaos',
      label: isChinese ? '随机化实验室' : 'Randomize the Lab',
      meta: isChinese ? '混沌种子' : 'Chaos seed',
      keywords: 'chaos random lab experiment',
      run: () => {
        sessionStorage.setItem('anormalm-chaos-on-arrival', '1');
        navigate('/lab');
        window.dispatchEvent(new Event('anormalm:chaos'));
      },
    },
    {
      id: 'ravel',
      label: isChinese ? '定位当前配乐' : 'Find the current soundtrack',
      meta: 'Ravel / Gaspard de la Nuit',
      keywords: 'ravel music soundtrack gaspard',
      run: () => navigate('/#now-playing'),
    },
    {
      id: 'glitch',
      label: isChinese ? '切换故障模式' : 'Toggle glitch mode',
      meta: 'CTRL + SHIFT + G',
      keywords: 'glitch visual easter egg',
      run: onToggleGlitch,
    },
    {
      id: 'language',
      label: isChinese ? '选择语言' : 'Choose a language',
      meta: isChinese ? '32 种语言' : '32 languages',
      keywords: 'language translate english chinese 中文',
      run: () => window.dispatchEvent(new Event('anormalm:languages')),
    },
  ], [isChinese, navigate, onToggleGlitch]);

  const normalizedQuery = query.trim().toLowerCase();
  const visibleCommands = normalizedQuery
    ? commands.filter((command) => `${t(command.label)} ${t(command.meta)} ${command.label} ${command.keywords}`.toLowerCase().includes(normalizedQuery))
    : commands;

  useEffect(() => {
    const onKeyDown = (event) => {
      if (document.querySelector('dialog[open]') && !dialogRef.current?.open) return;
      const target = event.target;
      const isTyping = target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target?.isContentEditable;
      const isShortcut = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k';
      const isSlash = event.key === '/' && !isTyping && !event.metaKey && !event.ctrlKey && !event.altKey;

      if (isShortcut || isSlash) {
        event.preventDefault();
        setOpen((current) => !current);
      }
    };

    const onOpen = () => setOpen(true);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('anormalm:palette', onOpen);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('anormalm:palette', onOpen);
    };
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!open) {
      if (dialog.open) dialog.close();
      return undefined;
    }
    setQuery('');
    setActiveIndex(0);
    if (!dialog.open) dialog.showModal();
    const frame = window.requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
    return () => {
      window.cancelAnimationFrame(frame);
      if (dialog.open) dialog.close();
    };
  }, [open]);

  useEffect(() => {
    if (open) keepItemVisible(listRef.current, listRef.current?.children[activeIndex]);
  }, [open, activeIndex, normalizedQuery]);

  const execute = (command) => {
    if (!command) return;
    // Release this modal before a command opens another one (the language picker).
    dialogRef.current?.close();
    setOpen(false);
    command.run();
  };

  const onInputKeyDown = (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((index) => (index + 1) % Math.max(visibleCommands.length, 1));
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((index) => (index - 1 + Math.max(visibleCommands.length, 1)) % Math.max(visibleCommands.length, 1));
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      execute(visibleCommands[activeIndex]);
    }
  };

  return createPortal(
    <dialog
      ref={dialogRef}
      className="command-backdrop"
      aria-label={isChinese ? '命令面板' : 'Command palette'}
      onCancel={(event) => { event.preventDefault(); setOpen(false); }}
      onClose={() => setOpen(false)}
      onKeyDown={(event) => {
        if (event.key !== 'Tab') return;
        const controls = [...event.currentTarget.querySelectorAll('button:not([tabindex="-1"]), input')];
        const index = controls.indexOf(document.activeElement);
        event.preventDefault();
        controls[(index + (event.shiftKey ? -1 : 1) + controls.length) % controls.length]?.focus({ preventScroll: true });
      }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) setOpen(false);
      }}
    >
      {open && (
          <Motion.section
            className="command-palette"
            initial={{ opacity: 0, y: reduceMotion ? 0 : -18, scale: reduceMotion ? 1 : 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: reduceMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="command-header">
              <FiCommand aria-hidden="true" />
              <span>ANORMALM / COMMAND</span>
              <button type="button" onClick={() => setOpen(false)} aria-label={isChinese ? '关闭命令面板' : 'Close command palette'}><FiX /></button>
            </div>
            <label className="command-search">
              <FiSearch aria-hidden="true" />
              <input
                ref={inputRef}
                value={query}
                onChange={(event) => { setQuery(event.target.value); setActiveIndex(0); }}
                onKeyDown={onInputKeyDown}
                role="combobox"
                aria-autocomplete="list"
                aria-expanded="true"
                aria-controls="command-results"
                aria-activedescendant={visibleCommands[activeIndex] ? `command-option-${activeIndex}` : undefined}
                placeholder={isChinese ? '输入命令…' : 'Type a command…'}
                aria-label={isChinese ? '搜索命令' : 'Search commands'}
              />
              <kbd>ESC</kbd>
            </label>
            <div ref={listRef} id="command-results" className="command-list" role="listbox" aria-label={isChinese ? '命令面板' : 'Command palette'}>
              {visibleCommands.map((command, index) => (
                <button
                  key={command.id}
                  type="button"
                  role="option"
                  id={`command-option-${index}`}
                  tabIndex={-1}
                  aria-selected={index === activeIndex}
                  className={index === activeIndex ? 'is-active' : ''}
                  onMouseMove={(event) => {
                    if (event.movementX || event.movementY) setActiveIndex(index);
                  }}
                  onClick={() => execute(command)}
                >
                  <span><strong>{command.label}</strong><small>{command.meta}</small></span>
                  {index === activeIndex ? <FiCornerDownLeft /> : <FiArrowRight />}
                </button>
              ))}
              {!visibleCommands.length && <p>{isChinese ? '没有匹配的信号。' : 'No matching signal.'}</p>}
            </div>
            <div className="command-footer"><span>↑↓ {isChinese ? '选择' : 'select'}</span><span>↵ {isChinese ? '打开' : 'open'}</span><span>/ {isChinese ? '再次唤醒' : 'to wake'}</span></div>
          </Motion.section>
      )}
    </dialog>, document.body,
  );
};

export default CommandPalette;
