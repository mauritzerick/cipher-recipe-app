import { TestBed, ComponentFixture } from '@angular/core/testing';
import { HomeComponent } from './pages/home/home.component';
import { ResultsComponent } from './pages/results/results.component';
import { RecipeDetailComponent } from './pages/recipe-detail/recipe-detail.component';
import { RouterTestingModule } from '@angular/router/testing';
import { of, BehaviorSubject } from 'rxjs';
import { RecipeService } from './core/services/recipe.service';
import { By } from '@angular/platform-browser';
import { Router, ActivatedRoute, convertToParamMap } from '@angular/router';

// Simple mock data
const mockRecipes = [
  { id: '1', title: 'Chicken Curry', description: 'A tasty curry dish', imageUrl: 'chicken.jpg' },
  { id: '2', title: 'Beef Stew', description: 'Hearty beef stew', imageUrl: 'beef.jpg' },
  { id: '3', title: 'Fish and Chips', description: 'Classic British dish', imageUrl: 'fish.jpg' }
];

// Simple mock service
class MockRecipeService {
  search(query: string) {
    if (!query) return of([]);
    return of(mockRecipes.filter(recipe => recipe.title.toLowerCase().includes(query.toLowerCase())));
  }
  
  getById(id: string) {
    const found = mockRecipes.find(recipe => recipe.id === id);
    return of(found || null);
  }
}

describe('Recipe App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        HomeComponent,
        ResultsComponent,
        RecipeDetailComponent,
        RouterTestingModule
      ],
      providers: [
        { provide: RecipeService, useClass: MockRecipeService }
      ]
    }).compileComponents();
  });

  describe('HomeComponent', () => {
    let component: HomeComponent;
    let fixture: ComponentFixture<HomeComponent>;

    beforeEach(() => {
      fixture = TestBed.createComponent(HomeComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });

    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should show search input', () => {
      const input = fixture.debugElement.query(By.css('input'));
      expect(input).toBeTruthy();
    });

    it('should show suggestions when typing', () => {
      component.search.setValue('chicken');
      fixture.detectChanges();
      // Wait for debounce and async operations
      setTimeout(() => {
        fixture.detectChanges();
        expect(component.suggestions.length).toBeGreaterThan(0);
      }, 400);
    });
  });

  describe('ResultsComponent', () => {
    let component: ResultsComponent;
    let fixture: ComponentFixture<ResultsComponent>;

    beforeEach(() => {
      fixture = TestBed.createComponent(ResultsComponent);
      component = fixture.componentInstance;
      component.allResults = mockRecipes;
      component.displayedCount = 2;
      component.q = 'test';
      component.loading = false;
      fixture.detectChanges();
    });

    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should show recipe cards', () => {
      const cards = fixture.debugElement.queryAll(By.css('.recipe-card'));
      expect(cards.length).toBe(2);
    });

    it('should load more recipes', () => {
      const initialCount = component.results.length;
      component.loadMore();
      expect(component.results.length).toBeGreaterThan(initialCount);
    });
  });

  describe('RecipeDetailComponent', () => {
    let component: RecipeDetailComponent;
    let fixture: ComponentFixture<RecipeDetailComponent>;

    beforeEach(() => {
      fixture = TestBed.createComponent(RecipeDetailComponent);
      component = fixture.componentInstance;
      component.recipe = mockRecipes[0];
      component.loading = false;
      component.error = null;
      fixture.detectChanges();
    });

    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should show recipe title', () => {
      const title = fixture.debugElement.query(By.css('h2'));
      expect(title.nativeElement.textContent).toContain('Chicken Curry');
    });
  });
});