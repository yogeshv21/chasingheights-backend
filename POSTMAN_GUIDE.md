# Postman API Documentation: Chasing Heights Backend

This guide provides all the necessary information to test the Chasing Heights API using Postman or any other HTTP client.

## ⚙️ Environment Setup
- **Base URL**: `http://localhost:5000/api`
- **Global Variables**:
  - `baseUrl`: `http://localhost:5000/api`
  - `token`: (Obtained after login)

---

## 🔐 Authentication (`/auth`)

### 1. Register User
- **Method**: `POST`
- **URL**: `{{baseUrl}}/auth/register`
- **Body** (JSON):
  ```json
  {
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "phone": "1234567890"
  }
  ```

### 2. Login User
- **Method**: `POST`
- **URL**: `{{baseUrl}}/auth/login`
- **Body** (JSON):
  ```json
  {
    "email": "john@example.com",
    "password": "password123"
  }
  ```
- *Note: Save the returned `token` to use in other requests.*

---

## 🏔 Treks (`/treks`)

### 1. Get All Treks
- **Method**: `GET`
- **URL**: `{{baseUrl}}/treks`
- **Query Params**:
  - `page`: 1
  - `limit`: 10
  - `search`: "Everest"
  - `sort`: "-basePrice"

### 2. Get Trek Details (Full)
- **Method**: `GET`
- **URL**: `{{baseUrl}}/treks/:id`
- *Note: This populates itinerary, availability, gallery, and details.*

### 3. Create Trek (Admin Only)
- **Method**: `POST`
- **URL**: `{{baseUrl}}/treks`
- **Auth**: Bearer Token
- **Body** (form-data):
  - `title`: "Himalayan Adventure"
  - `basePrice`: 1500
  - `image`: [File Upload]
  - (Refer to trek model for other fields)

---

## 📅 Trek Availability (`/treks/:trekId/availability`)

### 1. Get Availability Dates
- **Method**: `GET`
- **URL**: `{{baseUrl}}/treks/:trekId/availability`

### 2. Add Availability Date (Admin)
- **Method**: `POST`
- **URL**: `{{baseUrl}}/treks/:trekId/availability`
- **Body** (JSON):
  ```json
  {
    "date": "2024-06-15",
    "price": 1600,
    "seatsAvailable": 12
  }
  ```

---

## 📜 Trek Itinerary (`/treks/:trekId/itinerary`)

### 1. Add Itinerary Day (Admin)
- **Method**: `POST`
- **URL**: `{{baseUrl}}/treks/:trekId/itinerary`
- **Body** (JSON):
  ```json
  {
    "day": 1,
    "title": "Arrival in Kathmandu",
    "description": "Meet and greet at the airport..."
  }
  ```

---

## 🎫 Bookings (`/bookings`)

### 1. Create Booking
- **Method**: `POST`
- **URL**: `{{baseUrl}}/bookings`
- **Auth**: Bearer Token
- **Body** (JSON):
  ```json
  {
    "trek_id": "TREK_ID_HERE",
    "dateId": "AVAILABILITY_ID_HERE",
    "participants": 2,
    "notes": "Vegetarian meals required"
  }
  ```

### 2. Get My Bookings
- **Method**: `GET`
- **URL**: `{{baseUrl}}/bookings/my`
- **Auth**: Bearer Token

### 3. Cancel Booking
- **Method**: `PATCH`
- **URL**: `{{baseUrl}}/bookings/:id/cancel`
- **Auth**: Bearer Token

---

## 🖼 Gallery & Details

### 1. Update Gallery (Admin - Supports Multiple Uploads)
- **Method**: `PUT`
- **URL**: `{{baseUrl}}/treks/:trekId/gallery`
- **Auth**: Bearer Token
- **Body** (form-data):
  - `photos`: [File Upload] (You can select multiple files if using Postman's "Files" type)
  - `photos`: [File Upload]
  - `videos`: (JSON string or separate fields if controller supports it, though current implementation expects JSON body for videos)
- *Note: This will upload images to Cloudinary and add them to the gallery.*

### 2. Add Single Photo to Gallery (Admin)
- **Method**: `POST`
- **URL**: `{{baseUrl}}/treks/:trekId/gallery/photos`
- **Auth**: Bearer Token
- **Body** (form-data):
  - `photo`: [File Upload]
- *Note: Uploads a single image to Cloudinary and pushes it to the photos array.*

### 3. Update Details (Admin)
- **Method**: `PUT`
- **URL**: `{{baseUrl}}/treks/:trekId/details`
- **Body** (JSON):
  ```json
  {
    "description": "Long trek description...",
    "included": ["Guide", "Meals"],
    "notIncluded": ["Insurance"]
  }
  ```

---

## ⭐ Reviews (`/reviews`)

### 1. Add Review
- **Method**: `POST`
- **URL**: `{{baseUrl}}/reviews`
- **Auth**: Bearer Token
- **Body** (JSON):
  ```json
  {
    "trekId": "TREK_ID_HERE",
    "rating": 5,
    "comment": "Amazing experience!"
  }
  ```

---

## 🛠 Testing Tips
1. **Authentication**: For all `Private` routes, go to the **Auth** tab in Postman, select **Bearer Token**, and paste your token.
2. **File Uploads**: Use `form-data` for creating/updating treks to upload images.
3. **IDs**: Always replace `:id`, `:trekId`, etc., with actual MongoDB ObjectIDs from your database.
