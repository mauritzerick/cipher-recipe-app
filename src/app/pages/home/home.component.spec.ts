import { TestBed, fakeAsync, tick, ComponentFixture } from '@angular/core/testing';
import { HomeComponent } from './home.component';
import { RouterTestingModule } from '@angular/router/testing';
import { of, throwError } from 'rxjs';
import { RecipeService } from '../../core/services/recipe.service';
import { By } from '@angular/platform-browser';
import { Router } from '@angular/router';

const mockResults = [
  { id: '1', title: 'Chicken Curry', description: 'A tasty curry dish', imageUrl: 'chicken.jpg' },
  { id: '2', title: 'Beef Stew', description: 'Hearty beef stew', imageUrl: 'beef.jpg' }
];

class MockRecipeService {
  search(query: string) {
    const q = (query ?? '').toLowerCase().trim();
    if (!q) return of([]);
    
    const filtered = mockResults.filter(recipe => 
      recipe.title.toLowerCase().includes(q) || 
      (recipe.description?.toLowerCase().includes(q) || false)
    );
    return of(filtered);
  }
}

describe('HomeComponent', () => {
  let component: HomeComponent;
  let fixture: ComponentFixture<HomeComponent>;
  let recipeService: RecipeService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomeComponent, RouterTestingModule],
      providers: [{ provide: RecipeService, useClass: MockRecipeService }]
    }).compileComponents();

    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    recipeService = TestBed.inject(RecipeService);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Component Rendering Tests', () => {
    it('should render the main heading and search form', () => {
      fixture.detectChanges();
      
      const heading = fixture.debugElement.query(By.css('h1'));
      const searchInput = fixture.debugElement.query(By.css('input[type="search"]'));
      const searchButton = fixture.debugElement.query(By.css('button[type="button"]'));
      
      expect(heading.nativeElement.textContent).toContain('Cipher Sports Coding Exercises');
      expect(searchInput.nativeElement.placeholder).toBe('start typing to search');
      expect(searchButton.nativeElement.textContent).toContain('Search');
    });

    it('should render navigation with correct links', () => {
      fixture.detectChanges();
      
      const nav = fixture.debugElement.query(By.css('nav'));
      const recipeFinderLink = nav.query(By.css('a:first-child'));
      const themealdbLink = nav.query(By.css('a:last-child'));
      
      expect(recipeFinderLink.nativeElement.textContent).toContain('RecipeFinder');
      expect(themealdbLink.nativeElement.getAttribute('href')).toBe('https://www.themealdb.com');
      expect(themealdbLink.nativeElement.getAttribute('target')).toBe('_blank');
    });
  });

  describe('Search/Filter Logic Tests', () => {
    it('should filter recipes by title', fakeAsync(() => {
      fixture.detectChanges();
      
      // Search for "chicken"
      component.search.setValue('chicken');
      tick(200);
      fixture.detectChanges();
      
      const suggestions = component.suggestions;
      expect(suggestions.length).toBe(1);
      expect(suggestions[0].title).toBe('Chicken Curry');
    }));

    it('should filter recipes by description', fakeAsync(() => {
      fixture.detectChanges();
      
      // Search for "hearty"
      component.search.setValue('hearty');
      tick(200);
      fixture.detectChanges();
      
      const suggestions = component.suggestions;
      expect(suggestions.length).toBe(1);
      expect(suggestions[0].title).toBe('Beef Stew');
    }));

    it('should return empty array for empty search', fakeAsync(() => {
      fixture.detectChanges();
      
      // Search with empty string
      component.search.setValue('');
      tick(200);
      fixture.detectChanges();
      
      const suggestions = component.suggestions;
      expect(suggestions.length).toBe(0);
    }));

    it('should handle case-insensitive search', fakeAsync(() => {
      fixture.detectChanges();
      
      // Search with mixed case
      component.search.setValue('CHICKEN');
      tick(200);
      fixture.detectChanges();
      
      const suggestions = component.suggestions;
      expect(suggestions.length).toBe(1);
      expect(suggestions[0].title).toBe('Chicken Curry');
    }));

    it('should debounce search input', fakeAsync(() => {
      fixture.detectChanges();
      
      const searchSpy = spyOn(recipeService, 'search').and.callThrough();
      
      // Type multiple characters quickly
      component.search.setValue('c');
      tick(100);
      component.search.setValue('ch');
      tick(100);
      component.search.setValue('chi');
      tick(100);
      component.search.setValue('chicken');
      tick(200); // Wait for debounce
      fixture.detectChanges();
      
      // Should only call search once after debounce
      expect(searchSpy).toHaveBeenCalledTimes(1);
      expect(searchSpy).toHaveBeenCalledWith('chicken');
    }));

    it('should handle search errors gracefully', fakeAsync(() => {
      // Create a mock service that throws an error
      const mockService = {
        search: (query: string) => throwError(() => new Error('API Error'))
      };
      
      // Override the service before creating the component
      TestBed.overrideProvider(RecipeService, { useValue: mockService });
      fixture = TestBed.createComponent(HomeComponent);
      component = fixture.componentInstance;
      
      fixture.detectChanges();
      
      // Search should not crash
      component.search.setValue('test');
      tick(200);
      fixture.detectChanges();
      
      const suggestions = component.suggestions;
      expect(suggestions.length).toBe(0);
      expect(component.loading).toBe(false);
    }));
  });

  describe('User Interactions', () => {
    it('should navigate to results on Enter key', () => {
      const router = TestBed.inject(Router);
      const navigateSpy = spyOn(router, 'navigate');
      
      fixture.detectChanges();
      
      const searchInput = fixture.debugElement.query(By.css('input[type="search"]'));
      searchInput.nativeElement.value = 'chicken';
      searchInput.nativeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
      
      expect(navigateSpy).toHaveBeenCalledWith(['/results'], { queryParams: { search: 'chicken' } });
    });

    it('should navigate to results on search button click', () => {
      const router = TestBed.inject(Router);
      const navigateSpy = spyOn(router, 'navigate');
      
      fixture.detectChanges();
      
      const searchInput = fixture.debugElement.query(By.css('input[type="search"]'));
      searchInput.nativeElement.value = 'beef';
      
      const searchButton = fixture.debugElement.query(By.css('button[type="button"]'));
      searchButton.nativeElement.click();
      
      expect(navigateSpy).toHaveBeenCalledWith(['/results'], { queryParams: { search: 'beef' } });
    });
  });
});