import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Subscription, switchMap } from 'rxjs';
import { RecipeService } from '../../core/services/recipe.service';
import { Recipe } from '../../core/models/recipe';

@Component({
  selector: 'app-recipe-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './recipe-detail.component.html',
  styleUrls: ['./recipe-detail.component.scss']
})
export class RecipeDetailComponent implements OnInit, OnDestroy {
  private sub?: Subscription;
  recipe: Recipe | null = null;
  loading = true;
  error: string | null = null;

  constructor(private route: ActivatedRoute, private recipeService: RecipeService, private router: Router) {}

  ngOnInit(): void {
    this.sub = this.route.paramMap.pipe(
      switchMap((params) => {
        const id = params.get('id');
        this.loading = true;
        this.error = null;
        if (!id) {
          this.error = 'Recipe ID is missing.';
          this.loading = false;
          return [];
        }
        return this.recipeService.getById(id);
      })
    ).subscribe({
      next: (recipe) => {
        this.recipe = recipe;
        this.loading = false;
        if (!recipe) {
          this.error = 'Recipe not found.';
        }
      },
      error: (err) => {
        console.error('Error fetching recipe:', err);
        this.error = 'Failed to load recipe details. Please try again.';
        this.loading = false;
      }
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  goBack(): void {
    this.router.navigate(['/']);
  }

  goToResults(): void {
    this.router.navigate(['/results']);
  }
}