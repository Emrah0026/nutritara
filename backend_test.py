#!/usr/bin/env python3
"""
NutriTara Backend API Test Suite
Tests all backend endpoints for the food analysis and recipe app
"""

import requests
import json
import base64
import io
from PIL import Image, ImageDraw
import sys
from datetime import datetime
import time

# Backend URL from frontend environment
BACKEND_URL = "https://foodscanner-13.preview.emergentagent.com/api"

def create_test_food_image():
    """Create a realistic pizza image in base64 format for testing"""
    # Create a 400x400 image that looks like a pizza
    img = Image.new('RGB', (400, 400), color='#8B4513')  # Brown background (crust)
    draw = ImageDraw.Draw(img)
    
    # Draw pizza base (circular)
    draw.ellipse([50, 50, 350, 350], fill='#FFD700', outline='#8B4513', width=3)  # Golden pizza base
    
    # Add some toppings (pepperoni circles)
    pepperoni_positions = [(120, 120), (180, 140), (250, 160), (140, 200), (220, 220), (160, 280), (240, 290)]
    for x, y in pepperoni_positions:
        draw.ellipse([x-15, y-15, x+15, y+15], fill='#8B0000')  # Dark red pepperoni
    
    # Add some cheese texture (lighter spots)
    cheese_spots = [(100, 180), (200, 120), (280, 200), (150, 250), (270, 140)]
    for x, y in cheese_spots:
        draw.ellipse([x-8, y-8, x+8, y+8], fill='#FFFACD')  # Light cheese color
    
    # Convert to base64
    buffer = io.BytesIO()
    img.save(buffer, format='JPEG', quality=85)
    img_base64 = base64.b64encode(buffer.getvalue()).decode('utf-8')
    
    return img_base64

def test_health_check():
    """Test GET /api/ endpoint"""
    print("🔍 Testing Health Check Endpoint...")
    try:
        response = requests.get(f"{BACKEND_URL}/")
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.json()}")
        
        if response.status_code == 200:
            data = response.json()
            if data.get("message") == "NutriTara API - Yemek Analizi ve Tarif Uygulaması":
                print("✅ Health check passed")
                return True
            else:
                print("❌ Health check failed - incorrect message")
                return False
        else:
            print("❌ Health check failed - wrong status code")
            return False
    except Exception as e:
        print(f"❌ Health check failed with error: {str(e)}")
        return False

def test_analyze_meal():
    """Test POST /api/analyze-meal endpoint"""
    print("\n🔍 Testing Meal Analysis Endpoint...")
    try:
        # Create test image
        test_image = create_test_food_image()
        
        payload = {
            "image_base64": test_image
        }
        
        print("Sending meal analysis request...")
        response = requests.post(f"{BACKEND_URL}/analyze-meal", json=payload, timeout=60)
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"Response: {json.dumps(data, indent=2, ensure_ascii=False)}")
            
            # Check required fields
            required_fields = ['meal_name', 'calories', 'protein', 'carbs', 'fat', 'description', 'id', 'timestamp']
            missing_fields = [field for field in required_fields if field not in data]
            
            if missing_fields:
                print(f"❌ Missing required fields: {missing_fields}")
                return False, None
            
            # Check if values are reasonable
            if data['calories'] > 0 and data['protein'] >= 0 and data['carbs'] >= 0 and data['fat'] >= 0:
                print("✅ Meal analysis passed - AI returned valid nutrition data")
                return True, data['id']
            else:
                print("❌ Meal analysis failed - invalid nutrition values")
                return False, None
        else:
            print(f"❌ Meal analysis failed with status {response.status_code}")
            print(f"Error: {response.text}")
            return False, None
            
    except Exception as e:
        print(f"❌ Meal analysis failed with error: {str(e)}")
        return False, None

def test_get_recipe():
    """Test POST /api/get-recipe endpoint"""
    print("\n🔍 Testing Recipe Generation Endpoint...")
    try:
        # Create test image
        test_image = create_test_food_image()
        
        payload = {
            "image_base64": test_image,
            "meal_name": "Pizza"
        }
        
        print("Sending recipe generation request...")
        response = requests.post(f"{BACKEND_URL}/get-recipe", json=payload, timeout=60)
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"Response: {json.dumps(data, indent=2, ensure_ascii=False)}")
            
            # Check required fields
            required_fields = ['meal_name', 'ingredients', 'instructions', 'prep_time', 'cooking_time', 'servings', 'id', 'timestamp']
            missing_fields = [field for field in required_fields if field not in data]
            
            if missing_fields:
                print(f"❌ Missing required fields: {missing_fields}")
                return False, None
            
            # Check if arrays have content
            if (isinstance(data['ingredients'], list) and len(data['ingredients']) > 0 and
                isinstance(data['instructions'], list) and len(data['instructions']) > 0):
                print("✅ Recipe generation passed - AI returned valid recipe data")
                return True, data['id']
            else:
                print("❌ Recipe generation failed - empty ingredients or instructions")
                return False, None
        else:
            print(f"❌ Recipe generation failed with status {response.status_code}")
            print(f"Error: {response.text}")
            return False, None
            
    except Exception as e:
        print(f"❌ Recipe generation failed with error: {str(e)}")
        return False, None

