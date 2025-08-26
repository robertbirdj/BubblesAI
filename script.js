import { GoogleGenerativeAI } from "https://cdn.jsdelivr.net/npm/@google/generative-ai@latest/dist/index.js";

document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const sendButton = document.getElementById('send-button');
    const messageInput = document.getElementById('message-input');
    const chatHistory = document.getElementById('chat-history');
    const userNameInput = document.getElementById('user-name');
    const aiNameInput = document.getElementById('ai-name');
    const memoryApiKeyInput = document.getElementById('memory-api-key');
    const testMemoryApiButton = document.getElementById('test-memory-api');
    const memoryContextLengthInput = document.getElementById('memory-context-length');
    const memoryMessageCountInput = document.getElementById('memory-message-count');
    const primaryApiKeyInput = document.getElementById('primary-api-key');
    const testPrimaryApiButton = document.getElementById('test-primary-api');
    const primaryContextLengthInput = document.getElementById('primary-context-length');
    const contextSlider = document.getElementById('context-slider');
    const loreEntryInput = document.getElementById('lore-entry');
    const primaryPromptInput = document.getElementById('primary-prompt');
    const memoryPromptInput = document.getElementById('memory-prompt');
    const exportChatButton = document.getElementById('export-chat');
    const importChatButton = document.getElementById('import-chat');
    const importFileInput = document.getElementById('import-file');
    const viewLastPayloadButton = document.getElementById('view-last-payload');

    // Application State
    let chat = [];
    let lastPrimaryApiPayload = null;

    // Event Listeners
    sendButton.addEventListener('click', sendMessage);
    messageInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });
    testMemoryApiButton.addEventListener('click', testMemoryApi);
    testPrimaryApiButton.addEventListener('click', testPrimaryApi);
    exportChatButton.addEventListener('click', exportChat);
    importChatButton.addEventListener('click', () => importFileInput.click());
    importFileInput.addEventListener('change', importChat);
    viewLastPayloadButton.addEventListener('click', viewLastPayload);
    chatHistory.addEventListener('click', handleChatActions);

    // Functions

    async function sendMessage() {
        const userText = messageInput.value.trim();
        if (!userText) return;

        const messageId = {
            day: new Date().getUTCDay(),
            messageNumber: chat.length + 1,
        };

        const message = {
            messageId,
            name: userNameInput.value,
            physicalAction: '', // This will be editable later
            dialogue: userText,
            userText: userText,
            relatedImportantMessages: [],
        };

        chat.push(message);
        renderChat();
        messageInput.value = '';

        // Generate AI response
        await generateAiResponse(message);
    }

    async function generateAiResponse(userMessage) {
        // 1. Get memory bubbles
        const memoryBubbles = await getMemoryBubbles(userMessage, chat);

        // 2. Construct message history
        const messageHistory = getMessageHistory();

        // 3. Construct prompt for Primary API
        const prompt = constructPrimaryApiPrompt(memoryBubbles, messageHistory);

        // 4. Call Primary API
        await callPrimaryApi(prompt);
    }

    async function getMemoryBubbles(userMessage, fullHistory) {
        const memoryApiKey = memoryApiKeyInput.value;
        const memoryPromptText = memoryPromptInput.value;

        if (!memoryApiKey || !memoryPromptText) {
            return []; // Not an error, user just hasn't configured it.
        }

        const jsonInstruction = `\n\nRespond with a single JSON object in the format: {"relevant_message_ids": [{"day": 123, "messageNumber": 456}]}. Do not include any other text or formatting.`;
        const memoryApiPrompt = `${memoryPromptText}\n\nFull Chat History:\n${JSON.stringify(fullHistory)}\n\nNew User Message:\n${JSON.stringify(userMessage)}\n\nBased on the new user message, which messages from the history are most relevant? Return their messageId objects.${jsonInstruction}`;

        try {
            const modelName = document.getElementById('primary-model').value;
            const genAI = new GoogleGenerativeAI(memoryApiKey);
            const model = genAI.getGenerativeModel({ model: modelName });

            const result = await model.generateContent(memoryApiPrompt);
            const response = await result.response;
            let text = response.text();
            text = text.replace(/^```json\n/, '').replace(/\n```$/, '').trim();

            const responseObject = JSON.parse(text);
            const messageIds = responseObject.relevant_message_ids;

            if (!Array.isArray(messageIds)) {
                console.error("Memory API did not return a valid array of message IDs.");
                return [];
            }

            // Find the full message objects from the history
            const bubbles = fullHistory.filter(msg =>
                messageIds.some(id =>
                    id.day === msg.messageId.day && id.messageNumber === msg.messageId.messageNumber
                )
            );

            console.log(`Retrieved ${bubbles.length} memory bubbles.`);
            return bubbles;

        } catch (error) {
            console.error("Failed to get memory bubbles:", error);
            // Optionally, display this error to the user in the chat
            return [];
        }
    }

    function getMessageHistory() {
        // Placeholder for message history construction
        console.log('Getting message history');
        return chat;
    }

    function constructPrimaryApiPrompt(bubbles, history) {
        const lore = loreEntryInput.value;
        const primaryPrompt = primaryPromptInput.value;
        const jsonInstruction = `\n\nRespond with a single JSON object in the format: {"physicalAction": "action text", "dialogue": "dialogue text"}. Do not include any other text or formatting like \`\`\`json.`;

        // Context management logic
        const bubbleProportion = parseFloat(contextSlider.value);
        const historyProportion = 1 - bubbleProportion;
        const MAX_HISTORY_MESSAGES = 20; // A reasonable max number of messages to consider for the prompt context
        const historyMessageCount = Math.round(MAX_HISTORY_MESSAGES * historyProportion);

        let recentHistory = history;
        if (history.length > historyMessageCount) {
            recentHistory = history.slice(history.length - historyMessageCount);
        }

        return `${lore}\n\n${primaryPrompt}\n\nRecent History (${historyMessageCount} messages):\n${JSON.stringify(recentHistory)}\n\nMemory Bubbles:\n${JSON.stringify(bubbles)}${jsonInstruction}`;
    }

    async function callPrimaryApi(prompt) {
        lastPrimaryApiPayload = prompt; // Store for debugging

        try {
            const apiKey = primaryApiKeyInput.value;
            const modelName = document.getElementById('primary-model').value;

            if (!apiKey) {
                throw new Error("Primary API key is missing.");
            }

            const genAI = new GoogleGenerativeAI(apiKey);
            const model = genAI.getGenerativeModel({ model: modelName });

            const result = await model.generateContent(prompt);
            const response = await result.response;
            let text = response.text();

            // Clean the response to ensure it's valid JSON
            text = text.replace(/^```json\n/, '').replace(/\n```$/, '').trim();

            const responseObject = JSON.parse(text);

            const aiMessage = {
                messageId: {
                    day: new Date().getUTCDay(),
                    messageNumber: chat.length + 1,
                },
                name: aiNameInput.value,
                physicalAction: responseObject.physicalAction || '',
                dialogue: responseObject.dialogue || '(No dialogue)',
                userText: '',
                relatedImportantMessages: [],
            };
            chat.push(aiMessage);
        } catch (error) {
            console.error('Primary API call failed:', error);
            const errorMessage = {
                 messageId: { day: new Date().getUTCDay(), messageNumber: chat.length + 1 },
                 name: 'System Error',
                 physicalAction: 'An error occurred while trying to generate a response.',
                 dialogue: error.message,
                 userText: '',
                 relatedImportantMessages: []
            };
            chat.push(errorMessage);
        } finally {
            renderChat();
        }
    }

    function renderChat() {
        chatHistory.innerHTML = '';
        chat.forEach(msg => {
            const messageElement = document.createElement('div');
            messageElement.classList.add('message');
            // Add a special class for system messages
            if (msg.name === 'System Error') {
                messageElement.classList.add('system-error-message');
            } else if (msg.name === userNameInput.value) {
                messageElement.classList.add('user-message');
            } else {
                messageElement.classList.add('ai-message');
            }

            // Storing the ID on the element itself for easier access
            messageElement.dataset.day = msg.messageId.day;
            messageElement.dataset.messageNumber = msg.messageId.messageNumber;

            messageElement.innerHTML = `
                <div class="message-header">
                    <strong>${msg.name}</strong>
                </div>
                <div class="message-body">
                    <p><strong>Action:</strong> ${msg.physicalAction || 'N/A'}</p>
                    <p><strong>Dialogue:</strong> ${msg.dialogue}</p>
                </div>
                 <div class="message-actions">
                    <button class="edit-button">Edit</button>
                    <button class="delete-button">Delete</button>
                    ${msg.name !== userNameInput.value && msg.name !== 'System Error' ? '<button class="reroll-button">Reroll</button>' : ''}
                </div>
            `;
            chatHistory.appendChild(messageElement);
        });
        chatHistory.scrollTop = chatHistory.scrollHeight;
    }

    function handleChatActions(event) {
        const target = event.target;
        if (target.classList.contains('delete-button')) {
            const messageElement = target.closest('.message');
            const day = parseInt(messageElement.dataset.day, 10);
            const messageNumber = parseInt(messageElement.dataset.messageNumber, 10);
            deleteMessage({ day, messageNumber });
        } else if (target.classList.contains('reroll-button')) {
            const messageElement = target.closest('.message');
            const day = parseInt(messageElement.dataset.day, 10);
            const messageNumber = parseInt(messageElement.dataset.messageNumber, 10);
            rerollMessage({ day, messageNumber });
        }
        // Add logic for edit here later
    }

    function deleteMessage(messageId) {
        const messageIndex = chat.findIndex(msg =>
            msg.messageId.day === messageId.day &&
            msg.messageId.messageNumber === messageId.messageNumber
        );

        if (messageIndex > -1) {
            chat.splice(messageIndex, 1);
            renderChat();
        }
    }

    async function rerollMessage(messageId) {
        const messageIndex = chat.findIndex(msg =>
            msg.messageId.day === messageId.day &&
            msg.messageId.messageNumber === messageId.messageNumber
        );

        if (messageIndex > 0) { // Must be at least the second message
            const aiMessage = chat[messageIndex];
            const userMessage = chat[messageIndex - 1];

            // Ensure we are rerolling an AI message that follows a user message
            if (aiMessage.name !== userNameInput.value && userMessage.name === userNameInput.value) {
                // Remove the AI message
                chat.splice(messageIndex, 1);
                // Re-render the chat without the deleted message
                renderChat();
                // Generate a new response based on the previous user message
                await generateAiResponse(userMessage);
            }
        }
    }

    async function testMemoryApi() {
        const apiKey = memoryApiKeyInput.value;
        if (!apiKey) {
            alert('Please enter a Memory API key.');
            return;
        }
        try {
            const genAI = new GoogleGenerativeAI(apiKey);
            // NOTE: The model for the memory API is not selectable in the UI.
            // For testing purposes, we'll use the primary model selection.
            const modelName = document.getElementById('primary-model').value;
            const model = genAI.getGenerativeModel({ model: modelName });
            const result = await model.generateContent("Hello!");
            const response = await result.response;
            const text = response.text();
            alert('Memory API Test Successful:\n\n' + text);
        } catch (error) {
            console.error('Memory API test error:', error);
            alert('Memory API Test Failed:\n\n' + error.message);
        }
    }

    function testPrimaryApi() {
        const apiKey = primaryApiKeyInput.value;
        const modelName = document.getElementById('primary-model').value;
        if (!apiKey) {
            alert('Please enter a Primary API key.');
            return;
        }
        try {
            const genAI = new GoogleGenerativeAI(apiKey);
            const model = genAI.getGenerativeModel({ model: modelName });
            const result = await model.generateContent("Hello!");
            const response = await result.response;
            const text = response.text();
            alert('Primary API Test Successful:\n\n' + text);
        } catch (error) {
            console.error('Primary API test error:', error);
            alert('Primary API Test Failed:\n\n' + error.message);
        }
    }

    function exportChat() {
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(chat, null, 2));
        const downloadAnchorNode = document.createElement('a');
        downloadAnchorNode.setAttribute("href", dataStr);
        downloadAnchorNode.setAttribute("download", "chat_history.json");
        document.body.appendChild(downloadAnchorNode);
        downloadAnchorNode.click();
        downloadAnchorNode.remove();
    }

    function importChat(event) {
        const file = event.target.files[0];
        if (!file) {
            return;
        }
        const reader = new FileReader();
        reader.onload = function(e) {
            try {
                const importedChat = JSON.parse(e.target.result);
                if (Array.isArray(importedChat)) {
                    chat = importedChat;
                    renderChat();
                } else {
                    alert('Invalid chat file format.');
                }
            } catch (error) {
                alert('Error parsing chat file.');
                console.error(error);
            }
        };
        reader.readAsText(file);
    }

    function viewLastPayload() {
        if (lastPrimaryApiPayload) {
            alert(lastPrimaryApiPayload);
        } else {
            alert('No payload has been sent to the Primary API yet.');
        }
    }

    function setupCollapsibleMenus() {
        const collapsibles = document.querySelectorAll('.collapsible-header');
        collapsibles.forEach(header => {
            header.addEventListener('click', () => {
                const content = header.nextElementSibling;
                if (content) {
                    if (content.style.display === "block") {
                        content.style.display = "none";
                    } else {
                        content.style.display = "block";
                    }
                }
            });
        });
    }

    // Initial setup
    setupCollapsibleMenus();
    renderChat();
});
