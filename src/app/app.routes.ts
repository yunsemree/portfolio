import { Routes } from '@angular/router';
import { Home } from './pages/home';
import { ProjectPage } from './pages/project';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'proje/:slug', component: ProjectPage },
  { path: '**', redirectTo: '' },
];
