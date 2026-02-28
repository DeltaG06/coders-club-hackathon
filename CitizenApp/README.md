# ApnaSamadhan - Citizen App 📱

This is the Phase 1 React Native application for the ApnaSamadhan AI-driven grievance resolution system. The app is structured with a clean, modular civic-tech style UI.

## 📁 Architecture Overview

- **`/components`**: Reusable UI components (buttons, inputs, cards)
- **`/models`**: Data models and types
- **`/navigation`**: React Navigation config (`AppNavigator.js`)
- **`/screens`**: Main application screens (`Submission`, `My Complaints`, `AI Chatbot`)
- **`/services`**: External API abstractions (`complaintService.js`)
- **`/theme`**: Centralized design tokens (colors, typography)
- **`/utils`**: Helper functions and constants

## 🔌 Integration Guide (Backend + Gemini AI)

The app is currently using mock data and simulated API delays in `src/services/complaintService.js`. To connect it to your actual backend (which in turn talks to Gemini Pro), update the service file as follows:

### 1. Complaint Service (`complaintService.js`)

Replace the mock implementation with actual `fetch` or `axios` calls pointing to your REST API.

```javascript
const API_BASE_URL = 'https://your-backend-api.com/api';

export const submitComplaint = async (complaintData) => {
  // Use FormData for image uploads if applicable
  const response = await fetch(`${API_BASE_URL}/complaints`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(complaintData),
  });
  return response.json(); 
  /* 
    Expected Backend Processing:
    1. Receive image/text
    2. Pass to Gemini Pro for categorization & urgency scoring
    3. Save to Database
    4. Return AI-enriched response to this app
  */
};
```

### 2. AI Chatbot Integration

The `sendChatMessage` function should pass the user message and history to the backend. The backend handles the Gemini Pro API key securely and returns the parsed response.

```javascript
export const sendChatMessage = async (message, history) => {
  const response = await fetch(`${API_BASE_URL}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, history }),
  });
  
  const data = await response.json();
  return {
    text: data.reply, // The message from Gemini Pro via backend
    sender: 'bot',
    timestamp: new Date().toISOString()
  };
};
```

## 🚀 Running the App

1. Ensure dependencies are installed: `npm install`
2. Start Metro bundler: `npm start`
3. Run on Android: `npm run android`
4. Run on iOS: `npm run ios`
