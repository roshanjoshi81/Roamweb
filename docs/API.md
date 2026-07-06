# API Reference

## Base URL

```
Development: http://localhost:3000/api
Staging:     https://staging.roam.com.np/api
Production:  https://roam.com.np/api
```

## Authentication

All protected endpoints require a valid session cookie (HTTP-only, set by Supabase Auth).

Error response format:

```json
{
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Authentication required"
  }
}
```

## Endpoints

### Auth

#### POST /api/auth/send-otp

Send OTP to phone number.

**Request:**
```json
{
  "phone": "+9779812345678"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "OTP sent"
}
```

**Errors:** `400` — Invalid phone number. `429` — Too many requests.

---

#### POST /api/auth/verify-otp

Verify the 6-digit OTP code.

**Request:**
```json
{
  "phone": "+9779812345678",
  "code": "123456"
}
```

**Response (200):**
```json
{
  "success": true,
  "session": { "access_token": "...", "refresh_token": "..." },
  "is_new_user": true
}
```

**Errors:** `400` — Invalid code. `401` — Code expired.

---

#### POST /api/auth/register

Complete user registration after OTP verification.

**Request:**
```json
{
  "first_name": "Prakash",
  "interests": ["coffee-chat", "explore-city", "study"],
  "hangout_style": "targeted"
}
```

**Response (201):**
```json
{
  "success": true,
  "user": {
    "id": "uuid",
    "first_name": "Prakash",
    "hangout_style": "targeted"
  }
}
```

**Errors:** `400` — Validation failed. `409` — Already registered.

---

#### POST /api/auth/verify-selfie

Upload and verify live selfie.

**Request:** `multipart/form-data`
- `selfie`: image file (jpg/png, max 5MB)

**Response (200):**
```json
{
  "success": true,
  "selfie_url": "https://supabase.co/storage/v1/...",
  "is_verified": true
}
```

**Errors:** `400` — No face detected. `422` — Spoofing detected.

---

### Users

#### GET /api/users/nearby

Get a list of verified users near the current user.

**Query Parameters:**
| Param | Type | Required | Description |
|---|---|---|---|
| `lat` | number | Y | Current latitude |
| `lng` | number | Y | Current longitude |
| `radius` | number | N | Search radius in meters (default: 2000) |
| `tags` | string | N | Comma-separated interest tag IDs |
| `mode` | string | N | Filter by connection mode |
| `online_only` | boolean | N | Only show "Free Right Now" users |

**Response (200):**
```json
{
  "users": [
    {
      "id": "uuid",
      "first_name": "Raj",
      "photos": ["url1", "url2"],
      "interests": ["coffee-chat", "explore-city"],
      "distance_meters": 350,
      "distance_label": "5 min away",
      "is_online": true,
      "trust_score": 4.8,
      "hangout_count": 12
    }
  ]
}
```

**Errors:** `400` — Missing location.

---

#### GET /api/users/:id

Get a user's public profile.

**Response (200):**
```json
{
  "id": "uuid",
  "first_name": "Raj",
  "photos": ["url1", "url2"],
  "interests": ["coffee-chat", "explore-city"],
  "trust_score": 4.8,
  "hangout_count": 12,
  "friend_count": 8,
  "current_streak": 3,
  "top_skin": { "id": "uuid", "name": "Pimbahal Trail", "rarity": "uncommon" }
}
```

---

#### POST /api/users/:id/report

Report a user.

**Request:**
```json
{
  "category": "harassment",
  "description": "Optional details..."
}
```

**Response (200):**
```json
{
  "success": true,
  "report_id": "uuid"
}
```

---

#### POST /api/users/:id/block

Block a user.

**Response (200):**
```json
{
  "success": true
}
```

---

### Matches

#### POST /api/matches

Create a match request (Targeted mode).

**Request:**
```json
{
  "recipient_id": "uuid",
  "mode": "targeted"
}
```

**Response (201):**
```json
{
  "id": "uuid",
  "status": "pending",
  "is_mutual": false
}
```

---

#### POST /api/matches/:id/respond

Respond to a match request (Targeted mode — both confirmed).

**Request:**
```json
{
  "action": "accept"
}
```

**Response (200):**
```json
{
  "id": "uuid",
  "status": "matched",
  "chat_unlocked": true
}
```

---

#### GET /api/matches/:id/messages

Get messages for a match.

**Query Parameters:**
| Param | Type | Description |
|---|---|---|
| `limit` | number | Max messages (default: 50) |
| `before` | ISO date | Cursor pagination |

**Response (200):**
```json
{
  "messages": [
    {
      "id": "uuid",
      "sender_id": "uuid",
      "content": "Hey! Want to grab coffee?",
      "message_num": 1,
      "created_at": "2026-06-29T12:00:00Z"
    }
  ],
  "remaining": 8,
  "has_more": false
}
```

---

#### POST /api/matches/:id/messages

Send a message.

**Request:**
```json
{
  "content": "Hey! Want to grab coffee?"
}
```

**Response (201):**
```json
{
  "id": "uuid",
  "message_num": 2,
  "remaining": 7
}
```

**Errors:** `403` — Message limit reached. `400` — Blocked content detected.

---

#### POST /api/matches/:id/confirm-meetup

Confirm a meetup time and place.

**Request:**
```json
{
  "place_id": "uuid",
  "scheduled_at": "2026-06-29T16:00:00Z"
}
```

**Response (200):**
```json
{
  "hangout_id": "uuid",
  "status": "selfie_pending"
}
```

---

### Hangouts

#### GET /api/hangouts/:id

Get hangout details and verification status.

