import { DOCUMENT, Injectable, afterNextRender, inject, signal } from '@angular/core';

export type Theme = 'dark' | 'light';

/** Koyu tema varsayılandır. Kayıtlı açık temayı, sayfa çizilmeden index.html'deki betik uygular. */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly doc = inject(DOCUMENT);
  readonly current = signal<Theme>('dark');

  constructor() {
    afterNextRender(() => {
      if (this.doc.documentElement.dataset['theme'] === 'light') this.set('light');
    });
  }

  toggle() {
    this.set(this.current() === 'dark' ? 'light' : 'dark');
  }

  private set(theme: Theme) {
    const root = this.doc.documentElement;
    root.dataset['theme'] = theme;
    const bg = getComputedStyle(root).getPropertyValue('--bg').trim();
    this.doc.querySelector('meta[name="theme-color"]')?.setAttribute('content', bg);
    // Renkler değiştikten sonra haber ver; harita yeni renkleri CSS'ten okur
    this.current.set(theme);
    try {
      localStorage.setItem('theme', theme);
    } catch {}
  }
}
