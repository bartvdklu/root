'use client';

import LangFade from './LangFade';

type Props = {
  cmd: string;
  value: string;
  fadeKey: string;
  onClick: () => void;
  ariaLabel: string;
};

export default function TermToggle({ cmd, value, fadeKey, onClick, ariaLabel }: Props) {
  return (
    <button className="term-toggle no-theme-tx" onClick={onClick} aria-label={ariaLabel} title={ariaLabel}>
      <span className="tt-prompt">$</span>
      <span className="tt-cmd">{cmd}</span>
      <span className="tt-arg">
        <LangFade value={fadeKey}>{value}</LangFade>
      </span>
    </button>
  );
}
