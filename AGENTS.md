## About This Project: BubblesWriter

This document provides instructions for AI agents working on the BubblesWriter codebase.

### Project Overview

BubblesWriter is a client-side web application for interactive fiction and roleplaying. It runs entirely in the browser and uses `localStorage` for persistence. The core concept is a dual-API system that separates long-term memory retrieval from response generation.

### File Structure

*   `index.html`: Contains the complete DOM structure of the application. All UI elements are defined here.
*   `style.css`: Contains all styles for the application. The styling is meant to be simple and functional.
*   `script.js`: This is the heart of the application. It contains all the logic for:
    *   Managing application state (chat history, settings).
    *   Handling user interactions (sending messages, changing settings).
    *   Interacting with the Gemini APIs (both Memory and Primary).
    *   Rendering the chat history and other UI updates.

### Development Guidelines

1.  **Client-Side Logic Only:** All code should be written in vanilla JavaScript, HTML, and CSS. There is no server-side component. Do not introduce any server-side dependencies or build steps unless absolutely necessary and approved.
2.  **API Integration:**
    *   The application uses two Google Gemini APIs. The user must provide their own API keys.
    *   **Memory API:** The goal of this API is to take the current user message and the entire chat history, and return a list of message IDs that are most relevant for context. The prompt for this is configurable by the user.
    *   **Primary API:** The goal of this API is to take the "memory bubbles" (the full messages corresponding to the IDs from the Memory API), a portion of the recent chat history, a "lore book" entry, and a main prompt, and generate the AI character's response. The response should be in a specific JSON format.
3.  **Data Structures:**
    *   The primary data structure is the `chat` array, which holds a series of `message` objects.
    *   Pay close attention to the structure of the `message` object as defined in `script.js`. It includes fields for `messageId`, `name`, `dialogue`, etc.
4.  **No Build Step:** The project is intended to be run directly by opening `index.html`. Do not add any build tools like Webpack, Vite, or Babel. Keep the code simple and directly executable in modern browsers.
5.  **Testing:**
    *   Since there is no formal testing framework, all changes must be manually verified by you.
    *   Before submitting, ensure that all core functionalities work as expected: sending messages, receiving placeholder responses, exporting/importing chats, and updating settings.
    *   The "Test" buttons for the APIs should be used to send simple, predefined requests to the user's configured API endpoints to verify their keys and the connection.

When working on this project, please keep the code clean, well-commented, and easy to understand. Follow the existing patterns and conventions in the code.
