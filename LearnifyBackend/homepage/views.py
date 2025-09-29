import json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.contrib.auth import authenticate, login
# homepage/views.py (Add this function)

from django.http import HttpResponse

def home_view(request):
    """Simple view for the root path."""
    return HttpResponse("<h1>Welcome to the Learnify Backend API!</h1><p>Endpoints are ready.</p>")

# ... Keep your existing signup_view and login_view below this ...
@csrf_exempt
def signup_view(request):
    """Handles new user registration POST requests."""
    if request.method == 'POST':
        try:
            # Decode the JSON body from the frontend
            data = json.loads(request.body)
            email = data.get('email')
            password = data.get('password')

            # --- Authentication Logic Placeholder ---
            # In a real app, you would:
            # 1. Validate email and password strength
            # 2. Check if a user with that email already exists
            # 3. Create a new user (e.g., User.objects.create_user(email, password))
            
            # Placeholder for successful registration:
            if email and password:
                 return JsonResponse({'message': 'User registered successfully!'}, status=201)
            else:
                 return JsonResponse({'error': 'Missing email or password'}, status=400)
            # --- End Placeholder ---

        except json.JSONDecodeError:
            return JsonResponse({'error': 'Invalid JSON format'}, status=400)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)
    
    return JsonResponse({'error': 'Invalid request method'}, status=405)


# In homepage/views.py

@csrf_exempt
def login_view(request):
    if request.method == 'POST':
        data = json.loads(request.body)
        email = data.get('email')
        password = data.get('password')

        # === REPLACE THIS LOGIC ===
        user = authenticate(request, username=email, password=password)
        
        if user is not None:
            login(request, user) # Use Django's built-in session login
            return JsonResponse({'message': 'Login successful'}, status=200)
        else:
            return JsonResponse({'error': 'Invalid Credentials. Try again.'}, status=401)
        # ==========================