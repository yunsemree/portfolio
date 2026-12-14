import { DOCUMENT, Injectable, afterNextRender, inject, signal } from '@angular/core';

export type Lang = 'tr' | 'en';
/** İki dilli metin. */
export type T = Record<Lang, string>;

@Injectable({ providedIn: 'root' })
export class LangService {
  private readonly doc = inject(DOCUMENT);
  readonly current = signal<Lang>('tr');

  constructor() {
    afterNextRender(() => {
      try {
        if (localStorage.getItem('lang') === 'en') this.set('en');
      } catch {}
    });
  }

  set(lang: Lang) {
    this.current.set(lang);
    this.doc.documentElement.lang = lang;
    try {
      localStorage.setItem('lang', lang);
    } catch {}
  }

  t(text: T): string {
    return text[this.current()];
  }
}
