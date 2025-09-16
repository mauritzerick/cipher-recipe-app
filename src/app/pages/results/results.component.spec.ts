import { TestBed, fakeAsync, tick, ComponentFixture } from '@angular/core/testing';
import { ResultsComponent } from './results.component';
import { RouterTestingModule } from '@angular/router/testing';
import { of, BehaviorSubject, throwError } from 'rxjs';
import { convertToParamMap } from '@angular/router';
import { RecipeService } from '../../core/services/recipe.service';
import { By } from '@angular/platform-browser';
import { Router } from '@angular/router';

const mockResults = [
  { id: '1', title: 'Chicken Curry', description: 'A tasty curry dish', imageUrl: 'chicken.jpg' },
  { id: '2', title: 'Beef Stew', description: 'Hearty beef stew', imageUrl: 'beef.jpg' },
  { id: '3', title: 'Fish and Chips', description: 'Classic British dish', imageUrl: 'fish.jpg' },
  { id: '4', title: 'Vegetable Soup', description: 'Healthy vegetable soup', imageUrl: 'soup.jpg' },
  { id: '5', title: 'Pasta Carbonara', description: 'Creamy pasta dish', imageUrl: 'pasta.jpg' },
  { id: '6', title: 'Caesar Salad', description: 'Fresh green salad', imageUrl: 'salad.jpg' },
  { id: '7', title: 'Chicken Wings', description: 'Spicy chicken wings', imageUrl: 'wings.jpg' },
  { id: '8', title: 'Beef Tacos', description: 'Mexican beef tacos', imageUrl: 'tacos.jpg' },
  { id: '9', title: 'Fish Tacos', description: 'Fresh fish tacos', imageUrl: 'fish-tacos.jpg' },
  { id: '10', title: 'Chicken Salad', description: 'Light chicken salad', imageUrl: 'chicken-salad.jpg' },
  { id: '11', title: 'Beef Burger', description: 'Juicy beef burger', imageUrl: 'burger.jpg' },
  { id: '12', title: 'Chicken Burger', description: 'Grilled chicken burger', imageUrl: 'chicken-burger.jpg' },
  { id: '13', title: 'Vegetable Stir Fry', description: 'Mixed vegetable stir fry', imageUrl: 'stir-fry.jpg' },
  { id: '14', title: 'Chicken Stir Fry', description: 'Chicken and vegetable stir fry', imageUrl: 'chicken-stir-fry.jpg' },
  { id: '15', title: 'Beef Stir Fry', description: 'Beef and vegetable stir fry', imageUrl: 'beef-stir-fry.jpg' }
];

class MockRecipeService {
  search = (q: string) => {
    const query = (q ?? '').toLowerCase().trim();
    if (!query) return of([]);
    
    const filtered = mockResults.filter(recipe => 
      recipe.title.toLowerCase().includes(query) || 
      (recipe.description?.toLowerCase().includes(query) || false)
    );
    return of(filtered);
  };
}

const qpm$ = new BehaviorSubject(convertToParamMap({ search: 'chicken' }));

