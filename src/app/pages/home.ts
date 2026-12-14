import { Component, effect, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { jobs, me, projects, schools, tools, ui } from '../content';
import { Network } from '../hero/network';
import { LangService } from '../lang';
import { Slider } from '../slider';
import { Unfold } from '../unfold';

@Component({
  selector: 'app-home',
  imports: [Network, RouterLink, Slider, Unfold],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  protected readonly lang = inject(LangService);
  protected readonly me = me;
  protected readonly ui = ui;
  protected readonly projects = projects;
  protected readonly jobs = jobs;
  protected readonly tools = tools;
  protected readonly schools = schools;

  constructor() {
    const title = inject(Title);
    const meta = inject(Meta);
    effect(() => {
      title.setTitle(`${me.name}, backend ${this.lang.t({ tr: 'geliştirici', en: 'developer' })}`);
      meta.updateTag({ name: 'description', content: this.lang.t(ui.intro) });
    });
  }
}
