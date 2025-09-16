export interface MealDbSearchResponse {
  meals: MealDbMeal[] | null;
}

export interface MealDbLookupResponse {
  meals: MealDbMeal[] | null;
}

export interface MealDbMeal {
  idMeal: string;
  strMeal: string;
  strDrinkAlternate: string | null;
  strCategory: string | null;
  strArea: string | null;
  strInstructions: string | null;
  strMealThumb: string | null;
  strTags: string | null;
  strYoutube: string | null;
  strSource: string | null;
  [key: `strIngredient${number}`]: string | null | undefined;
  [key: `strMeasure${number}`]: string | null | undefined;
}
