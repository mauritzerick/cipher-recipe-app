import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { RecipeService } from './recipe.service';
import { Recipe } from '../models/recipe';

describe('RecipeService', () => {
  let service: RecipeService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [RecipeService]
    });
    service = TestBed.inject(RecipeService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  describe('Search/Filter Logic Tests', () => {
    it('should search recipes by name', () => {
      const mockResponse = {
        meals: [
          {
            idMeal: '1',
            strMeal: 'Chicken Curry',
            strInstructions: 'Cook chicken with curry spices',
            strMealThumb: 'chicken.jpg',
            strIngredient1: 'Chicken',
            strMeasure1: '2 lbs',
            strIngredient2: 'Curry Powder',
            strMeasure2: '2 tbsp'
          }
        ]
      };

      service.search('chicken').subscribe(recipes => {
        expect(recipes.length).toBe(1);
        expect(recipes[0].title).toBe('Chicken Curry');
        expect(recipes[0].id).toBe('1');
        expect(recipes[0].ingredients).toContain('2 lbs Chicken');
        expect(recipes[0].ingredients).toContain('2 tbsp Curry Powder');
      });

      const req = httpMock.expectOne('https://www.themealdb.com/api/json/v1/1/search.php?s=chicken');
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);
    });

    it('should handle empty search query', () => {
      service.search('').subscribe(recipes => {
        expect(recipes.length).toBe(0);
      });

      const req = httpMock.expectOne('https://www.themealdb.com/api/json/v1/1/search.php?s=');
      expect(req.request.method).toBe('GET');
      req.flush({ meals: null });
    });

    it('should handle search with no results', () => {
      service.search('nonexistent').subscribe(recipes => {
        expect(recipes.length).toBe(0);
      });

      const req = httpMock.expectOne('https://www.themealdb.com/api/json/v1/1/search.php?s=nonexistent');
      expect(req.request.method).toBe('GET');
      req.flush({ meals: null });
    });

    it('should handle API errors gracefully', () => {
      service.search('chicken').subscribe(recipes => {
        expect(recipes.length).toBe(0);
      });

      const req = httpMock.expectOne('https://www.themealdb.com/api/json/v1/1/search.php?s=chicken');
      expect(req.request.method).toBe('GET');
      req.flush('Error', { status: 500, statusText: 'Internal Server Error' });
    });

    it('should map meal data to recipe correctly', () => {
      const mockResponse = {
        meals: [
          {
            idMeal: '1',
            strMeal: 'Beef Stew',
            strInstructions: 'Step 1: Brown the beef\nStep 2: Add vegetables\nStep 3: Simmer for 2 hours',
            strMealThumb: 'beef-stew.jpg',
            strIngredient1: 'Beef',
            strMeasure1: '2 lbs',
            strIngredient2: 'Carrots',
            strMeasure2: '3 large',
            strIngredient3: 'Potatoes',
            strMeasure3: '4 medium',
            strIngredient4: 'Onion',
            strMeasure4: '1 large',
            strIngredient5: 'Beef Stock',
            strMeasure5: '4 cups',
            strIngredient6: null,
            strMeasure6: null
          }
        ]
      };

      service.search('beef').subscribe(recipes => {
        const recipe = recipes[0];
        expect(recipe.id).toBe('1');
        expect(recipe.title).toBe('Beef Stew');
        expect(recipe.description).toBe('Step 1: Brown the beef');
        expect(recipe.imageUrl).toBe('beef-stew.jpg');
        expect(recipe.ingredients).toEqual([
          '2 lbs Beef',
          '3 large Carrots',
          '4 medium Potatoes',
          '1 large Onion',
          '4 cups Beef Stock'
        ]);
        expect(recipe.steps).toEqual([
          'Step 1: Brown the beef',
          'Step 2: Add vegetables',
          'Step 3: Simmer for 2 hours'
        ]);
      });

      const req = httpMock.expectOne('https://www.themealdb.com/api/json/v1/1/search.php?s=beef');
      req.flush(mockResponse);
    });

    it('should handle meals with missing optional fields', () => {
      const mockResponse = {
        meals: [
          {
            idMeal: '1',
            strMeal: 'Simple Recipe',
            strInstructions: null,
            strMealThumb: null,
            strIngredient1: 'Ingredient 1',
            strMeasure1: '1 cup'
          }
        ]
      };

      service.search('simple').subscribe(recipes => {
        const recipe = recipes[0];
        expect(recipe.id).toBe('1');
        expect(recipe.title).toBe('Simple Recipe');
        expect(recipe.description).toBe('');
        expect(recipe.imageUrl).toBeUndefined();
        expect(recipe.ingredients).toEqual(['1 cup Ingredient 1']);
        expect(recipe.steps).toEqual([]);
      });

      const req = httpMock.expectOne('https://www.themealdb.com/api/json/v1/1/search.php?s=simple');
      req.flush(mockResponse);
    });

    it('should trim whitespace from search query', () => {
      service.search('  chicken  ').subscribe(recipes => {
        expect(recipes.length).toBe(0);
      });

      const req = httpMock.expectOne('https://www.themealdb.com/api/json/v1/1/search.php?s=chicken');
      expect(req.request.method).toBe('GET');
      req.flush({ meals: null });
    });
  });

  describe('Get By ID Tests', () => {
    it('should get recipe by ID', () => {
      const mockResponse = {
        meals: [
          {
            idMeal: '1',
            strMeal: 'Chicken Curry',
            strInstructions: 'Step 1: Cook chicken\nStep 2: Add spices',
            strMealThumb: 'chicken.jpg',
            strIngredient1: 'Chicken',
            strMeasure1: '2 lbs'
          }
        ]
      };

      service.getById('1').subscribe(recipe => {
        expect(recipe).toBeTruthy();
        expect(recipe!.id).toBe('1');
        expect(recipe!.title).toBe('Chicken Curry');
      });

      const req = httpMock.expectOne('https://www.themealdb.com/api/json/v1/1/lookup.php?i=1');
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);
    });

    it('should return null when recipe not found', () => {
      service.getById('999').subscribe(recipe => {
        expect(recipe).toBeNull();
      });

      const req = httpMock.expectOne('https://www.themealdb.com/api/json/v1/1/lookup.php?i=999');
      expect(req.request.method).toBe('GET');
      req.flush({ meals: null });
    });

    it('should handle API errors in getById', () => {
      service.getById('1').subscribe(recipe => {
        expect(recipe).toBeNull();
      });

      const req = httpMock.expectOne('https://www.themealdb.com/api/json/v1/1/lookup.php?i=1');
      req.flush('Error', { status: 500, statusText: 'Internal Server Error' });
    });
  });

  describe('Data Mapping Tests', () => {
    it('should build ingredients list correctly with measures', () => {
      const mockMeal = {
        idMeal: '1',
        strMeal: 'Test Recipe',
        strInstructions: 'Test instructions',
        strMealThumb: 'test.jpg',
        strIngredient1: 'Flour',
        strMeasure1: '2 cups',
        strIngredient2: 'Sugar',
        strMeasure2: '1 cup',
        strIngredient3: 'Eggs',
        strMeasure3: '3 large',
        strIngredient4: 'Salt',
        strMeasure4: '1 tsp',
        strIngredient5: 'Water',
        strMeasure5: '',
        strIngredient6: null,
        strMeasure6: null
      };

      const mockResponse = { meals: [mockMeal] };

      service.search('test').subscribe(recipes => {
        const recipe = recipes[0];
        expect(recipe.ingredients).toEqual([
          '2 cups Flour',
          '1 cup Sugar',
          '3 large Eggs',
          '1 tsp Salt',
          'Water'
        ]);
      });

      const req = httpMock.expectOne('https://www.themealdb.com/api/json/v1/1/search.php?s=test');
      req.flush(mockResponse);
    });

    it('should split instructions into steps correctly', () => {
      const mockMeal = {
        idMeal: '1',
        strMeal: 'Test Recipe',
        strInstructions: 'Step 1: Mix ingredients\n\nStep 2: Bake for 30 minutes\n\nStep 3: Let cool',
        strMealThumb: 'test.jpg',
        strIngredient1: 'Flour',
        strMeasure1: '1 cup'
      };

      const mockResponse = { meals: [mockMeal] };

      service.search('test').subscribe(recipes => {
        const recipe = recipes[0];
        expect(recipe.steps).toEqual([
          'Step 1: Mix ingredients',
          'Step 2: Bake for 30 minutes',
          'Step 3: Let cool'
        ]);
      });

      const req = httpMock.expectOne('https://www.themealdb.com/api/json/v1/1/search.php?s=test');
      req.flush(mockResponse);
    });

    it('should get first line of instructions as description', () => {
      const mockMeal = {
        idMeal: '1',
        strMeal: 'Test Recipe',
        strInstructions: 'This is the first line of instructions.\nThis is the second line.\nThis is the third line.',
        strMealThumb: 'test.jpg',
        strIngredient1: 'Flour',
        strMeasure1: '1 cup'
      };

      const mockResponse = { meals: [mockMeal] };

      service.search('test').subscribe(recipes => {
        const recipe = recipes[0];
        expect(recipe.description).toBe('This is the first line of instructions.');
      });

      const req = httpMock.expectOne('https://www.themealdb.com/api/json/v1/1/search.php?s=test');
      req.flush(mockResponse);
    });
  });
});
