import { Directive, ElementRef, inject } from '@angular/core';

/** <details> tıklanınca yüksekliği akarak açılır ve kapanır; ortasında tıklanırsa geri döner. */
@Directive({ selector: 'details[appUnfold]', host: { '(click)': 'toggle($event)' } })
export class Unfold {
  private readonly el = inject<ElementRef<HTMLDetailsElement>>(ElementRef).nativeElement;
  private running: Animation[] = [];
  private opening = false;

  protected toggle(e: Event) {
    const summary = this.el.querySelector('summary')!;
    if (!summary.contains(e.target as Node) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    e.preventDefault();

    const body = summary.nextElementSibling as HTMLElement;
    const from = this.el.getBoundingClientRect().height;
    const opacity = this.el.open ? getComputedStyle(body).opacity : '0';
    this.opening = this.running.length ? !this.opening : !this.el.open;
    this.running.forEach((a) => a.cancel());

    this.el.open = true;
    const full = this.el.getBoundingClientRect().height;
    const to = this.opening ? full : full - body.getBoundingClientRect().height;
    this.el.style.overflow = 'clip';
    const timing = { duration: this.opening ? 520 : 380, easing: 'cubic-bezier(0.2, 0.7, 0.1, 1)', fill: 'both' as const };
    const size = this.el.animate({ height: [`${from}px`, `${to}px`] }, timing);
    const fade = body.animate(
      { opacity: [opacity, this.opening ? '1' : '0'], transform: this.opening ? ['translateY(1.2rem)', 'none'] : ['none', 'translateY(-0.6rem)'] },
      timing,
    );
    this.running = [size, fade];
    size.onfinish = () => {
      this.el.open = this.opening;
      this.el.style.overflow = '';
      this.running.forEach((a) => a.cancel());
      this.running = [];
    };
  }
}