describe('ResultsComponent', () => {
  let component: ResultsComponent;
  let fixture: ComponentFixture<ResultsComponent>;
  let recipeService: RecipeService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ResultsComponent, RouterTestingModule],
      providers: [
        { provide: RecipeService, useClass: MockRecipeService },
        { provide: 'ActivatedRoute', useValue: { queryParamMap: qpm$.asObservable() } as any }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ResultsComponent);
    component = fixture.componentInstance;
    recipeService = TestBed.inject(RecipeService);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Component Rendering Tests', () => {
    it('should render the main heading and navigation', () => {
      fixture.detectChanges();
      
      const heading = fixture.debugElement.query(By.css('h1'));
      const backButton = fixture.debugElement.query(By.css('button'));
      const themealdbLink = fixture.debugElement.query(By.css('a'));
      
      expect(heading.nativeElement.textContent).toContain('Search Results');
      expect(backButton.nativeElement.textContent).toContain('← Back');
      expect(themealdbLink.nativeElement.getAttribute('href')).toBe('https://www.themealdb.com');
    });
  });

  describe('Search/Filter Logic Tests', () => {
    it('should filter results by search query', fakeAsync(() => {
      fixture.detectChanges();
      tick();
      fixture.detectChanges();
      
      const results = component.results;
      expect(results.length).toBeGreaterThan(0);
      
      // All results should contain "chicken" in title or description
      results.forEach(recipe => {
        const titleMatch = recipe.title.toLowerCase().includes('chicken');
        const descMatch = recipe.description?.toLowerCase().includes('chicken') || false;
        expect(titleMatch || descMatch).toBeTruthy();
      });
    }));

    it('should handle empty search query', fakeAsync(() => {
      qpm$.next(convertToParamMap({ search: '' }));
      fixture.detectChanges();
      tick();
      fixture.detectChanges();
      
      const results = component.results;
      expect(results.length).toBe(0);
    }));

    it('should handle case-insensitive search', fakeAsync(() => {
      qpm$.next(convertToParamMap({ search: 'CHICKEN' }));
      fixture.detectChanges();
      tick();
      fixture.detectChanges();
      
      const results = component.results;
      expect(results.length).toBeGreaterThan(0);
    }));

    it('should handle search errors gracefully', fakeAsync(() => {
      const mockService = {
        search: (query: string) => throwError(() => new Error('API Error'))
      };
      
      TestBed.overrideProvider(RecipeService, { useValue: mockService });
      fixture = TestBed.createComponent(ResultsComponent);
      component = fixture.componentInstance;
      
      qpm$.next(convertToParamMap({ search: 'test' }));
      fixture.detectChanges();
      tick();
      fixture.detectChanges();
      
      const results = component.results;
      expect(results.length).toBe(0);
    }));
  });

  describe('Load More Functionality Tests', () => {
    it('should initially display 12 results', fakeAsync(() => {
      fixture.detectChanges();
      tick();
      fixture.detectChanges();
      
      const results = component.results;
      expect(results.length).toBe(12);
    }));

    it('should show load more button when there are more results', fakeAsync(() => {
      fixture.detectChanges();
      tick();
      fixture.detectChanges();
      
      const hasMore = component.hasMore;
      expect(hasMore).toBeTruthy();
    }));

    it('should load more results when load more button is clicked', fakeAsync(() => {
      fixture.detectChanges();
      tick();
      fixture.detectChanges();
      
      const initialCount = component.results.length;
      expect(initialCount).toBe(12);
      
      // Click load more
      component.loadMore();
      fixture.detectChanges();
      
      const newCount = component.results.length;
      expect(newCount).toBeGreaterThan(initialCount);
    }));

    it('should not show load more button when all results are displayed', fakeAsync(() => {
      fixture.detectChanges();
      tick();
      fixture.detectChanges();
      
      // Load all results
      while (component.hasMore) {
        component.loadMore();
      }
      fixture.detectChanges();
      
      // Should not have more results
      expect(component.hasMore).toBeFalsy();
    }));
  });

  describe('User Interactions', () => {
    it('should navigate back to home when back button is clicked', () => {
      const router = TestBed.inject(Router);
      const navigateSpy = spyOn(router, 'navigate');
      
      fixture.detectChanges();
      
      const backButton = fixture.debugElement.query(By.css('button'));
      backButton.nativeElement.click();
      
      expect(navigateSpy).toHaveBeenCalledWith(['/']);
    });
  });

  describe('Computed Properties', () => {
    it('should calculate hasMore correctly', fakeAsync(() => {
      fixture.detectChanges();
      tick();
      fixture.detectChanges();
      
      // Initially should have more results
      expect(component.hasMore).toBeTruthy();
      
      // Load all results
      while (component.hasMore) {
        component.loadMore();
      }
      
      // Should not have more results
      expect(component.hasMore).toBeFalsy();
    }));

    it('should calculate totalCount correctly', fakeAsync(() => {
      fixture.detectChanges();
      tick();
      fixture.detectChanges();
      
      const totalCount = component.totalCount;
      expect(totalCount).toBeGreaterThan(0);
    }));
  });
});