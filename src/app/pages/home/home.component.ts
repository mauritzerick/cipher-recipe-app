import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { RecipeService } from '../../core/services/recipe.service';
import { Recipe } from '../../core/models/recipe';
import { Subscription, debounceTime, distinctUntilChanged, switchMap, of, startWith, filter } from 'rxjs';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit, OnDestroy {
  private sub?: Subscription;
  search = new FormControl('');
  loading = false;
  suggestions: Recipe[] = [];

  constructor(private router: Router, private recipes: RecipeService) {}

  ngOnInit(): void {
    this.loadRandomRecipes();
    
    this.sub = this.search.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      filter((q): q is string => q !== null && q !== undefined && q.trim().length > 0),
      switchMap(q => {
        this.loading = true;
        return this.recipes.search(q);
      })
    ).subscribe({
      next: list => { 
        this.suggestions = (list || []).slice(0, 6); 
        this.loading = false; 
      },
      error: () => { 
        this.loading = false; 
      }
    });
  }

  private loadRandomRecipes(): void {
    this.loading = true;
    this.recipes.getRandomRecipes().subscribe({
      next: list => {
        this.suggestions = (list || []).slice(0, 6);
        this.loading = false;
      },
      error: () => {
        this.suggestions = [];
        this.loading = false;
      }
    });
  }

  ngOnDestroy(): void { 
    this.sub?.unsubscribe(); 
  }

  goToResults(): void {
    const q = this.search.value?.trim() || '';
    this.router.navigate(['/results'], { queryParams: { search: q } });
  }

  goToDetail(id: string): void {
    this.router.navigate(['/recipe', id]);
  }
}