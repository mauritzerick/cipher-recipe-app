import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { RecipeDetailComponent } from './recipe-detail.component';
import { RouterTestingModule } from '@angular/router/testing';
import { of, throwError, BehaviorSubject } from 'rxjs';
import { convertToParamMap } from '@angular/router';
import { RecipeService } from '../../core/services/recipe.service';
import { By } from '@angular/platform-browser';
import { Router } from '@angular/router';

const mockRecipe = {
  id: '1',
  title: 'Chicken Curry',
  description: 'A delicious and spicy chicken curry dish',
  imageUrl: 'chicken-curry.jpg',
  ingredients: [
    '2 lbs chicken, cut into pieces',
    '1 large onion, diced',
    '3 cloves garlic, minced',
    '1 inch ginger, grated',
    '2 tbsp curry powder',
    '1 can coconut milk',
    '2 tbsp vegetable oil',
    'Salt to taste'
  ],
  steps: [
    'Heat oil in a large pot over medium heat',
    'Add diced onion and cook until translucent',
    'Add garlic and ginger, cook for 1 minute',
    'Add chicken pieces and cook until browned',
    'Add curry powder and stir to coat chicken',
    'Pour in coconut milk and bring to a simmer',
    'Cover and cook for 30 minutes until chicken is tender',
    'Season with salt and serve hot'
  ]
};

class MockRecipeService {
  getById = (id: string) => {
    if (id === '1') {
      return of(mockRecipe);
    } else if (id === 'error') {
      return throwError(() => new Error('Recipe not found'));
    } else {
      return of(null);
    }
  };
}

const paramMap$ = new BehaviorSubject(convertToParamMap({ id: '1' }));

describe('RecipeDetailComponent', () => {
  let component: RecipeDetailComponent;
  let fixture: ComponentFixture<RecipeDetailComponent>;
  let recipeService: RecipeService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RecipeDetailComponent, RouterTestingModule],
      providers: [
        { provide: RecipeService, useClass: MockRecipeService },
        { provide: 'ActivatedRoute', useValue: { paramMap: paramMap$.asObservable() } as any }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(RecipeDetailComponent);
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
      const buttons = fixture.debugElement.queryAll(By.css('button'));
      
      expect(heading.nativeElement.textContent).toContain('Recipe Details');
      expect(buttons.length).toBeGreaterThan(0);
    });
  });

  describe('Search/Filter Logic Tests', () => {
    it('should fetch recipe by ID from route parameters', fakeAsync(() => {
      const getByIdSpy = spyOn(recipeService, 'getById').and.callThrough();
      
      fixture.detectChanges();
      tick();
      fixture.detectChanges();
      
      expect(getByIdSpy).toHaveBeenCalledWith('1');
      expect(component.recipe).toEqual(mockRecipe);
    }));

    it('should handle missing recipe ID', fakeAsync(() => {
      paramMap$.next(convertToParamMap({}));
      fixture.detectChanges();
      tick();
      fixture.detectChanges();
      
      expect(component.error).toBe('Recipe ID is missing.');
      expect(component.loading).toBe(false);
    }));

    it('should handle recipe not found', fakeAsync(() => {
      paramMap$.next(convertToParamMap({ id: 'nonexistent' }));
      fixture.detectChanges();
      tick();
      fixture.detectChanges();
      
      expect(component.recipe).toBeNull();
      expect(component.error).toBe('Recipe not found.');
    }));

    it('should handle API errors gracefully', fakeAsync(() => {
      paramMap$.next(convertToParamMap({ id: 'error' }));
      fixture.detectChanges();
      tick();
      fixture.detectChanges();
      
      expect(component.error).toBe('Failed to load recipe details. Please try again.');
      expect(component.loading).toBe(false);
    }));
  });

  describe('User Interactions', () => {
    it('should navigate back to home when back button is clicked', () => {
      const router = TestBed.inject(Router);
      const navigateSpy = spyOn(router, 'navigate');
      
      fixture.detectChanges();
      
      const buttons = fixture.debugElement.queryAll(By.css('button'));
      const backButton = buttons.find(btn => btn.nativeElement.textContent.includes('Back to Home'));
      backButton?.nativeElement.click();
      
      expect(navigateSpy).toHaveBeenCalledWith(['/']);
    });

    it('should navigate to results when view all button is clicked', () => {
      const router = TestBed.inject(Router);
      const navigateSpy = spyOn(router, 'navigate');
      
      fixture.detectChanges();
      
      const buttons = fixture.debugElement.queryAll(By.css('button'));
      const viewAllButton = buttons.find(btn => btn.nativeElement.textContent.includes('View All Recipes'));
      viewAllButton?.nativeElement.click();
      
      expect(navigateSpy).toHaveBeenCalledWith(['/results']);
    });
  });

  describe('Component State Management', () => {
    it('should initialize with correct default state', () => {
      expect(component.recipe).toBeNull();
      expect(component.loading).toBe(true);
      expect(component.error).toBeNull();
    });

    it('should update state when recipe is loaded successfully', fakeAsync(() => {
      fixture.detectChanges();
      tick();
      fixture.detectChanges();
      
      expect(component.recipe).toEqual(mockRecipe);
      expect(component.loading).toBe(false);
      expect(component.error).toBeNull();
    }));

    it('should update state when error occurs', fakeAsync(() => {
      paramMap$.next(convertToParamMap({ id: 'error' }));
      fixture.detectChanges();
      tick();
      fixture.detectChanges();
      
      expect(component.recipe).toBeNull();
      expect(component.loading).toBe(false);
      expect(component.error).toBe('Failed to load recipe details. Please try again.');
    }));
  });
});