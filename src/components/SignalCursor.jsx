import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { FiArrowUpRight, FiMapPin, FiMove } from 'react-icons/fi';
import { useLanguage } from '../context/LanguageContext';
import { cursorIsPositioned } from '../lib/browserInteractions';

const MODE_COPY = {
  default: ['', ''],
  open: ['OPEN', '打开'],
  read: ['READ', '阅读'],
  pin: ['PIN', '落针'],
  pull: ['PULL', '牵引'],
  drag: ['DRAG', '拖动'],
  swipe: ['SWIPE', '滑动'],
};

const SignalCursor = () => {
  const { isChinese } = useLanguage();
  const cursorRef = useRef(null);
  const [mode, setMode] = useState('default');
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    let frame = 0;
    let nextX = 0;
    let nextY = 0;

    const updatePosition = () => {
      const cursor = cursorRef.current;
      if (cursor) cursor.style.transform = `translate3d(${nextX}px, ${nextY}px, 0)`;
      // Keep the native pointer if layout ever moves the replacement off target.
      setVisible(cursorIsPositioned(cursor, nextX, nextY, window));
      frame = 0;
    };

    const hide = () => {
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0;
      setVisible(false);
    };

    const onPointerMove = (event) => {
      const target = document.elementFromPoint(event.clientX, event.clientY);
      if (!finePointer.matches || event.pointerType !== 'mouse' || document.hidden
        || document.querySelector('dialog[open]')
        || target?.closest?.('input, textarea, select, [contenteditable="true"]')) {
        hide();
        return;
      }
      nextX = event.clientX;
      nextY = event.clientY;
      if (!frame) frame = window.requestAnimationFrame(updatePosition);

      const cursorTarget = target?.closest?.('[data-cursor]');
      const nextMode = cursorTarget?.dataset.cursor || (target?.closest?.('a, button') ? 'open' : 'default');
      setMode((current) => (current === nextMode ? current : nextMode));
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', hide);
    window.addEventListener('blur', hide);
    window.addEventListener('resize', hide);
    document.addEventListener('visibilitychange', hide);
    finePointer.addEventListener('change', hide);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      document.documentElement.removeEventListener('mouseleave', hide);
      window.removeEventListener('blur', hide);
      window.removeEventListener('resize', hide);
      document.removeEventListener('visibilitychange', hide);
      finePointer.removeEventListener('change', hide);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    document.body.classList.toggle('signal-cursor-enabled', visible);
    return () => document.body.classList.remove('signal-cursor-enabled');
  }, [visible]);

  const copy = MODE_COPY[mode] || MODE_COPY.default;

  return createPortal(
    <div
      ref={cursorRef}
      className={`signal-cursor signal-cursor-${mode} ${visible ? 'is-visible' : ''}`}
      aria-hidden="true"
    >
      <span className="signal-cursor-core">
        {mode === 'pin' && <FiMapPin />}
        {(mode === 'drag' || mode === 'pull' || mode === 'swipe') && <FiMove />}
        {(mode === 'open' || mode === 'read') && <FiArrowUpRight />}
      </span>
      {copy[0] && <small>{copy[isChinese ? 1 : 0]}</small>}
    </div>, document.body,
  );
};

export default SignalCursor;
