# BubblesWriter

BubblesWriter is a browser-based application for interactive storytelling and roleplaying with an AI. It is designed to be hosted on GitHub Pages and stores all chat history locally in the user's browser.

## Features

*   **Local-first:** All data is stored in your browser. No need for a server or account.
*   **Import/Export:** You can save and load your chats as JSON files.
*   **Dual API System:** Uses two separate Gemini APIs for managing long-term memory ("bubbles") and generating immediate responses.
*   **Customizable Prompts:** Users can configure the prompts sent to both the Memory and Primary APIs.
*   **Configurable Context:** Adjust the API context lengths and the balance between recent message history and long-term memory bubbles.
*   **Lore Book:** A dedicated field for adding important world-building or character information that is always included in the prompt.
*   **Debugging:** A utility to view the exact payload of the last message sent to the Primary API.

## How to Use

1.  **Open `index.html`:** Open the `index.html` file in a modern web browser.
2.  **Configure Settings:**
    *   Enter your Gemini API keys for both the Memory and Primary APIs.
    *   Set your desired character names.
    *   Adjust the context lengths and other settings as needed.
    *   Fill in the `Lore Entry`, `Primary API Prompt`, and `Memory API Prompt` text areas with your desired instructions for the AI.
3.  **Start Chatting:** Type a message in the input box and press Enter or click "Send".
4.  **Manage Chats:**
    *   Use the "Export Chat" button to save your current conversation as a `.json` file.
    *   Use the "Import Chat" button to load a previously saved conversation.

## Project Structure

*   `index.html`: The main HTML file containing the application's UI structure.
*   `style.css`: The stylesheet for the application.
*   `script.js`: The core JavaScript file containing all the application logic.

This project is currently in the initial development phase. API integration and advanced features are not yet implemented.
