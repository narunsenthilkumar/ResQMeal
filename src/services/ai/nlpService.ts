import { FoodNLPResult, NGOSearchFilters, FoodCategoryType, DietType, UrgencyLevel } from '../../types';

const GEMINI_API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY || '';
const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`;

const SYSTEM_PROMPT = `You are the food information extraction engine for ResQMeal.
Analyze the user's natural-language description of surplus food.
Extract only information explicitly stated or reasonably inferable.

Return ONLY valid JSON matching the required schema:
{
  "foodName": string | null,
  "foodCategory": "cooked_meal" | "packaged_food" | "bakery" | "fruits" | "vegetables" | "dairy" | "beverages" | "raw_food" | "snacks" | "other" | null,
  "quantity": number | null,
  "unit": string | null,
  "estimatedMeals": number | null,
  "dietType": "vegetarian" | "non_vegetarian" | "vegan" | "mixed" | "unknown" | null,
  "condition": string | null,
  "preparationTime": string | null,
  "pickupDeadline": string | null,
  "urgency": "low" | "medium" | "high" | null,
  "keywords": string[]
}

Rules:
1. NEVER invent a quantity, pickup deadline, or preparation time. If not explicitly stated or inferable, return null.
2. Units can be: kg, grams, litres, packets, boxes, plates, meals, portions, pieces, servings.
3. Handle common Indian foods accurately (e.g. biryani, rice, idli, dosa, chapati, roti, sambar, curd rice, lemon rice, fried rice, poori, pongal, vada, samosa, parotta, vegetable meals, bakery items, fruits, vegetables).
4. Do NOT assume food is non-vegetarian unless meat/chicken/mutton/fish/egg is explicitly mentioned or clearly implied (e.g. chicken biryani). Dish names like "biryani" without specifier should have dietType as unknown or inferable from context.
5. Do not determine food safety or certify food.
6. Preserve uncertainty. Return null for missing fields.`;

/**
 * Validates and sanitizes raw JSON output into a strictly typed FoodNLPResult.
 */
export function validateFoodNLPResult(raw: any): FoodNLPResult {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Invalid JSON output received from AI model');
  }

  const validCategories: FoodCategoryType[] = [
    'cooked_meal',
    'packaged_food',
    'bakery',
    'fruits',
    'vegetables',
    'dairy',
    'beverages',
    'raw_food',
    'snacks',
    'other',
  ];

  const validDietTypes: DietType[] = ['vegetarian', 'non_vegetarian', 'vegan', 'mixed', 'unknown'];
  const validUrgencies: UrgencyLevel[] = ['low', 'medium', 'high'];

  const foodCategory = validCategories.includes(raw.foodCategory) ? (raw.foodCategory as FoodCategoryType) : null;
  const dietType = validDietTypes.includes(raw.dietType) ? (raw.dietType as DietType) : null;
  const urgency = validUrgencies.includes(raw.urgency) ? (raw.urgency as UrgencyLevel) : null;

  const quantity = typeof raw.quantity === 'number' && !isNaN(raw.quantity) && raw.quantity > 0 ? raw.quantity : null;
  const estimatedMeals = typeof raw.estimatedMeals === 'number' && !isNaN(raw.estimatedMeals) && raw.estimatedMeals > 0 ? raw.estimatedMeals : null;

  return {
    foodName: typeof raw.foodName === 'string' && raw.foodName.trim() ? raw.foodName.trim() : null,
    foodCategory,
    quantity,
    unit: typeof raw.unit === 'string' && raw.unit.trim() ? raw.unit.trim().toLowerCase() : null,
    estimatedMeals,
    dietType,
    condition: typeof raw.condition === 'string' && raw.condition.trim() ? raw.condition.trim() : null,
    preparationTime: typeof raw.preparationTime === 'string' && raw.preparationTime.trim() ? raw.preparationTime.trim() : null,
    pickupDeadline: typeof raw.pickupDeadline === 'string' && raw.pickupDeadline.trim() ? raw.pickupDeadline.trim() : null,
    urgency,
    keywords: Array.isArray(raw.keywords) ? raw.keywords.filter((k: any) => typeof k === 'string').map((k: string) => k.toLowerCase()) : [],
  };
}

/**
 * Analyzes natural language food donation description using Gemini AI, falling back to an offline pattern engine if needed.
 */
export async function analyzeFoodDescription(description: string): Promise<FoodNLPResult> {
  const trimmed = description ? description.trim() : '';
  if (!trimmed) {
    throw new Error('Please describe the food before analyzing.');
  }

  // Attempt Gemini API call if API key exists
  if (GEMINI_API_KEY) {
    try {
      const response = await fetch(GEMINI_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `${SYSTEM_PROMPT}\n\nUser description:\n"${trimmed}"`,
                },
              ],
            },
          ],
        }),
      });

      if (response.ok) {
        const json = await response.json();
        const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (rawText) {
          const cleanedJson = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
          const parsed = JSON.parse(cleanedJson);
          return validateFoodNLPResult(parsed);
        }
      }
    } catch (error) {
      console.warn('Gemini NLP API call failed, falling back to intelligent rule parser:', error);
    }
  }

  // Fallback Rule Parser (Zero Hallucination Engine for offline / API failures)
  return fallbackNLPParser(trimmed);
}

/**
 * Rule-based fallback parser enforcing strict zero-hallucination rules.
 */
function fallbackNLPParser(text: string): FoodNLPResult {
  const lower = text.toLowerCase();

  // 1. Quantity & Unit Extraction
  let quantity: number | null = null;
  let unit: string | null = null;

  // Patterns for number + unit (e.g. 40 packets, 25 kg, 30 meals, 100 boxes)
  const qtyRegex = /(\d+)\s*(kg|kilograms?|grams?|g|litres?|l|packets?|boxes?|plates?|meals?|portions?|pieces?|servings?)/i;
  const qtyMatch = text.match(qtyRegex);
  if (qtyMatch) {
    quantity = parseInt(qtyMatch[1], 10);
    unit = qtyMatch[2].toLowerCase();
  }

  // 2. Food Name & Category Identification
  let foodName: string | null = null;
  let foodCategory: FoodCategoryType | null = null;

  const indianFoodMap: { [key: string]: { name: string; category: FoodCategoryType } } = {
    biryani: { name: 'Biryani', category: 'cooked_meal' },
    rice: { name: 'Rice', category: 'cooked_meal' },
    'curd rice': { name: 'Curd Rice', category: 'cooked_meal' },
    'lemon rice': { name: 'Lemon Rice', category: 'cooked_meal' },
    'fried rice': { name: 'Fried Rice', category: 'cooked_meal' },
    idli: { name: 'Idli', category: 'cooked_meal' },
    dosa: { name: 'Dosa', category: 'cooked_meal' },
    chapati: { name: 'Chapati', category: 'cooked_meal' },
    roti: { name: 'Roti', category: 'cooked_meal' },
    sambar: { name: 'Sambar', category: 'cooked_meal' },
    poori: { name: 'Poori', category: 'cooked_meal' },
    pongal: { name: 'Pongal', category: 'cooked_meal' },
    vada: { name: 'Vada', category: 'cooked_meal' },
    samosa: { name: 'Samosa', category: 'snacks' },
    parotta: { name: 'Parotta', category: 'cooked_meal' },
    meal: { name: 'Prepared Meal', category: 'cooked_meal' },
    meals: { name: 'Prepared Meals', category: 'cooked_meal' },
    bread: { name: 'Bakery Items', category: 'bakery' },
    cake: { name: 'Bakery Items', category: 'bakery' },
    fruit: { name: 'Fresh Fruits', category: 'fruits' },
    vegetable: { name: 'Fresh Vegetables', category: 'vegetables' },
    milk: { name: 'Dairy Products', category: 'dairy' },
    curd: { name: 'Dairy Products', category: 'dairy' },
    juice: { name: 'Beverages', category: 'beverages' },
  };

  for (const [key, meta] of Object.entries(indianFoodMap)) {
    if (lower.includes(key)) {
      foodName = meta.name;
      foodCategory = meta.category;
      break;
    }
  }

  // Fallback foodName if unknown
  if (!foodName) {
    if (lower.includes('food') || lower.includes('leftover')) {
      foodName = 'Surplus Food';
      foodCategory = 'cooked_meal';
    }
  }

  // 3. Diet Type Extraction
  let dietType: DietType | null = null;
  if (lower.includes('non-veg') || lower.includes('chicken') || lower.includes('mutton') || lower.includes('fish') || lower.includes('egg') || lower.includes('meat')) {
    dietType = 'non_vegetarian';
  } else if (lower.includes('pure veg') || lower.includes('vegetarian') || lower.includes('veg')) {
    dietType = 'vegetarian';
  } else if (lower.includes('vegan')) {
    dietType = 'vegan';
  }

  // 4. Condition & Preparation Time
  let condition: string | null = null;
  if (lower.includes('freshly prepared') || lower.includes('fresh')) {
    condition = 'fresh';
  } else if (lower.includes('leftover') || lower.includes('remaining')) {
    condition = 'leftover';
  }

  let preparationTime: string | null = null;
  if (lower.includes('today')) preparationTime = 'today';
  else if (lower.includes('lunch')) preparationTime = 'lunch';
  else if (lower.includes('dinner')) preparationTime = 'dinner';
  else if (lower.includes('event') || lower.includes('wedding')) preparationTime = 'event';

  // 5. Pickup Deadline Extraction (Zero Hallucination - exact times or relative hours)
  let pickupDeadline: string | null = null;

  // Exact time pattern (e.g. 8 PM, 8:00 PM, 20:00, 6 PM)
  const timeMatch = text.match(/(\d{1,2})(?::(\d{2}))?\s*(pm|am)/i);
  if (timeMatch) {
    let hour = parseInt(timeMatch[1], 10);
    const minute = timeMatch[2] ? timeMatch[2] : '00';
    const ampm = timeMatch[3].toLowerCase();
    if (ampm === 'pm' && hour < 12) hour += 12;
    if (ampm === 'am' && hour === 12) hour = 0;
    pickupDeadline = `${hour.toString().padStart(2, '0')}:${minute}`;
  } else {
    // Relative hours (e.g., in 2 hours, 3 hours)
    const relMatch = text.match(/in\s*(\d+)\s*hours?/i);
    if (relMatch) {
      const hrs = parseInt(relMatch[1], 10);
      const targetTime = new Date(Date.now() + hrs * 3600 * 1000);
      const targetHr = targetTime.getHours().toString().padStart(2, '0');
      const targetMin = targetTime.getMinutes().toString().padStart(2, '0');
      pickupDeadline = `${targetHr}:${targetMin}`;
    }
  }

  // 6. Urgency Estimation
  let urgency: UrgencyLevel | null = null;
  if (lower.includes('urgent') || lower.includes('immediately') || lower.includes('collect soon') || (pickupDeadline && lower.includes('pm'))) {
    urgency = 'high';
  } else if (condition === 'fresh') {
    urgency = 'medium';
  } else if (foodCategory) {
    urgency = 'medium';
  }

  // 7. Estimated Meals calculation if unit is packets/meals/plates
  let estimatedMeals: number | null = null;
  if (quantity) {
    if (unit === 'packets' || unit === 'meals' || unit === 'plates' || unit === 'servings' || unit === 'boxes' || unit === 'portions') {
      estimatedMeals = quantity;
    } else if (unit === 'kg') {
      estimatedMeals = Math.round(quantity * 2.5);
    }
  }

  // 8. Keywords
  const keywords: string[] = [];
  if (foodName) keywords.push(foodName.toLowerCase());
  if (foodCategory) keywords.push(foodCategory.replace('_', ' '));
  if (condition) keywords.push(condition);
  if (dietType) keywords.push(dietType.replace('_', ' '));
  if (lower.includes('event')) keywords.push('event');
  if (lower.includes('wedding')) keywords.push('wedding');

  return {
    foodName,
    foodCategory,
    quantity,
    unit,
    estimatedMeals,
    dietType,
    condition,
    preparationTime,
    pickupDeadline,
    urgency,
    keywords,
  };
}

/**
 * Converts natural language search query into structured NGO search filters.
 */
export async function convertNGOSearchToFilters(naturalQuery: string): Promise<NGOSearchFilters> {
  const trimmed = naturalQuery ? naturalQuery.trim() : '';
  if (!trimmed) return {};

  const lower = trimmed.toLowerCase();
  const filters: NGOSearchFilters = { keywords: [] };

  // Category
  if (lower.includes('meal') || lower.includes('biryani') || lower.includes('rice') || lower.includes('cooked')) {
    filters.foodCategory = 'cooked_meal';
  } else if (lower.includes('bakery') || lower.includes('bread')) {
    filters.foodCategory = 'bakery';
  } else if (lower.includes('fruit')) {
    filters.foodCategory = 'fruits';
  } else if (lower.includes('veg') && lower.includes('vegetables')) {
    filters.foodCategory = 'vegetables';
  }

  // Diet
  if (lower.includes('vegetarian') || lower.includes('pure veg') || lower.includes('veg')) {
    filters.dietType = 'vegetarian';
  } else if (lower.includes('non-veg') || lower.includes('non vegetarian')) {
    filters.dietType = 'non_vegetarian';
  }

  // Minimum meals (e.g. at least 50 people / 50 meals / 30 meals)
  const mealsMatch = lower.match(/(?:at least|minimum|\>)?\s*(\d+)\s*(?:people|meals|servings|plates|packets)/i);
  if (mealsMatch) {
    filters.minimumMeals = parseInt(mealsMatch[1], 10);
  }

  // Radius (e.g. within 5 km / 10 km)
  const radiusMatch = lower.match(/(?:within|around|under)?\s*(\d+)\s*(?:km|kilometers?)/i);
  if (radiusMatch) {
    filters.radiusKm = parseInt(radiusMatch[1], 10);
  }

  // Pickup deadline (e.g. before 6 PM / before 18:00)
  const timeMatch = lower.match(/before\s*(\d{1,2})(?::(\d{2}))?\s*(pm|am)?/i);
  if (timeMatch) {
    let hour = parseInt(timeMatch[1], 10);
    const minute = timeMatch[2] ? timeMatch[2] : '00';
    const ampm = timeMatch[3] ? timeMatch[3].toLowerCase() : '';
    if (ampm === 'pm' && hour < 12) hour += 12;
    if (ampm === 'am' && hour === 12) hour = 0;
    filters.pickupBefore = `${hour.toString().padStart(2, '0')}:${minute}`;
  }

  // Extract keywords
  const keywords = lower.split(/\s+/).filter((w) => w.length > 2 && !['find', 'looking', 'for', 'with', 'that', 'needs', 'within', 'before', 'least'].includes(w));
  filters.keywords = keywords;

  return filters;
}
