import { TestBed, ComponentFixture } from '@angular/core/testing';
import { HomeComponent } from './pages/home/home.component';
import { ResultsComponent } from './pages/results/results.component';
import { RecipeDetailComponent } from './pages/recipe-detail/recipe-detail.component';
import { RouterTestingModule } from '@angular/router/testing';
import { RecipeService } from './core/services/recipe.service';
import { By } from '@angular/platform-browser';

// Simple mock service
class MockRecipeService {
  search(query: string) {
    return Promise.resolve([
      { id: '1', title: 'Chicken Curry', description: 'A tasty curry dish', imageUrl: 'chicken.jpg' },
      { id: '2', title: 'Beef Stew', description: 'Hearty beef stew', imageUrl: 'beef.jpg' }
    ]);
  }
  
  getById(id: string) {
    return Promise.resolve({
      id: '1', 
      title: 'Chicken Curry', 
      description: 'A tasty curry dish', 
      imageUrl: 'chicken.jpg',
      ingredients: ['chicken', 'curry powder'],
      steps: ['Cook chicken', 'Add spices']
    });
  }
}

describe('Recipe App - Simple Tests', () => {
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

    it('should have search input', () => {
      const input = fixture.debugElement.query(By.css('input'));
      expect(input).toBeTruthy();
      expect(input.nativeElement.placeholder).toBe('Search recipes...');
    });

    it('should have search button', () => {
      const button = fixture.debugElement.query(By.css('button'));
      expect(button).toBeTruthy();
      expect(button.nativeElement.textContent).toBe('Search');
    });
  });

  describe('ResultsComponent', () => {
    let component: ResultsComponent;
    let fixture: ComponentFixture<ResultsComponent>;

    beforeEach(() => {
      fixture = TestBed.createComponent(ResultsComponent);
      component = fixture.componentInstance;
      // Set up component state manually
      component.allResults = [
        { id: '1', title: 'Chicken Curry', description: 'A tasty curry dish', imageUrl: 'chicken.jpg' },
        { id: '2', title: 'Beef Stew', description: 'Hearty beef stew', imageUrl: 'beef.jpg' }
      ];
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

    it('should have load more functionality', () => {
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
      // Set up component state manually
      component.recipe = {
        id: '1', 
        title: 'Chicken Curry', 
        description: 'A tasty curry dish', 
        imageUrl: 'chicken.jpg',
        ingredients: ['chicken', 'curry powder'],
        steps: ['Cook chicken', 'Add spices']
      };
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

    it('should show ingredients', () => {
      const ingredients = fixture.debugElement.queryAll(By.css('.ingredients li'));
      expect(ingredients.length).toBe(2);
    });
  });
});
