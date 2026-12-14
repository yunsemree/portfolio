import { Component, DOCUMENT, DestroyRef, afterRenderEffect, computed, effect, inject, input } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { me, projects, ui } from '../content';
import { LangService } from '../lang';

@Component({
  selector: 'app-project',
  imports: [RouterLink],
  templateUrl: './project.html',
  styleUrl: './project.css',
  host: { '[style.--page-bg]': 'project().bg', '[style.--page-ink]': 'project().ink' },
})
export class ProjectPage {
  readonly slug = input.required<string>();
  protected readonly lang = inject(LangService);
  protected readonly ui = ui;

  private readonly index = computed(() => Math.max(0, projects.findIndex((p) => p.slug === this.slug())));
  protected readonly project = computed(() => projects[this.index()]);
  protected readonly next = computed(() => projects[(this.index() + 1) % projects.length]);

  constructor() {
    const title = inject(Title);
    const meta = inject(Meta);
    const root = inject(DOCUMENT).documentElement;
    // Sabit üst menü bu sayfanın rengiyle buğulansın
    afterRenderEffect(() => root.style.setProperty('--page-bg', this.project().bg));
    inject(DestroyRef).onDestroy(() => root.style.removeProperty('--page-bg'));
    effect(() => {
      title.setTitle(`${this.lang.t(this.project().title)} | ${me.name}`);
      meta.updateTag({ name: 'description', content: this.lang.t(this.project().summary) });
    });
  }
}
