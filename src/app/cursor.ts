import { Component, DestroyRef, ElementRef, afterNextRender, inject, viewChild } from '@angular/core';

// İmleç yerine soluk beyaz bir yuvarlak. Yalnızca fare varken devreye girer;
// dokunmatikte ve betik çalışmadığında sistemin kendi imleci kalır.
@Component({
  selector: 'app-cursor',
  template: `<i #dot></i>`,
  styles: `
    :host { display: contents; }
    /* Zemin renginde ince kenar, kendi renginin üstünde kaybolmasın diye */
    i { position: fixed; top: -0.625rem; left: -0.625rem; z-index: 99; width: 1.25rem; height: 1.25rem; border-radius: 50%; background: color-mix(in srgb, var(--ink) 45%, transparent); box-shadow: 0 0 0 1px color-mix(in srgb, var(--bg) 45%, transparent); pointer-events: none; opacity: 0; transition: scale 0.2s ease-out, opacity 0.15s, background-color 0.2s; }
    i.on { opacity: 1; }
    i.over { scale: 2; background: color-mix(in srgb, var(--ink) 30%, transparent); }
    i.down { scale: 0.75; }
    i.over.down { scale: 1.6; }
  `,
})
export class Cursor {
  private readonly dot = viewChild.required<ElementRef<HTMLElement>>('dot');
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    afterNextRender(() => {
      const dot = this.dot().nativeElement;
      const root = document.documentElement;
      const abort = new AbortController();
      const { signal } = abort;

      const move = (e: PointerEvent) => {
        const mouse = e.pointerType === 'mouse';
        root.classList.toggle('round-cursor', mouse);
        dot.classList.toggle('on', mouse);
        if (!mouse) return;
        dot.style.translate = `${e.clientX}px ${e.clientY}px`;
        const target = e.target as HTMLElement;
        // Haritada tutulacak bir şey varsa canvas kendi imlecini ayarlar
        dot.classList.toggle('over', !!target.closest?.('a, button, summary') || !!target.style?.cursor);
        dot.classList.toggle('down', e.buttons > 0);
      };
      for (const type of ['pointermove', 'pointerdown', 'pointerup'] as const) document.addEventListener(type, move, { signal });
      root.addEventListener('pointerleave', () => dot.classList.remove('on'), { signal });
      this.destroyRef.onDestroy(() => {
        abort.abort();
        root.classList.remove('round-cursor');
      });
    });
  }
}
