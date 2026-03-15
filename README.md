# Chub: API Documentation for AI Agents

**Versioned, annotated API documentation that agents learn from.**

Agents hallucinate APIs and forget what they learn between sessions. Chub fixes this by providing:

✅ **Curated API reference** (Dante billing, Telegram, etc.)  
✅ **Persistent annotations** (agents discover edge cases, next agent learns them)  
✅ **Feedback voting** (identify problematic APIs)  
✅ **Language variants** (Python, JavaScript—agents pick the version they need)  

## Installation

```bash
npm install -g @ai2me/chub
# or
npm install @ai2me/chub
```

## Quick Start

### Search Available APIs

```bash
$ chub search billing
Found 1 doc(s):
  dante-billing
```

### Get Full Documentation

```bash
$ chub get dante-billing --lang py

=== dante-billing ===

# Dante Billing API

**Version:** 1.0.0
**Status:** Production
**Base URL:** `http://localhost:3000`

## Authentication

All requests require Bearer token...

[... full API reference ...]

--- ANNOTATION (last updated: 2026-03-15T17:38:00Z) ---
Webhook requires X-Dante-Signature header with HMAC-SHA256 of raw body
```

### Add Your Discovery

Found something missing? Annotate it for the next agent:

```bash
$ chub annotate dante-billing "Rate limit resets every 60 seconds, check X-RateLimit-Reset header"
Annotation added for: dante-billing
```

### Vote on Quality

After using the API docs:

```bash
$ chub feedback dante-billing up
Upvoted: dante-billing (total votes: 3)
```

## Directory Structure

```
chub/
├── api-docs/
│   ├── dante-billing.md        # Dante Billing API reference
│   ├── telegram-api.md         # Telegram Bot API reference
│   └── [other APIs...]
├── chub.js                      # CLI tool
├── SKILL.md                     # Agent skill integration
├── package.json
└── .annotations.json            # Persistent agent discoveries
```

## For Agents

### Use in Your Workflow

```python
import subprocess

# Before making API calls, fetch docs
docs = subprocess.run(['chub', 'get', 'dante-billing', '--lang', 'py'],
                      capture_output=True, text=True).stdout
print(docs)  # Read the full API reference

# Make your API calls...

# Discovered something? Help the next agent
subprocess.run(['chub', 'annotate', 'dante-billing', 'Include raw body in webhook signature verification'])

# Vote on these docs
subprocess.run(['chub', 'feedback', 'dante-billing', 'up'])
```

See [SKILL.md](./SKILL.md) for full agent integration guide.

## For Teams

### Add New API Docs

1. Create `api-docs/new-service.md` with full reference
2. Test with agents: `chub get new-service`
3. Commit to git: `git add api-docs/ && git commit`
4. Team pulls latest: `git pull`

### Monitor Doc Quality

```bash
$ chub annotate --list
Annotations:
dante-billing:
  Note: Rate limit resets every 60 seconds...
  Updated: 2026-03-15T17:38:00Z
  Votes: 3

telegram-api:
  Note: Missing webhook signature validation docs
  Votes: -1  # Needs attention!
```

Negative feedback? Update the markdown and re-test with agents.

## Configuration

**Docs directory:** `./api-docs/` (relative to chub.js)  
**Annotations file:** `.annotations.json` (in chub root)  
**Git tracking:** Both files are version-controlled (team sees all agent discoveries)

## Commands

| Command | Purpose |
|---------|---------|
| `chub search [query]` | Find available API docs |
| `chub get <id>` | Fetch full reference (with annotations) |
| `chub get <id> --lang py` | Python-specific version |
| `chub annotate <id> <note>` | Add discovery for next agent |
| `chub annotate --list` | View all annotations |
| `chub feedback <id> <up|down>` | Vote on doc quality |

## API Docs Included

### Dante Billing (`dante-billing.md`)
Endpoints for creating customers, managing subscriptions, verifying codes, handling webhooks.

### Telegram API (`telegram-api.md`)
Bot methods for sending messages, managing groups, webhooks, admin checks, context loading.

## Design Philosophy

**Agents should not hallucinate APIs.** Instead:

1. Before making calls → fetch docs from Chub
2. Use docs exactly as specified
3. Discover gaps? Annotate them immediately
4. Vote when done → helps maintain quality
5. Next agent inherits your discoveries

This creates a **learning system** where agent experiences compound over time.

## Future Enhancements

- [ ] Language-specific variants (JavaScript, TypeScript, Go)
- [ ] Diff tracking when APIs change
- [ ] Integration with GitHub issues (auto-file bugs for negative-feedback docs)
- [ ] Metrics: which APIs are used most? Which have issues?
- [ ] Multi-version support (v1, v2 of same API)

## License

MIT
