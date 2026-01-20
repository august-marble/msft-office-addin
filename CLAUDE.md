# Marble Excel Add-in

## Project Overview
Excel add-in for Marble - AI tax research assistant with a conversational chat interface. Mirrors the assistant-frontend patterns for a consistent user experience.

## Tech Stack
- React 18 + TypeScript
- Office.js (Excel Add-in APIs)
- Tailwind CSS
- Zustand (state management)
- Auth0 (authentication)
- Webpack

## Project Structure
```
src/
├── taskpane/           # Main task pane UI
│   ├── components/
│   │   ├── App.tsx           # Auth routing (SignIn vs Chat)
│   │   ├── auth/             # Authentication UI
│   │   │   └── SignInPage.tsx
│   │   └── chat/             # Chat components
│   │       ├── ChatContainer.tsx      # Main layout
│   │       ├── MessagesList.tsx       # Message list
│   │       ├── MessageBubble.tsx      # User/Assistant messages
│   │       ├── StreamingMessage.tsx   # Streaming content
│   │       ├── MessageInput.tsx       # Auto-resize input
│   │       ├── ScrollToBottomButton.tsx
│   │       └── MessageFeedbackDialog.tsx
│   ├── hooks/
│   │   ├── useMessages.ts      # Message operations
│   │   ├── useSessionUI.ts     # Input state + modals
│   │   ├── useScrollToBottom.ts
│   │   └── useDialog.ts        # Office.js dialog
│   ├── services/
│   │   ├── auth/               # Auth0 integration
│   │   │   ├── index.tsx       # AuthProvider + hooks
│   │   │   ├── hooks.ts        # Role check hooks
│   │   │   └── types.ts        # Auth types
│   │   └── mockChat.ts         # Mock streaming (Phase 2)
│   ├── store/                  # Zustand stores
│   │   ├── useSessionStore.ts
│   │   ├── useUIStore.ts
│   │   └── useMessagesStore.ts
│   ├── types/
│   └── styles/
├── dialog/             # Full response dialog
│   ├── dialog.html
│   ├── index.tsx
│   └── components/
│       └── FullResponseDialog.tsx
└── commands/           # Ribbon button commands
```

## Key Files
- `manifest.xml` - Office add-in configuration
- `webpack.config.js` - Build config (needs Auth0 env vars)
- `src/taskpane/services/mockChat.ts` - Mock streaming responses
- `src/taskpane/services/auth/index.tsx` - Auth0 provider

## Commands
```bash
npm run dev-server    # Start HTTPS dev server on localhost:3000
npm run build         # Production build
npm run validate      # Validate manifest.xml
```

## Environment Variables (webpack.DefinePlugin)
```js
AUTH0_CLIENT_ID     # Auth0 application client ID
AUTH0_DOMAIN        # Auth0 domain (e.g., marble.auth0.com)
AUTH0_AUDIENCE      # Auth0 API audience
```

## Testing
1. Run `npm run dev-server`
2. Open Excel Online (requires M365 subscription or Developer Program)
3. Insert > Add-ins > Upload My Add-in > select manifest.xml
4. Task pane appears on right side

## Architecture (Mirrors assistant-frontend)

### What Mirrors:
- Auth0 integration with global fetch wrapper
- Zustand stores (useSessionStore, useUIStore, useMessagesStore)
- Chat UI components (ChatContainer, MessagesList, MessageBubble, etc.)
- Message input with auto-resize
- Streaming message display
- Thumbs up/down feedback
- Copy to clipboard
- Scroll to bottom button

### Simplified/Excluded:
- No sidebar (single session only)
- No model selection (Phase 3)
- No research mode (Phase 3)
- File upload is placeholder only
- Mock streaming instead of real API (Phase 3)

## Phase 2 Status (Complete)
- [x] Auth0 authentication (Google + email)
- [x] Chat UI with streaming messages
- [x] Message feedback (thumbs up/down)
- [x] Full response dialog
- [x] New chat functionality
- [x] Mock streaming responses

## Phase 3 (Future)
- [ ] Connect to real assistant-api via WebSocket
- [ ] Session persistence
- [ ] File upload functionality
- [ ] Model selection (admin)
- [ ] Research mode toggle
