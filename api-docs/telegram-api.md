# Telegram API Reference for AI2me Bots

**Version:** 1.0.0  
**Language:** Python  
**Status:** Production  
**Base URL:** `https://api.telegram.org/bot{TOKEN}`

## Authentication

All requests require bot token in URL path:

```
https://api.telegram.org/bot{TOKEN}/METHOD
```

For AI2me: Token is `8671240006:AAGRKdIM3f8sIXyFOGB84_yomEIcS8DJAlw` (Dante K bot)

---

## Core Methods

### 1. Send Message

```
POST /api/telegram/sendMessage
```

**Body:**
```json
{
  "chat_id": 490130544,
  "text": "Hello from Dante K",
  "parse_mode": "Markdown|HTML|MarkdownV2",
  "reply_markup": {
    "inline_keyboard": [
      [
        {
          "text": "Button Text",
          "callback_data": "action_123"
        }
      ]
    ]
  }
}
```

**Response (200):**
```json
{
  "ok": true,
  "result": {
    "message_id": 12345,
    "chat": {
      "id": 490130544,
      "type": "private"
    },
    "date": 1689506400,
    "text": "Hello from Dante K"
  }
}
```

---

### 2. Edit Message

```
POST /api/telegram/editMessageText
```

**Body:**
```json
{
  "chat_id": 490130544,
  "message_id": 12345,
  "text": "Updated message",
  "parse_mode": "Markdown"
}
```

---

### 3. Get Updates (Polling)

```
GET /api/telegram/getUpdates?offset={offset}&timeout=30
```

**Response (200):**
```json
{
  "ok": true,
  "result": [
    {
      "update_id": 123456789,
      "message": {
        "message_id": 12345,
        "date": 1689506400,
        "chat": {
          "id": 490130544,
          "first_name": "Carlos"
        },
        "text": "/metrics"
      }
    }
  ]
}
```

---

### 4. Answer Callback Query

```
POST /api/telegram/answerCallbackQuery
```

**Body:**
```json
{
  "callback_query_id": "query_abc123",
  "text": "Processing...",
  "show_alert": false
}
```

---

### 5. Get Chat Member

```
GET /api/telegram/getChatMember?chat_id={chat_id}&user_id={user_id}
```

**Response (200):**
```json
{
  "ok": true,
  "result": {
    "user": {
      "id": 490130544,
      "first_name": "Carlos"
    },
    "status": "administrator|member|left|kicked",
    "is_member": true
  }
}
```

---

### 6. Add Chat Member

```
POST /api/telegram/addChatMember
```

**Body:**
```json
{
  "chat_id": -1001234567890,
  "user_id": 7666213682
}
```

**Response (200):**
```json
{
  "ok": true
}
```

---

## Webhook Integration

Instead of polling `getUpdates`, register webhook for real-time updates:

```
POST /api/telegram/setWebhook
```

**Body:**
```json
{
  "url": "https://your-server.com/telegram/webhook",
  "secret_token": "your_secret"
}
```

**Incoming webhook (POST from Telegram):**
```json
{
  "update_id": 123456789,
  "message": {
    "message_id": 12345,
    "chat": { "id": 490130544 },
    "text": "/metrics"
  }
}
```

---

## AI2me Integration Points

### Admin Allowlist

Only these Telegram IDs can execute restricted commands:
- `490130544` (Carlos)
- `1645805608` (Nico)
- `7666213682` (Santino)
- `1492019334` (light)

Check before executing sensitive commands.

### Context Preloader

Before responding to a user, fetch context:

```python
from context_preloader import get_customer_context

customer_id = get_customer_id_from_telegram_user(user_id)
context = get_customer_context(customer_id, intent='metrics')
# context contains: revenue_monthly, growth_rate, profit, expenses
```

### Intent Keywords

Detect user intent from message text:

| Keyword | Intent | Context Needed |
|---------|--------|-----------------|
| metrics, revenue, profit, growth | financial | MRR, YTD, growth_rate, profit |
| team, headcount, hiring | team | team_size, open_roles, hiring_stage |
| timeline, launch, when | project | project_status, milestones, eta |
| cash, runway, burn | financials | burn_rate, runway_months, cash_balance |

---

## Error Handling

### Common Errors

| Error | Reason | Fix |
|-------|--------|-----|
| 400: Bad Request | Invalid params | Validate chat_id, user_id format |
| 401: Unauthorized | Wrong bot token | Check `TELEGRAM_BOT_TOKEN` env var |
| 403: Forbidden | No permission to add user | User already in group or banned |
| 429: Too Many Requests | Rate limited | Implement exponential backoff |

### Rate Limits

- 30 requests / second per bot
- 100 messages / second to same chat

Implement queue + backoff for bulk operations.

---

## Group Management

### Customer Group Workflow

1. **Customer creates group** (e.g., "AI2me Board")
2. **Admin calls `/invite-bots`** in group
3. **System adds 12 C-level bots** (Victoria, Marcus, Raj, etc.)
4. **Bots join with permissions:**
   - `can_send_messages`: true
   - `can_edit_messages`: true
   - `can_send_media_messages`: true
   - `can_read_all_group_messages`: true

### Validate Group

```python
def validate_group(chat_id):
    # Check group exists
    # Check bots are members
    # Check bots have send permissions
    # Return: {valid: bool, missing_bots: [list]}
```

---

## Notes

- All timestamps are Unix epoch (seconds)
- chat_id for groups: negative integer (e.g., `-1001234567890`)
- chat_id for private chats: positive integer (e.g., `490130544`)
- Parse HTML for rich formatting: `<b>bold</b>`, `<i>italic</i>`
- **No sensitive data in message text** (API logs are visible)
