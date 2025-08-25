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

    // Functions

    function sendMessage() {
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

        // Placeholder for AI response
        generateAiResponse(message);
    }

    function generateAiResponse(userMessage) {
        // 1. Get memory bubbles
        const memoryBubbles = getMemoryBubbles(userMessage);

        // 2. Construct message history
        const messageHistory = getMessageHistory();

        // 3. Construct prompt for Primary API
        const prompt = constructPrimaryApiPrompt(memoryBubbles, messageHistory);

        // 4. Call Primary API
        callPrimaryApi(prompt);
    }

    function getMemoryBubbles(userMessage) {
        // Placeholder for Memory API call
        console.log('Getting memory bubbles for:', userMessage);
        return [];
    }

    function getMessageHistory() {
        // Placeholder for message history construction
        console.log('Getting message history');
        return chat;
    }

    function constructPrimaryApiPrompt(bubbles, history) {
        // Placeholder for prompt construction
        console.log('Constructing Primary API prompt with:', bubbles, history);
        const lore = loreEntryInput.value;
        const primaryPrompt = primaryPromptInput.value;
        // In a real implementation, this would be a more complex string
        return `${lore}\n\n${primaryPrompt}\n\nHistory:\n${JSON.stringify(history)}\n\nBubbles:\n${JSON.stringify(bubbles)}`;
    }

    function callPrimaryApi(prompt) {
        // Placeholder for Primary API call
        console.log('Calling Primary API with prompt:', prompt);
        lastPrimaryApiPayload = prompt; // Store for debugging

        const aiMessage = {
            messageId: {
                day: new Date().getUTCDay(),
                messageNumber: chat.length + 1,
            },
            name: aiNameInput.value,
            physicalAction: 'The AI responds.', // Example
            dialogue: 'This is a placeholder response.',
            userText: '',
            relatedImportantMessages: [],
        };
        chat.push(aiMessage);
        renderChat();
    }

    function renderChat() {
        chatHistory.innerHTML = '';
        chat.forEach(msg => {
            const messageElement = document.createElement('div');
            messageElement.classList.add('message');
            if (msg.name === userNameInput.value) {
                messageElement.classList.add('user-message');
            } else {
                messageElement.classList.add('ai-message');
            }

            messageElement.innerHTML = `
                <div class="message-header">
                    <strong>${msg.name}</strong>
                </div>
                <div class="message-body">
                    <p>${msg.dialogue}</p>
                </div>
                 <div class="message-actions">
                    <button class="edit-button">Edit</button>
                    <button class="delete-button">Delete</button>
                    <button class="reroll-button">Reroll</button>
                </div>
            `;
            chatHistory.appendChild(messageElement);
        });
        chatHistory.scrollTop = chatHistory.scrollHeight;
    }

    function testMemoryApi() {
        console.log('Testing Memory API...');
        // Placeholder for actual test
        alert('Memory API test functionality not implemented yet.');
    }

    function testPrimaryApi() {
        console.log('Testing Primary API...');
        // Placeholder for actual test
        alert('Primary API test functionality not implemented yet.');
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

    // Initial render
    renderChat();
});
