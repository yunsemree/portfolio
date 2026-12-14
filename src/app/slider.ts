import { Component, DestroyRef, ElementRef, afterNextRender, computed, inject, input, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Project, ui } from './content';
import { LangService } from './lang';

/** Proje kartının görselleri: önce çizim, ardından ürünün ekranları. */
@Component({
  selector: 'app-slider',
  imports: [RouterLink],
  templateUrl: './slider.html',
  styleUrl: './slider.css',
  host: {
    '[class.away]': '!visible()',
    '[class.held]': 'held()',
  },
})
export class Slider {
  readonly project = input.required<Project>();
  protected readonly lang = inject(LangService);
  protected readonly ui = ui;
  protected readonly index = signal(0);
  /** Ziyaretçi kendisi ilerlettiyse otomatik geçiş durur */
  protected readonly held = signal(false);
  protected readonly visible = signal(false);
  /** Ekranlar, kart görünür alana yaklaşınca indirilir */
  protected readonly near = signal(false);
  protected readonly count = computed(() => this.project().shots.length + 1);
  protected readonly slides = computed(() => Array.from({ length: this.count() }, (_, i) => i));
  private drag: { x: number; left: number; moved: boolean } | null = null;
  private readonly track = viewChild.required<ElementRef<HTMLElement>>('track');

  constructor() {
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      const el = this.track().nativeElement;
      const near = new IntersectionObserver(([e]) => e.isIntersecting && this.near.set(true), { rootMargin: '600px' });
      const seen = new IntersectionObserver(([e]) => this.visible.set(e.isIntersecting), { threshold: 0.6 });
      // Sürükleyip bırakınca bağlantı açılmasın; routerLink'ten önce yakalanır
      const swallow = (e: Event) => {
        if (!this.drag?.moved) return;
        e.preventDefault();
        e.stopImmediatePropagation();
      };
      el.addEventListener('click', swallow, { capture: true });
      near.observe(el);
      seen.observe(el);
      destroy.onDestroy(() => {
        near.disconnect();
        seen.disconnect();
      });
    });
  }

  protected scrolled() {
    const el = this.track().nativeElement;
    this.index.set(Math.round(el.scrollLeft / el.clientWidth));
  }

  // Tarayıcının kendi yatay kaydırması bazı açılışlarda dokunmayı kaçırıp geri gidiyordu;
  // sürüklemeyi bu yüzden burası yönetir (dikey kaydırma tarayıcıda, bkz. touch-action).
  protected down(e: PointerEvent) {
    if (e.isPrimary && e.button === 0) this.drag = { x: e.clientX, left: this.track().nativeElement.scrollLeft, moved: false };
  }

  protected move(e: PointerEvent) {
    const drag = this.drag;
    if (!drag || !e.isPrimary) return;
    const el = this.track().nativeElement;
    if (!drag.moved) {
      if (Math.abs(e.clientX - drag.x) < 8) return;
      drag.moved = true;
      this.held.set(true);
      el.setPointerCapture(e.pointerId);
      el.style.scrollSnapType = 'none';
    }
    el.scrollLeft = drag.left + drag.x - e.clientX;
  }

  protected up(e: PointerEvent) {
    const drag = this.drag;
    if (!drag?.moved) {
      this.drag = null;
      return;
    }
    const el = this.track().nativeElement;
    const from = Math.round(drag.left / el.clientWidth);
    const pulled = drag.x - e.clientX;
    const step = e.type === 'pointerup' && Math.abs(pulled) > 40 ? Math.sign(pulled) : 0;
    this.go(Math.min(this.count() - 1, Math.max(0, from + step)));
    // Sürüklemenin ardından gelen tıklama yutulduktan sonra sıfırlanır
    setTimeout(() => (this.drag = null));
    setTimeout(() => (el.style.scrollSnapType = ''), 700);
  }

  protected pick(i: number) {
    this.held.set(true);
    this.go(i);
  }

  /** Alttaki çizgi dolunca sıradaki görsele geçer */
  protected advance() {
    this.go((this.index() + 1) % this.count());
  }

  private go(i: number) {
    const el = this.track().nativeElement;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollTo({ left: i * el.clientWidth, behavior: still ? 'instant' : 'smooth' });
  }
}
