'use client';

import { useState, useEffect, useRef, ReactNode } from 'react';

type Props = { children: ReactNode; value: string };

export default function LangFade({ children, value }: Props) {
  const [shown, setShown] = useState(children);
  const [out, setOut] = useState(false);
  const lastValue = useRef(value);

  useEffect(() => {
    if (lastValue.current === value) return;
    lastValue.current = value;
    setOut(true);
    const id = setTimeout(() => {
      setShown(children);
      setOut(false);
    }, 180);
    return () => clearTimeout(id);
  }, [value, children]);

  useEffect(() => {
    if (!out) setShown(children);
  }, [children]);

  return <span className={`lang-fade${out ? ' is-out' : ''}`}>{shown}</span>;
}