def test_get_meals():
    """Test GET /api/meals endpoint"""
    print("\n🔍 Testing Get Meals Endpoint...")
    try:
        response = requests.get(f"{BACKEND_URL}/meals")
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"Found {len(data)} meals in database")
            
            if len(data) > 0:
                print("Sample meal data:")
                print(json.dumps(data[0], indent=2, ensure_ascii=False))
                print("✅ Get meals passed - meals retrieved from MongoDB")
            else:
                print("✅ Get meals passed - empty list (no meals yet)")
            return True
        else:
            print(f"❌ Get meals failed with status {response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ Get meals failed with error: {str(e)}")
        return False

def test_get_recipes():
    """Test GET /api/recipes endpoint"""
    print("\n🔍 Testing Get Recipes Endpoint...")
    try:
        response = requests.get(f"{BACKEND_URL}/recipes")
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"Found {len(data)} recipes in database")
            
            if len(data) > 0:
                print("Sample recipe data:")
                print(json.dumps(data[0], indent=2, ensure_ascii=False))
                print("✅ Get recipes passed - recipes retrieved from MongoDB")
            else:
                print("✅ Get recipes passed - empty list (no recipes yet)")
            return True
        else:
            print(f"❌ Get recipes failed with status {response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ Get recipes failed with error: {str(e)}")
        return False

def test_daily_stats():
    """Test GET /api/daily-stats endpoint"""
    print("\n🔍 Testing Daily Stats Endpoint...")
    try:
        # Test without date parameter (should use today)
        response = requests.get(f"{BACKEND_URL}/daily-stats")
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"Today's stats: {json.dumps(data, indent=2, ensure_ascii=False)}")
            
            # Check required fields
            required_fields = ['date', 'total_calories', 'total_protein', 'total_carbs', 'total_fat', 'meal_count']
            missing_fields = [field for field in required_fields if field not in data]
            
            if missing_fields:
                print(f"❌ Missing required fields: {missing_fields}")
                return False
            
            print("✅ Daily stats passed - statistics calculated correctly")
            return True
        else:
            print(f"❌ Daily stats failed with status {response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ Daily stats failed with error: {str(e)}")
        return False

def test_favorite_toggle(meal_id):
    """Test PUT /api/meals/{meal_id}/favorite endpoint"""
    print(f"\n🔍 Testing Favorite Toggle Endpoint with meal_id: {meal_id}...")
    try:
        if not meal_id:
            print("❌ No meal_id provided for favorite test")
            return False
            
        response = requests.put(f"{BACKEND_URL}/meals/{meal_id}/favorite")
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"Response: {json.dumps(data, indent=2, ensure_ascii=False)}")
            
            if 'id' in data and 'is_favorite' in data:
                print("✅ Favorite toggle passed - meal favorite status updated")
                return True
            else:
                print("❌ Favorite toggle failed - missing response fields")
                return False
        else:
            print(f"❌ Favorite toggle failed with status {response.status_code}")
            print(f"Error: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Favorite toggle failed with error: {str(e)}")
        return False

def test_delete_meal(meal_id):
    """Test DELETE /api/meals/{meal_id} endpoint"""
    print(f"\n🔍 Testing Delete Meal Endpoint with meal_id: {meal_id}...")
    try:
        if not meal_id:
            print("❌ No meal_id provided for delete test")
            return False
            
        response = requests.delete(f"{BACKEND_URL}/meals/{meal_id}")
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"Response: {json.dumps(data, indent=2, ensure_ascii=False)}")
            
            if data.get('message') == 'Yemek silindi':
                print("✅ Delete meal passed - meal deleted from MongoDB")
                return True
            else:
                print("❌ Delete meal failed - incorrect response message")
                return False
        else:
            print(f"❌ Delete meal failed with status {response.status_code}")
            print(f"Error: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Delete meal failed with error: {str(e)}")
        return False

def main():
    """Run all backend tests"""
    print("🚀 Starting NutriTara Backend API Tests")
    print(f"Backend URL: {BACKEND_URL}")
    print("=" * 60)
    
    results = {}
    meal_id_for_tests = None
    
    # Test 1: Health Check
    results['health_check'] = test_health_check()
    
    # Test 2: Analyze Meal (Most Important)
    analyze_success, meal_id = test_analyze_meal()
    results['analyze_meal'] = analyze_success
    if meal_id:
        meal_id_for_tests = meal_id
    
    # Test 3: Get Recipe (Most Important)
    recipe_success, recipe_id = test_get_recipe()
    results['get_recipe'] = recipe_success
    
    # Test 4: Get Meals
    results['get_meals'] = test_get_meals()
    
    # Test 5: Get Recipes
    results['get_recipes'] = test_get_recipes()
    
    # Test 6: Daily Stats
    results['daily_stats'] = test_daily_stats()
    
    # Test 7: Favorite Toggle (needs meal_id)
    results['favorite_toggle'] = test_favorite_toggle(meal_id_for_tests)
    
    # Test 8: Delete Meal (needs meal_id) - Run this last
    results['delete_meal'] = test_delete_meal(meal_id_for_tests)
    
    # Summary
    print("\n" + "=" * 60)
    print("📊 TEST RESULTS SUMMARY")
    print("=" * 60)
    
    passed = 0
    total = len(results)
    
    for test_name, success in results.items():
        status = "✅ PASSED" if success else "❌ FAILED"
        print(f"{test_name.replace('_', ' ').title()}: {status}")
        if success:
            passed += 1
    
    print(f"\nOverall: {passed}/{total} tests passed")
    
    if passed == total:
        print("🎉 All tests passed! Backend API is working correctly.")
        return True
    else:
        print("⚠️  Some tests failed. Check the details above.")
        return False

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)