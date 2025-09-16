import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, catchError, switchMap, timeout } from 'rxjs/operators';
import { Observable, of, forkJoin } from 'rxjs';
import { Recipe } from '../models/recipe';

const API = 'https://www.themealdb.com/api/json/v1/1';

interface MealDbMeal {
  idMeal: string;
  strMeal: string;
  strInstructions: string | null;
  strMealThumb: string | null;
  [key: `strIngredient${number}`]: string | null | undefined;
  [key: `strMeasure${number}`]: string | null | undefined;
}
interface MealDbSearchResponse { meals: MealDbMeal[] | null; }
interface MealDbLookupResponse { meals: MealDbMeal[] | null; }

@Injectable({ providedIn: 'root' })
export class RecipeService {
  private http = inject(HttpClient);

  search(query: string): Observable<Recipe[]> {
    const q = (query ?? '').trim();
    
    if (!q) {
      return this.getMoreRandomRecipes();
    }
    
    return this.http
      .get<MealDbSearchResponse>(`${API}/search.php`, { params: { s: q } })
      .pipe(
        map(res => (res.meals ?? []).map(mapMealToRecipe)),
        catchError(() => of<Recipe[]>([]))
      );
  }

  getRandomRecipes(): Observable<Recipe[]> {
    const requests = Array.from({ length: 6 }, () => 
      this.http.get<MealDbLookupResponse>(`${API}/random.php`).pipe(
        timeout(5000) // 5 second timeout per request
      )
    );
    
    return forkJoin(requests).pipe(
      timeout(8000), // 8 second timeout for all requests
      map(responses => {
        const recipes = responses
          .map(res => res.meals?.[0])
          .filter((meal): meal is MealDbMeal => meal !== undefined)
          .map(mapMealToRecipe);
        
        const uniqueRecipes = recipes.filter((recipe, index, self) => 
          index === self.findIndex(r => r.id === recipe.id)
        );
        
        return uniqueRecipes.slice(0, 6);
      }),
      catchError(() => of<Recipe[]>([]))
    );
  }

  getMoreRandomRecipes(): Observable<Recipe[]> {
    const requests = Array.from({ length: 25 }, () => 
      this.http.get<MealDbLookupResponse>(`${API}/random.php`)
    );
    
    return forkJoin(requests).pipe(
      map(responses => {
        const recipes = responses
          .map(res => res.meals?.[0])
          .filter((meal): meal is MealDbMeal => meal !== undefined)
          .map(mapMealToRecipe);
        
        const uniqueRecipes = recipes.filter((recipe, index, self) => 
          index === self.findIndex(r => r.id === recipe.id)
        );
        
        return uniqueRecipes;
      }),
      catchError(() => of<Recipe[]>([]))
    );
  }

  getById(id: string): Observable<Recipe | null> {
    return this.http
      .get<MealDbLookupResponse>(`${API}/lookup.php`, { params: { i: id } })
      .pipe(
        map(res => {
          const m = res.meals?.[0];
          return m ? mapMealToRecipe(m) : null;
        }),
        catchError(() => of(null))
      );
  }
}

function mapMealToRecipe(m: MealDbMeal): Recipe {
  return {
    id: m.idMeal,
    title: m.strMeal,
    description: firstLine(m.strInstructions) ?? '',
    imageUrl: m.strMealThumb ?? undefined,
    ingredients: buildIngredientsList(m),
    steps: splitSteps(m.strInstructions)
  };
}

function firstLine(text: string | null): string | undefined {
  if (!text) return undefined;
  const line = text.split(/\r?\n/).find(l => l.trim().length > 0);
  return line?.trim();
}

function splitSteps(text: string | null): string[] {
  if (!text) return [];
  return text.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
}

function buildIngredientsList(m: MealDbMeal): string[] {
  const out: string[] = [];
  for (let i = 1; i <= 20; i++) {
    const ing = (m as any)[`strIngredient${i}`] as string | null | undefined;
    const mea = (m as any)[`strMeasure${i}`] as string | null | undefined;
    const name = (ing ?? '').trim();
    const qty = (mea ?? '').trim();
    if (!name) continue;
    out.push(qty ? `${qty} ${name}` : name);
  }
  return out;
}
