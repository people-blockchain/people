# Support team API

Authenticated JSON API for a site operator or orchestrator (for example Turnstone) to handle escalated live-chat threads. Escalations **do not** go to Telegram.

Base URL: `https://www.peopleblockchain.network` (or the preview origin).

All routes: `/api/support/team`

## Auth

`Authorization: Bearer <SUPPORT_TEAM_API_SECRET>`

The secret is compared in constant time. An unset or empty secret never matches (403).

Do not send user session cookies. Discover-admin sessions are not accepted here; use this bearer only.

## List open and escalated threads (with messages)

```
GET /api/support/team
GET /api/support/team?status=escalated
GET /api/support/team?status=open
```

Default (no `status`) returns threads whose status is `open` or `escalated`, newest `lastMessageAt` first (cap 100), each with up to 200 messages (oldest first).

Response:

```json
{
  "threads": [
    {
      "thread": {
        "id": "uuid",
        "status": "escalated",
        "userId": "…",
        "userEmail": "user@example.com",
        "lastMessageAt": "2026-12-09T00:00:00.000Z",
        "createdAt": "2026-12-09T00:00:00.000Z",
        "updatedAt": "2026-12-09T00:00:00.000Z"
      },
      "messages": [
        {
          "id": "uuid",
          "senderRole": "user",
          "senderName": null,
          "body": "How do I buy PPL?",
          "source": "user",
          "createdAt": "2026-12-09T00:00:00.000Z"
        },
        {
          "id": "uuid",
          "senderRole": "bot",
          "senderName": "PEOPLE Assistant",
          "body": "I've passed your question to the team, we'll answer right here",
          "source": "fallback",
          "createdAt": "2026-12-09T00:00:01.000Z"
        }
      ]
    }
  ]
}
```

`source` is `user` | `ai` | `fallback` | `agent` (null on rows from before migration 0030).

## One thread

```
GET /api/support/team?threadId=<uuid>
```

404 `{ "error": "not_found" }` if missing.

## Post a team reply (shown in the user chat)

```
POST /api/support/team
Content-Type: application/json

{ "action": "reply", "threadId": "<uuid>", "message": "…", "senderName": "Support" }
```

`senderRole` is always `agent`. Max 2000 characters. The user sees this bubble on the next poll (30s while the widget is open) or after refresh.

## Close a thread

```
POST /api/support/team
{ "action": "close", "threadId": "<uuid>" }
```

A later user message re-opens the thread (`open`).

## Add a manual knowledge-base entry

Included in lexical retrieval together with the generated site index (no redeploy required).

```
POST /api/support/team
{ "action": "kb", "question": "…", "answer": "…", "locale": "en" }
```

`locale` is optional (`xx` or omit for all languages). Question max 500 chars, answer max 4000.

List entries: `GET /api/support/team?kb=1`

## Escalation webhook (optional)

When a thread is marked `escalated` (assistant cannot answer, user asks for a human, or the model is unavailable), the site may POST:

```
POST $SUPPORT_ESCALATION_WEBHOOK_URL
Content-Type: application/json
Authorization: Bearer $SUPPORT_TEAM_API_SECRET   # only if the secret is set
```

```json
{
  "type": "thread_escalated",
  "threadId": "uuid",
  "reason": "no_context | human_requested | model_no_key | model_http | model_escalate | assistant_error",
  "preview": "user text, truncated",
  "at": "ISO-8601"
}
```

If `SUPPORT_ESCALATION_WEBHOOK_URL` is unset, the webhook is skipped. Failures are logged and never fail the user request.

## Errors

| status | error |
| --- | --- |
| 403 | `forbidden` |
| 400 | `invalid_status`, `invalid_action`, `invalid_thread_id`, `message_required`, `question_required`, … |
| 404 | `not_found` |

## Example (orchestrator)

```
curl -sS -H "Authorization: Bearer $SUPPORT_TEAM_API_SECRET" \
  "$ORIGIN/api/support/team?status=escalated"

curl -sS -X POST -H "Authorization: Bearer $SUPPORT_TEAM_API_SECRET" \
  -H "Content-Type: application/json" \
  -d '{"action":"reply","threadId":"THREAD_ID","message":"PPL is credited on PEOPLE (chain 97400)."}' \
  "$ORIGIN/api/support/team"

curl -sS -X POST -H "Authorization: Bearer $SUPPORT_TEAM_API_SECRET" \
  -H "Content-Type: application/json" \
  -d '{"action":"close","threadId":"THREAD_ID"}' \
  "$ORIGIN/api/support/team"
```
