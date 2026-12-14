import { DOCUMENT, Injectable, afterNextRender, inject, signal } from '@angular/core';

export type Theme = 'dark' | 'light';

/** Açık tema varsayılandır. Kayıtlı koyu temayı, sayfa çizilmeden index.html'deki betik uygular. */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly doc = inject(DOCUMENT);
  readonly current = signal<Theme>('light');

  constructor() {
    afterNextRender(() => {
      if (this.doc.documentElement.dataset['theme'] === 'dark') this.set('dark');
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
