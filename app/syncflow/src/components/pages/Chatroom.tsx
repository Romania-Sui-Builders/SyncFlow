import React, { useState, useRef, useEffect } from "react";

interface Message {
  id: string;
  sender: string;
  senderAddress: string;
  content: string;
  timestamp: Date;
  type: "sent" | "received";
}

interface ChatroomProps {
  selectedBoardId: string | null;
  currentUserAddress?: string;
}

export const Chatroom: React.FC<ChatroomProps> = ({ selectedBoardId, currentUserAddress }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      sender: "Alice",
      senderAddress: "0x123",
      content: "Hey! Let's start working on this project.",
      timestamp: new Date(Date.now() - 5 * 60000),
      type: "received",
    },
    {
      id: "2",
      sender: "You",
      senderAddress: currentUserAddress || "0x456",
      content: "Sure! I've already started on the contracts.",
      timestamp: new Date(Date.now() - 3 * 60000),
      type: "sent",
    },
    {
      id: "3",
      sender: "Bob",
      senderAddress: "0x789",
      content: "Great! I'll work on the UI components.",
      timestamp: new Date(Date.now() - 60000),
      type: "received",
    },
  ]);

  const [messageInput, setMessageInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim()) return;

    const newMessage: Message = {
      id: (messages.length + 1).toString(),
      sender: "You",
      senderAddress: currentUserAddress || "0x456",
      content: messageInput,
      timestamp: new Date(),
      type: "sent",
    };

    setMessages([...messages, newMessage]);
    setMessageInput("");
  };

  if (!selectedBoardId) {
    return (
      <div className="empty-state" style={{ minHeight: "calc(100vh - 300px)" }}>
        <i className="fas fa-comment-dots"></i>
        <p>Select a project to start chatting</p>
      </div>
    );
  }

  return (
    <div className="chat-container">
      <div className="chat-header">
        <h2 className="chat-title">Project Chat-room</h2>
        <div style={{ display: "flex", gap: "12px" }}>
          <button
            style={{
              padding: "8px 16px",
              background: "var(--bg-color)",
              border: "1px solid var(--border-color)",
              borderRadius: "4px",
              cursor: "pointer",
              color: "var(--text-color)",
            }}
          >
            <i className="fas fa-users"></i> Members
          </button>
          <button
            style={{
              padding: "8px 16px",
              background: "var(--bg-color)",
              border: "1px solid var(--border-color)",
              borderRadius: "4px",
              cursor: "pointer",
              color: "var(--text-color)",
            }}
          >
            <i className="fas fa-search"></i>
          </button>
        </div>
      </div>

      <div className="chat-messages">
        {messages.map((message) => (
          <div key={message.id} className={`message ${message.type}`}>
            <div className="message-sender">{message.sender}</div>
            <div>{message.content}</div>
            <div className="message-time">
              {message.timestamp.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className="chat-input-area">
        <form
          onSubmit={handleSendMessage}
          style={{ display: "flex", gap: "12px", width: "100%" }}
        >
          <input
            type="text"
            className="message-input"
            placeholder="Type a message..."
            value={messageInput}
            onChange={(e) => setMessageInput(e.target.value)}
          />
          <button type="submit" className="send-btn">
            <i className="fas fa-paper-plane"></i> Send
          </button>
        </form>
      </div>
    </div>
  );
};
