from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime
from emergentintegrations.llm.chat import LlmChat, UserMessage, ImageContent

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ.get('MONGO_URL', 'mongodb://localhost:27017')
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ.get('DB_NAME', 'test_database')]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Emergent LLM Key
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY', '')

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Database Models
class MealAnalysis(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    image_base64: str
    meal_name: str
    calories: float
    protein: float
    carbs: float
    fat: float
    description: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    is_favorite: bool = False

class Recipe(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    meal_name: str
    image_base64: str
    ingredients: List[str]
    instructions: List[str]
    prep_time: str
    cooking_time: str
    servings: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class AnalyzeMealRequest(BaseModel):
    image_base64: str

class GetRecipeRequest(BaseModel):
    image_base64: str
    meal_name: Optional[str] = None

class DailyStats(BaseModel):
    date: str
    total_calories: float
    total_protein: float
    total_carbs: float
    total_fat: float
    meal_count: int

# Helper function to analyze meal using GPT-4 Vision
async def analyze_meal_with_ai(image_base64: str) -> dict:
    try:
        # Create a new chat instance for this request
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"meal_analysis_{uuid.uuid4()}",
            system_message="""Sen bir beslenme uzmanısın. Yemek fotoğraflarını analiz edip besin değerlerini tahmin ediyorsun.
            Türkçe yanıt ver. JSON formatında yanıt ver:
            {
                "meal_name": "Yemeğin adı",
                "calories": 000,
                "protein": 00,
                "carbs": 00,
                "fat": 00,
                "description": "Yemeğin kısa açıklaması"
            }
            Sadece JSON yanıtı ver, başka açıklama ekleme."""
        ).with_model("openai", "gpt-4o")
        
        # Create image content
        image_content = ImageContent(image_base64=image_base64)
        
        # Create message with image
        user_message = UserMessage(
            text="Bu yemeği analiz et ve besin değerlerini tahmin et. Sadece JSON formatında yanıt ver.",
            file_contents=[image_content]
        )
        
        # Get response
        response = await chat.send_message(user_message)
        logger.info(f"AI Response: {response}")
        
        # Parse response
        import json
        # Clean response if needed
        cleaned_response = response.strip()
        if cleaned_response.startswith("```json"):
            cleaned_response = cleaned_response[7:]
        if cleaned_response.startswith("```"):
            cleaned_response = cleaned_response[3:]
        if cleaned_response.endswith("```"):
            cleaned_response = cleaned_response[:-3]
        cleaned_response = cleaned_response.strip()
        
        result = json.loads(cleaned_response)
        return result
    except Exception as e:
        logger.error(f"Error analyzing meal: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Yemek analizi başarısız: {str(e)}")

# Helper function to get recipe using GPT-4 Vision
async def get_recipe_with_ai(image_base64: str, meal_name: Optional[str] = None) -> dict:
    try:
        # Create a new chat instance for this request
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"recipe_gen_{uuid.uuid4()}",
            system_message="""Sen bir aşçı ve tarif uzmanısın. Yemek fotoğraflarına bakarak tarif hazırlıyorsun.
            Türkçe yanıt ver. JSON formatında yanıt ver:
            {
                "meal_name": "Yemeğin adı",
                "ingredients": ["malzeme 1", "malzeme 2"],
                "instructions": ["adım 1", "adım 2"],
                "prep_time": "15 dakika",
                "cooking_time": "30 dakika",
                "servings": "4 kişilik"
            }
            Sadece JSON yanıtı ver, başka açıklama ekleme."""
        ).with_model("openai", "gpt-4o")
        
        # Create image content
        image_content = ImageContent(image_base64=image_base64)
        
        # Create message
        message_text = "Bu yemeğin tarifini ver. Malzemeler ve yapılış adımlarını detaylı yaz."
        if meal_name:
            message_text = f"{meal_name} yemeğinin tarifini ver. Malzemeler ve yapılış adımlarını detaylı yaz."
        
        user_message = UserMessage(
            text=message_text,
            file_contents=[image_content]
        )
        
        # Get response
        response = await chat.send_message(user_message)
        logger.info(f"Recipe AI Response: {response}")
        
        # Parse response
        import json
        cleaned_response = response.strip()
        if cleaned_response.startswith("```json"):
            cleaned_response = cleaned_response[7:]
        if cleaned_response.startswith("```"):
            cleaned_response = cleaned_response[3:]
        if cleaned_response.endswith("```"):
            cleaned_response = cleaned_response[:-3]
        cleaned_response = cleaned_response.strip()
        
        result = json.loads(cleaned_response)
        return result
    except Exception as e:
        logger.error(f"Error getting recipe: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Tarif alınamadı: {str(e)}")

# API Endpoints
@api_router.get("/")
async def root():
    return {"message": "NutriTara API - Yemek Analizi ve Tarif Uygulaması"}

