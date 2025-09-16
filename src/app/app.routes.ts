import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'results', loadComponent: () => import('./pages/results/results.component').then(m => m.ResultsComponent) },
  { path: 'recipe/:id', loadComponent: () => import('./pages/recipe-detail/recipe-detail.component').then(m => m.RecipeDetailComponent) },
  { path: '**', redirectTo: '' }
];
