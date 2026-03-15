# Dante Billing API

**Version:** 1.0.0  
**Language:** Python, JavaScript  
**Status:** Production  
**Base URL:** `http://localhost:3000` (local), `https://72.62.26.150:3000` (Dante VPS)

## Authentication

All requests require Bearer token in `Authorization` header:

```
Authorization: Bearer <API_TOKEN>
```

Tokens are issued per customer on signup.

## Endpoints

### 1. Create Customer

```
POST /api/customers
```

**Body:**
```json
{
  "email": "customer@example.com",
  "company": "Acme Inc",
  "tier": "starter|growth|enterprise|strategic"
}
```

**Response (201):**
```json
{
  "customer_id": "cust_abc123",
  "email": "customer@example.com",
  "company": "Acme Inc",
  "tier": "starter",
  "trial_ends": "2026-04-15T00:00:00Z",
  "created_at": "2026-03-15T17:38:00Z"
}
```

**Errors:**
- `400`: Invalid tier
- `409`: Email already exists

---

### 2. Get Customer

```
GET /api/customers/:customer_id
```

**Response (200):**
```json
{
  "customer_id": "cust_abc123",
  "email": "customer@example.com",
  "tier": "starter",
  "trial_ends": "2026-04-15T00:00:00Z",
  "status": "active|trialing|suspended",
  "subscription_active": true,
  "next_billing_date": "2026-04-15T00:00:00Z"
}
```

---

### 3. Create Subscription

```
POST /api/subscriptions
```

**Body:**
```json
{
  "customer_id": "cust_abc123",
  "tier": "growth",
  "billing_cycle": "monthly|annual",
  "seats": 3
}
```

**Response (201):**
```json
{
  "subscription_id": "sub_xyz789",
  "customer_id": "cust_abc123",
  "tier": "growth",
  "monthly_amount": 799,
  "billing_cycle": "monthly",
  "seats": 3,
  "per_seat_cost": 40,
  "status": "active",
  "next_renewal": "2026-04-15T00:00:00Z"
}
```

---

### 4. Update Subscription

```
PATCH /api/subscriptions/:subscription_id
```

**Body (at least one required):**
```json
{
  "tier": "enterprise",
  "seats": 5,
  "billing_cycle": "annual"
}
```

**Response (200):** Updated subscription object

---

### 5. Cancel Subscription

```
DELETE /api/subscriptions/:subscription_id
```

**Response (204):** No content

---

### 6. Get Invoices

```
GET /api/customers/:customer_id/invoices
```

**Query params:**
- `limit`: 1-100 (default: 20)
- `offset`: Pagination (default: 0)

**Response (200):**
```json
{
  "invoices": [
    {
      "invoice_id": "inv_abc123",
      "amount": 799,
      "currency": "USD",
      "issued_at": "2026-03-15T00:00:00Z",
      "due_at": "2026-04-15T00:00:00Z",
      "status": "paid|pending|failed",
      "pdf_url": "https://..."
    }
  ],
  "total": 5,
  "offset": 0
}
```

---

### 7. Verify Extension Code

```
POST /api/extension-codes/verify
```

**Body:**
```json
{
  "code": "EXTEND-7DAYS-abc123def456",
  "customer_id": "cust_abc123"
}
```

**Response (200):**
```json
{
  "code": "EXTEND-7DAYS-abc123def456",
  "valid": true,
  "days_added": 7,
  "new_trial_end": "2026-04-22T00:00:00Z"
}
```

**Errors:**
- `400`: Invalid code format
- `404`: Code not found
- `410`: Code already used
- `409`: Code expired

---

## Webhooks

### Subscription Event Webhook

**Event:** `subscription.renewed`  
**Method:** `POST` to customer's registered webhook URL  
**Body:**
```json
{
  "event": "subscription.renewed",
  "subscription_id": "sub_xyz789",
  "customer_id": "cust_abc123",
  "amount_charged": 799,
  "next_renewal": "2026-04-15T00:00:00Z",
  "timestamp": "2026-03-15T17:38:00Z"
}
```

**Signature:** HMAC-SHA256 in `X-Dante-Signature` header. Verify against raw request body.

---

## Error Codes

| Code | Meaning |
|------|---------|
| 400 | Bad request (invalid params) |
| 401 | Unauthorized (missing/invalid token) |
| 404 | Resource not found |
| 409 | Conflict (duplicate email, already used code) |
| 410 | Gone (code expired) |
| 500 | Server error |

---

## Rate Limits

- 100 requests / minute per API token
- Headers: `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`

---

## Notes

- All timestamps are UTC (ISO 8601)
- Currency is always USD
- Billing amounts shown are base (before local taxes)
- Trial duration: 30 days from customer creation
- **Extension codes are one-time use only**
