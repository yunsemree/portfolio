import { Component, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { me, ui } from './content';
import { Cursor } from './cursor';
import { LangService } from './lang';
import { ThemeService } from './theme';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet, Cursor],
  template: `
    <header>
      <a class="name" routerLink="/">{{ me.name }}</a>
      <div class="actions">
        <button type="button" class="theme" (click)="theme.toggle()"
          [attr.aria-label]="lang.t(theme.current() === 'dark' ? ui.toLight : ui.toDark)">
          <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
            <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" stroke-width="2" />
            <path d="M10 2a8 8 0 0 1 0 16z" fill="currentColor" />
          </svg>
        </button>
        <button type="button" (click)="lang.set(lang.current() === 'tr' ? 'en' : 'tr')"
          [attr.aria-label]="lang.current() === 'tr' ? 'Switch to English' : 'Türkçeye geç'">
          {{ lang.current() === 'tr' ? 'EN' : 'TR' }}
        </button>
        <a class="solid" [href]="'mailto:' + me.email">{{ lang.t(ui.write) }}</a>
      </div>
    </header>
    <router-outlet />
    <app-cursor />
  `,
  styles: `
    header { position: fixed; inset: 0 0 auto; z-index: 5; pointer-events: none; display: flex; justify-content: space-between; align-items: center; padding: 1.5rem var(--pad); }
    /* Altından geçen her şey buğulanır; alt kenarda buğu yumuşakça biter */
    header::before { content: ''; position: absolute; inset: 0 0 -1rem; z-index: -1; background: var(--haze); -webkit-backdrop-filter: blur(12px) saturate(1.5); backdrop-filter: blur(12px) saturate(1.5); -webkit-mask-image: linear-gradient(#000 70%, transparent); mask-image: linear-gradient(#000 70%, transparent); }
    header > * { pointer-events: auto; }
    .name { font-size: 1.25rem; font-weight: 650; letter-spacing: -0.02em; text-decoration: none; }
    .actions { display: flex; gap: 0.5rem; }
    button, .solid { font: inherit; font-size: 0.95rem; font-weight: 550; line-height: 1; min-height: 2.75rem; padding: 0 1.15rem; border: 0; border-radius: 99px; display: inline-flex; align-items: center; text-decoration: none; cursor: pointer; transition: background-color 0.2s, color 0.2s; }
    button { background: color-mix(in srgb, currentColor 10%, transparent); color: inherit; }
    .theme { width: 2.75rem; padding: 0; justify-content: center; }
    .theme svg { transition: rotate 0.3s; }
    :host-context([data-theme='light']) .theme svg { rotate: 180deg; }
    .solid { background: var(--ink); color: var(--bg); }
    button:hover { background: color-mix(in srgb, currentColor 20%, transparent); }
    .solid:hover { background: #8fb0ff; color: #050608; }
    @media (max-width: 420px) {
      .name { font-size: 1.1rem; }
      .actions { gap: 0.35rem; }
      button, .solid { padding: 0 0.9rem; }
      .theme { padding: 0; }
    }
    @media (max-width: 389px) {
      .name { font-size: 1rem; }
      button, .solid { padding: 0 0.7rem; white-space: nowrap; }
      .theme { width: 2.5rem; padding: 0; }
    }
    /* Çok dar telefonda yer kalmıyor; e-posta sayfanın altında da var */
    @media (max-width: 358px) { .solid { display: none; } }
  `,
})
export class App {
  protected readonly lang = inject(LangService);
  protected readonly theme = inject(ThemeService);
  protected readonly me = me;
  protected readonly ui = ui;
}
