import { useEffect, useRef, useState } from "react";
import Picker from "@emoji-mart/react";
import data from "@emoji-mart/data";

const ChatBotStart = ({
  handleClose,
  chats,
  setChats,
  activeChat,
  setActiveChat,
  handleNewChat,
}) => {
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState(chats[0]?.messages || []);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showChatList, setShowChatList] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    const activeChatObj = chats.find((chat) => chat.id === activeChat);
    setMessages(activeChatObj ? activeChatObj.messages : []);
  }, [activeChat, chats]);

  useEffect(() => {
    if (activeChat) {
      const storedChats = JSON?.parse(localStorage.getItem("chats"));
      setChats(storedChats || []);
    }
  }, []);

  const handleEmojiSelect = (emoji) => {
    setInputValue((prev) => prev + emoji.native);
    setShowEmojiPicker(false);
  };

  const handleInputChange = (e) => {
    setInputValue(e.target.value);
  };

  const handleSetMessages = async () => {
    if (inputValue.trim() === "") return;

    const userMessage = {
      type: "prompt",
      text: inputValue,
      timestamp: new Date().toLocaleTimeString(),
    };

    let updatedMessages = [...messages, userMessage];

    const updatedChats = chats.map((chat) =>
      chat.id === activeChat ? { ...chat, messages: updatedMessages } : chat
    );

    setMessages(updatedMessages);
    setChats(updatedChats);
    localStorage.setItem("chats", JSON.stringify(updatedChats));
    setInputValue("");

    setIsTyping(true);
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=YOUR_API_KEY",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: inputValue }] }],
        }),
      }
    );

    const data = await response.json();
    const chatResponse =
      data.candidates?.[0]?.content?.parts?.[0]?.text || "No response";

    const botMessage = {
      type: "response",
      text: chatResponse,
      timestamp: new Date().toLocaleTimeString(),
    };

    const updatedMessagesWithResponse = [...updatedMessages, botMessage];
    const updatedChatsWithResponse = chats.map((chat) =>
      chat.id === activeChat
        ? { ...chat, messages: updatedMessagesWithResponse }
        : chat
    );

    setMessages(updatedMessagesWithResponse);
    setChats(updatedChatsWithResponse);
    localStorage.setItem("chats", JSON.stringify(updatedChatsWithResponse));
    setIsTyping(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSetMessages();
    }
  };

  const handleSelectChat = (chatId) => {
    setActiveChat(chatId);
  };

  const handleDeleteChat = (chatId) => {
    const filteredChats = chats.filter((chat) => chat.id !== chatId);
    setChats(filteredChats);
    localStorage.setItem("chats", JSON.stringify(filteredChats));
    localStorage.removeItem(chatId);
    if (chatId === activeChat) {
      const newActiveChat =
        filteredChats.length > 0 ? filteredChats[0].id : null;
      setActiveChat(newActiveChat);
    }
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <>
      <div className="chat-app">
        <div className={`chat-list ${showChatList ? "show" : ""}`}>
          <div className="chat-list-header">
            <h2>Chat List</h2>
            <button
              className="button-common"
              onClick={() => {
                handleNewChat();
                setInputValue("");
              }}
              type="button"
            >
              <i className="bx bx-edit-alt new-chat"></i>
            </button>
            <button
              className="button-common"
              onClick={() => {
                setShowChatList(false);
              }}
              type="button"
            >
              <i className="bx bx-x-circle"></i>
            </button>
          </div>
          <ul>
            {chats.map((chat) => (
              <li
                className={`chat-list-item ${
                  chat.id === activeChat ? "active" : ""
                }`}
                key={chat.id}
                onClick={() => handleSelectChat(chat.id)}
              >
                <h4>
                  Chat{" "}
                  {chat.messages[0]?.text.length > 5
                    ? "" + chat.messages[0]?.text.slice(0, 15) + "..."
                    : chat.messages[0]?.text}
                </h4>
                <button
                  className="button-common"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteChat(chat.id);
                  }}
                >
                  <i className="bx bx-x-circle"></i>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="chat-window">
          <div className="chat-title">
            <h3>Chat with AI</h3>
            <button
              className="button-common menu-icon"
              onClick={() => setShowChatList(true)}
            >
              <i className="bx bx-menu "></i>
            </button>
            <button className="button-common" onClick={handleClose}>
              <i className="bx bx-arrow-back arrow"></i>
            </button>
          </div>
          <div className="chat">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={msg.type === "prompt" ? "prompt" : "response"}
              >
                {msg.text}
                <span>{msg.timestamp}</span>
              </div>
            ))}
            {isTyping && <div className="typing">Typing...</div>}
            <div ref={chatEndRef}></div>
          </div>

          <form className="msg-form" onSubmit={(e) => e.preventDefault()}>
            <button
              className="button-common"
              type="button"
              onClick={() => setShowEmojiPicker((prev) => !prev)}
            >
              <i className="fa-solid fa-face-smile emoji"></i>
            </button>
            {showEmojiPicker && (
              <div className="emoji-picker">
                <Picker data={data} onEmojiSelect={handleEmojiSelect} />
              </div>
            )}
            <input
              type="text"
              placeholder="Type a message..."
              className="msg-input"
              onChange={(e) => handleInputChange(e)}
              value={inputValue}
              onKeyDown={handleKeyDown}
              onFocus={() => setShowEmojiPicker(false)}
            />
            <button
              type="submit"
              className="button-common"
              onClick={handleSetMessages}
            >
              <i className="fa-solid fa-paper-plane"></i>
            </button>
          </form>
        </div>
      </div>
    </>
  );
};
export default ChatBotStart;
