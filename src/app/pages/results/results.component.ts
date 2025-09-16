import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { RecipeService } from '../../core/services/recipe.service';
import { Recipe } from '../../core/models/recipe';
import { Subscription, switchMap } from 'rxjs';

@Component({
  selector: 'app-results',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './results.component.html',
  styleUrls: ['./results.component.scss']
})
export class ResultsComponent implements OnInit, OnDestroy {
  private sub?: Subscription;
  q = '';
  loading = false;
  allResults: Recipe[] = [];
  displayedCount = 12;

  constructor(private ar: ActivatedRoute, private recipes: RecipeService, private router: Router) {}

  ngOnInit(): void {
    this.sub = this.ar.queryParamMap.pipe(
      switchMap((params) => {
        const query = (params.get('search') ?? '').trim();
        this.q = query;
        this.loading = true;
        return this.recipes.search(query);
      })
    ).subscribe({
      next: (list) => {
        this.allResults = list || [];
        this.displayedCount = 12;
        this.loading = false;
      },
      error: () => {
        this.allResults = [];
        this.displayedCount = 12;
        this.loading = false;
      }
    });
  }

  ngOnDestroy(): void { 
    this.sub?.unsubscribe(); 
  }

  get results(): Recipe[] {
    return this.allResults.slice(0, this.displayedCount);
  }

  get hasMore(): boolean {
    return this.displayedCount < this.allResults.length;
  }

  get totalCount(): number {
    return this.allResults.length;
  }

  backToHome(): void { 
    this.router.navigate(['/']); 
  }

  goToDetail(id: string): void { 
    this.router.navigate(['/recipe', id]); 
  }

  loadMore(): void {
    this.displayedCount += 12;
  }
}