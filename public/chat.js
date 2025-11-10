// Get references to HTML elements
const form = document.getElementById('chat-form');
const input = document.getElementById('chat-input');
const messages = document.getElementById('chat-messages');

// Send message to server when form is submitted
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const message = input.value.trim();
  if (message) {
    fetch(`/chat?message=${encodeURIComponent(message)}`);
    input.value = '';
  }
});

// Connect to SSE (Server-Sent Events) stream
const evtSource = new EventSource('/sse');

evtSource.onmessage = (event) => {
  const message = event.data;
  const div = document.createElement('div');
  div.textContent = message;
  div.classList.add('chat-message');
  messages.appendChild(div);
  messages.scrollTop = messages.scrollHeight;
};
