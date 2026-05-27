'use client';

import { useEffect } from 'react';

export default function RevealWrapper() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('.reveal:not(.is-in)'));
    if (!els.length) return;

    const fallback = setTimeout(() => {
      els.forEach((el) => el.classList.add('is-in'));
    }, 900);

    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-in'));
      return () => clearTimeout(fallback);
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0, rootMargin: '0px 0px 80px 0px' }
    );

    requestAnimationFrame(() => {
      const vh = window.innerHeight || document.documentElement.clientHeight;
      els.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < vh && r.bottom > 0) {
          el.classList.add('is-in');
        } else {
          io.observe(el);
        }
      });
    });

    return () => {
      clearTimeout(fallback);
      io.disconnect();
    };
  });

  return null;
}