**Response (200):**
```json
{
  "id": "uuid",
  "match": { "id": "uuid", "with_user": { "id": "uuid", "first_name": "Raj" } },
  "place": { "id": "uuid", "name": "Pulchowk Canteen", "latitude": 27.1234, "longitude": 85.1234 },
  "scheduled_at": "2026-06-29T16:00:00Z",
  "status": "selfie_pending",
  "participants": [
    { "user_id": "uuid", "selfie_verified": false },
    { "user_id": "uuid", "selfie_verified": false }
  ]
}
```

---

#### POST /api/hangouts/:id/submit-selfie

Submit pre-meetup selfie verification.

**Request:** `multipart/form-data`
- `selfie`: image file

**Response (200):**
```json
{
  "success": true,
  "verified": true,
  "status": "selfie_verified"
}
```

---

#### POST /api/hangouts/:id/check-in

Check in at meetup location.

**Request:**
```json
{
  "latitude": 27.1234,
  "longitude": 85.1234,
  "qr_code": "meetup-qr-token-123"
}
```

**Response (200):**
```json
{
  "success": true,
  "status": "in_progress"
}
```

---

#### POST /api/hangouts/:id/confirm

Mid-hangout random confirmation.

**Request:**
```json
{
  "confirm": true
}
```

**Response (200):**
```json
{
  "success": true,
  "status": "verified",
  "duration_minutes": 45
}
```

---

#### POST /api/hangouts/:id/rate

Submit rating after hangout.

**Request:**
```json
{
  "ratee_id": "uuid",
  "score": true,
  "comment": "Great conversation! really friendly"
}
```

**Response (200):**
```json
{
  "success": true,
  "points_awarded": 1250,
  "streak_updated": true,
  "skin_discovered": null
}
```

---

### Broadcasts

#### POST /api/broadcasts

Create a broadcast post.

**Request:**
```json
{
  "content": "Anyone near Pulchowk want to grab tea?",
  "interest_tags": ["coffee-chat"]
}
```

**Response (201):**
```json
{
  "id": "uuid",
  "visible_to": 12
}
```

---

#### GET /api/broadcasts

Get active broadcasts nearby.

**Query Parameters:** `lat`, `lng`, `radius`

**Response (200):**
```json
{
  "broadcasts": [
    {
      "id": "uuid",
      "user": { "id": "uuid", "first_name": "Bibek", "photo_url": "..." },
      "content": "Anyone near Pulchowk want to grab tea?",
      "tags": ["coffee-chat"],
      "interested_count": 3,
      "created_at": "2026-06-29T12:00:00Z"
    }
  ]
}
```

---

#### POST /api/broadcasts/:id/interested

Express interest in a broadcast.

**Response (200):**
```json
{
  "success": true
}
```

---

### Gamification

#### GET /api/gamification/points

Get current user's points and history.

**Response (200):**
```json
{
  "total_points": 1250,
  "season_points": 1250,
  "history": [
    {
      "id": "uuid",
      "points": 1250,
      "who_multiplier": 3.0,
      "where_multiplier": 2.0,
      "duration_multiplier": 2.0,
      "streak_bonus": 100,
      "created_at": "2026-06-29T12:00:00Z"
    }
  ]
}
```

---

#### GET /api/gamification/streaks

Get current streak information.

**Response (200):**
```json
{
  "current_streak": 3,
  "longest_streak": 5,
  "week_number": 26,
  "last_hangout_week": 26,
  "at_risk": false
}
```

---

#### GET /api/gamification/skins

Get user's skin collection.

**Response (200):**
```json
{
  "skins": [
    {
      "id": "uuid",
      "name": "Pimbahal Trail",
      "rarity": "common",
      "level": "discovered",
      "place_name": "Pimbahal Pond",
      "progress": { "reviewed": false, "friends_brought": 0 }
    }
  ],
  "total_discovered": 4,
  "total_upgraded": 1,
  "total_mastered": 0
}
```

---

#### GET /api/gamification/quests

Get active weekly quests.

**Response (200):**
```json
{
  "week": 26,
  "quests": [
    {
      "id": "uuid",
      "title": "Meet 1 new person this week",
      "description": "Complete a hangout with someone you've never met before",
      "objective_type": "new_person_hangout",
      "objective_count": 1,
      "progress": 0,
      "is_complete": false,
      "reward_points": 500,
      "reward_skin": null
    }
  ]
}
```

---

### Places

#### GET /api/places/nearby

Get places near a location.

**Query Parameters:** `lat`, `lng`, `radius`, `category`

**Response (200):**
```json
{
  "places": [
    {
      "id": "uuid",
      "name": "Pulchowk Canteen",
      "category": "cafe",
      "distance_meters": 50,
      "skin_rarity": "common",
      "skin_available": true
    }
  ]
}
```

---

### Health

#### GET /api/health

Health check endpoint.

**Response (200):**
```json
{
  "status": "ok",
  "timestamp": "2026-06-29T12:00:00.000Z",
  "version": "0.1.0",
  "database": true
}
```

## Error Codes

| Code | HTTP Status | Description |
|---|---|---|
| `UNAUTHORIZED` | 401 | No valid session |
| `FORBIDDEN` | 403 | No permission |
| `NOT_FOUND` | 404 | Resource not found |
| `VALIDATION_ERROR` | 400 | Invalid input |
| `RATE_LIMITED` | 429 | Too many requests |
| `CONFLICT` | 409 | Resource already exists |
| `INTERNAL_ERROR` | 500 | Server error |
| `SERVICE_UNAVAILABLE` | 503 | Database or external service down |
