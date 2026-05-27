# DialogHandler

A Node.js Socket.IO server that acts as the **conversation engine** for chat and voice bots. It manages per-user dialogue sessions, drives a configurable call-flow (question → NLP intent → next step), calls third-party APIs to fetch dynamic data, and emits structured responses back to connected clients (e.g. [WhatsappHandler](https://github.com/gurneet13/whatsappHandler)).

---

## Architecture

```
WhatsappHandler (Socket.IO client)
        ↕  (Socket.IO events)
DialogHandler  (Socket.IO server · port 3033)
        ↕
  ┌─────┴──────┐
  │            │
NLP Service  External APIs
(gRPC :50051) (orbitstack CRM, etc.)
        ↕
    MongoDB
```

---

## Features

- **Session management** — per-user `LineManager` instances tracked in a `HashMap` by session ID
- **Call-flow engine** — drives a JSON-defined dialogue graph with question types:
  - `STANDARD` — send a message, capture response
  - `API_CONDITIONAL` — call a third-party API, branch on response values
  - `BUTTON_CONDITIONAL` — present buttons, route based on selection
  - `FINAL` — end the conversation and emit a `Final` event
- **NLP intent detection** — forwards messages to an NLP service over gRPC, routes on returned intents
- **Dynamic slot filling** — replaces `{slotName}` placeholders in questions/URLs with captured values
- **MongoDB integration** — full CRUD helper layer in `helpers/util.js`

---

## Prerequisites

- Node.js ≥ 16
- A running MongoDB instance (Atlas or self-hosted)
- A running NLP gRPC service (optional — only needed for `isQuickASR` questions)

---

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

```bash
cp .env.example .env
```

Fill in your values:

| Variable | Description |
|---|---|
| `MONGOURI` | Full MongoDB connection string |
| `MONGO_DATABASE` | Database name to use |
| `PORT` | Port to listen on (default: `3033`) |
| `NLP_GRPC_URL` | gRPC address of the NLP service (default: `localhost:50051`) |

### 3. Start the server

```bash
node index.js
```

---

## Socket.IO Protocol

### Listened (client → DialogHandler)

| Event | Payload | Description |
|---|---|---|
| `bot-question-response` | `{ id, message, customerName?, customerPhone?, flowId? }` | User message or button/list reply. Creates a new session if `id` is not known. |
| `Bye` | `{ id }` | Destroys the session for that user |

### Emitted (DialogHandler → client)

| Event | Payload | Description |
|---|---|---|
| `welcome` | `{ message, id }` | Sent on every new socket connection |
| `bot-response` | `{ socketId, type, message, currentQuestion, slots }` | Mid-conversation bot message |
| `Final` | `{ socketId, type, message, currentQuestion, slots }` | Last message in the conversation flow |

---

## Project Structure

```
DialogHandler/
├── index.js                   # HTTP + Socket.IO server entry point
├── DialogHandler.js           # Socket.IO event router, session map
├── LineManager.js             # Per-session dialogue engine (call-flow, slots, NLP)
├── .env.example               # Template for required environment variables
├── config/
│   ├── index.js               # App config (port, etc.)
│   └── db/
│       ├── index.js           # MongoDB connector singleton init
│       └── mongo.js           # MongoClient with auto-reconnect
└── helpers/
    ├── GrpcConnector.js       # gRPC client for NLP intent service
    ├── ThirdPartyAPICaller.js # axios-based HTTP client for external APIs
    ├── util.js                # MongoDB query helpers + findVal utility
    └── nlp.proto              # Protobuf definition for the NLP gRPC service
```

---

## Known Limitations & TODOs

- **In-memory sessions** — `HashMap` is not persistent; all sessions are lost on restart. Consider persisting session state in MongoDB or Redis for production.
- **Hardcoded call-flow** — the dialogue graph is defined inline in `LineManager.initDialoge()`. It should be loaded from MongoDB based on `customerInfo.conversationFlowId`.
- **Broadcast emit** — `this.socketCon.emit()` broadcasts to *all* connected clients instead of the intended user. Restore `socket.join(userData.id)` and use `this.socketCon.to(sessionId).emit()` for targeted delivery.
- **`destroyInstance()`** — stub method; gRPC and socket resources are not cleaned up when a session ends.

---

## Security Notes

- **Never commit `.env`** — it is listed in `.gitignore`. Use `.env.example` as the template.
- **Rotate your MongoDB credentials** if they were ever committed to git history.
- `rejectUnauthorized` is enabled in production — only disabled in `development` mode for self-signed certs.

---

## License

MIT