@api_router.post("/analyze-meal")
async def analyze_meal(request: AnalyzeMealRequest):
    """Yemek fotoğrafını analiz et ve besin değerlerini döndür"""
    try:
        # AI ile analiz
        analysis_result = await analyze_meal_with_ai(request.image_base64)
        
        # MongoDB'ye kaydet
        meal_data = MealAnalysis(
            image_base64=request.image_base64,
            meal_name=analysis_result.get('meal_name', 'Bilinmeyen Yemek'),
            calories=float(analysis_result.get('calories', 0)),
            protein=float(analysis_result.get('protein', 0)),
            carbs=float(analysis_result.get('carbs', 0)),
            fat=float(analysis_result.get('fat', 0)),
            description=analysis_result.get('description', '')
        )
        
        await db.meals.insert_one(meal_data.dict())
        
        return meal_data.dict()
    except Exception as e:
        logger.error(f"Error in analyze_meal endpoint: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/get-recipe")
async def get_recipe(request: GetRecipeRequest):
    """Yemek fotoğrafından tarif al"""
    try:
        # AI ile tarif al
        recipe_result = await get_recipe_with_ai(request.image_base64, request.meal_name)
        
        # MongoDB'ye kaydet
        recipe_data = Recipe(
            meal_name=recipe_result.get('meal_name', 'Bilinmeyen Yemek'),
            image_base64=request.image_base64,
            ingredients=recipe_result.get('ingredients', []),
            instructions=recipe_result.get('instructions', []),
            prep_time=recipe_result.get('prep_time', ''),
            cooking_time=recipe_result.get('cooking_time', ''),
            servings=recipe_result.get('servings', '')
        )
        
        await db.recipes.insert_one(recipe_data.dict())
        
        return recipe_data.dict()
    except Exception as e:
        logger.error(f"Error in get_recipe endpoint: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/meals", response_model=List[MealAnalysis])
async def get_meals():
    """Tüm yemek analizlerini getir"""
    # Using index on timestamp for optimized sorting
    meals = await db.meals.find().sort("timestamp", -1).to_list(100)
    return [MealAnalysis(**meal) for meal in meals]

@api_router.get("/recipes", response_model=List[Recipe])
async def get_recipes():
    """Tüm tarifleri getir"""
    recipes = await db.recipes.find().sort("timestamp", -1).to_list(100)
    return [Recipe(**recipe) for recipe in recipes]

@api_router.put("/meals/{meal_id}/favorite")
async def toggle_favorite(meal_id: str):
    """Yemeği favorilere ekle/çıkar"""
    meal = await db.meals.find_one({"id": meal_id})
    if not meal:
        raise HTTPException(status_code=404, detail="Yemek bulunamadı")
    
    new_favorite_status = not meal.get('is_favorite', False)
    await db.meals.update_one(
        {"id": meal_id},
        {"$set": {"is_favorite": new_favorite_status}}
    )
    
    return {"id": meal_id, "is_favorite": new_favorite_status}

@api_router.get("/daily-stats")
async def get_daily_stats(date: Optional[str] = None):
    """Günlük istatistikleri getir"""
    if not date:
        date = datetime.utcnow().strftime("%Y-%m-%d")
    
    # Belirli günün başlangıç ve bitiş zamanlarını hesapla
    start_date = datetime.strptime(date, "%Y-%m-%d")
    end_date = datetime.strptime(date, "%Y-%m-%d").replace(hour=23, minute=59, second=59)
    
    # O gün için yemekleri al (image_base64 hariç, sadece besin değerleri)
    meals = await db.meals.find(
        {"timestamp": {"$gte": start_date, "$lte": end_date}},
        {"image_base64": 0}  # Exclude large base64 images for performance
    ).to_list(1000)
    
    # İstatistikleri hesapla
    total_calories = sum(meal.get('calories', 0) for meal in meals)
    total_protein = sum(meal.get('protein', 0) for meal in meals)
    total_carbs = sum(meal.get('carbs', 0) for meal in meals)
    total_fat = sum(meal.get('fat', 0) for meal in meals)
    
    return DailyStats(
        date=date,
        total_calories=total_calories,
        total_protein=total_protein,
        total_carbs=total_carbs,
        total_fat=total_fat,
        meal_count=len(meals)
    )

@api_router.delete("/meals/{meal_id}")
async def delete_meal(meal_id: str):
    """Yemek kaydını sil"""
    result = await db.meals.delete_one({"id": meal_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Yemek bulunamadı")
    return {"message": "Yemek silindi"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup_db_indexes():
    """Create database indexes for optimal performance"""
    try:
        # Create indexes for meals collection
        await db.meals.create_index([("timestamp", -1)])
        await db.meals.create_index("id", unique=True)
        
        # Create indexes for recipes collection
        await db.recipes.create_index([("timestamp", -1)])
        await db.recipes.create_index("id", unique=True)
        
        logger.info("Database indexes created successfully")
    except Exception as e:
        logger.error(f"Error creating indexes: {str(e)}")

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
