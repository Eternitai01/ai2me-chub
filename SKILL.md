# Chub: Versioned API Documentation Skill

**Purpose:** Agents can fetch, learn, and update versioned API documentation for AI2me services.

## Installation

```bash
# Clone or link the chub directory to your agent skills
ln -s /data/.openclaw/chub ~/.claude/skills/chub
# or
cp -r /data/.openclaw/chub ~/.openclaw/workspace-cto/skills/chub
```

## CLI Commands

### Search Available Docs

```bash
chub search billing
chub search telegram
chub search               # List all docs
```

### Get Specific API Documentation

```bash
# Get Dante Billing API docs
chub get dante-billing --lang py

# Get Telegram API docs  
chub get telegram-api --lang py
```

Output: Full markdown documentation with annotations (if any).

### Add Annotations (Discovery)

When you discover something missing or wrong in the docs:

```bash
chub annotate dante-billing "Webhook requires X-Dante-Signature header with HMAC-SHA256 of raw body"
chub annotate telegram-api "addChatMember requires chat already has space available"
```

These annotations **persist** and appear in next agent's `chub get` output.

### View All Annotations

```bash
chub annotate --list
```

Shows all discovered edge cases and notes from previous agents.

### Vote on Doc Quality

After using an API doc, vote to help maintain quality:

```bash
chub feedback dante-billing up    # These docs were accurate
chub feedback telegram-api down   # Missing important details
```

Feedback is aggregated to show which APIs need maintenance.

## Usage in Agent Workflows

### Before Making API Calls

1. **Fetch the relevant API docs**
   ```bash
   chub get dante-billing --lang py
   ```

2. **Read annotations** (edge cases from other agents)
   ```
   # Automatically shown in chub get output
   ```

3. **Make API call** using docs
   ```python
   # Example from docs
   import requests
   response = requests.post('http://localhost:3000/api/customers', 
     json={"email": "...", "tier": "..."},
     headers={"Authorization": "Bearer ..."}
   )
   ```

4. **Discover edge case?** Annotate it
   ```bash
   chub annotate dante-billing "Email must be unique across all customers"
   ```

5. **Done making calls?** Vote on docs
   ```bash
   chub feedback dante-billing up
   ```

## Example Agent Workflow

```python
import subprocess
import json

# Step 1: Search for relevant API
result = subprocess.run(['chub', 'search', 'billing'], capture_output=True, text=True)
print(result.stdout)  # "dante-billing"

# Step 2: Get full docs
result = subprocess.run(['chub', 'get', 'dante-billing', '--lang', 'py'], capture_output=True, text=True)
docs = result.stdout
print(docs)  # Full API reference with annotations

# Step 3: Follow docs to make API call
# ... make request to /api/customers ...

# Step 4: Discover missing detail
subprocess.run(['chub', 'annotate', 'dante-billing', 'Tier enum must be: starter|growth|enterprise|strategic'])

# Step 5: Rate the docs
subprocess.run(['chub', 'feedback', 'dante-billing', 'up'])
```

## API Docs Available

### Dante Billing API (`dante-billing.md`)
- Create/manage customers
- Create/manage subscriptions
- Verify extension codes
- Webhooks for subscription events
- Error handling & rate limits

### Telegram API (`telegram-api.md`)
- Send/edit messages
- Polling vs. webhooks
- Callback queries
- Group management
- Admin allowlist checks
- Context preloader integration

## Implementation Notes

**For Agents:**
- Always `chub get <id>` before making API calls to a service
- Read annotations — they contain discovered edge cases
- Vote after testing — helps identify problem APIs

**For Team:**
- Annotations are stored in `.annotations.json` (tracked in git)
- Feedback votes are cumulative (up/down)
- Review docs weekly if feedback < 0 (indicates problems)
- Update markdown when API changes, commit to git

**For Developers:**
- Add new API docs: Create `new-service.md` in `api-docs/`
- Push to GitHub: All team members sync with `git pull`
- Maintain backwards compatibility: Version docs if APIs change
