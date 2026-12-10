const response = await fetch("https://api.deepseek.com/chat/completions", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Authorization": "sk-99240146b5ab4ba6b3caad6a382bee5d" // Replace with your actual sk-... key
  },
  body: JSON.stringify({
    model: "deepseek-chat",
    messages: [
      { role: "system", content: "You are a helpful assistant." },
      { role: "user", content: "Say 'Connection successful!' if you receive this." }
    ]
  })
});

const data = await response.json();
console.log("Status:", response.status);
console.log("Response:", data);