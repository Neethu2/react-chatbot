import { useEffect, useState } from "react";
import "./assets/css/style.css";
import ChatbotContainer from "./components/ChatBotContainer";
import ChatBotStart from "./components/ChatBotStart";

function App() {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chats, setChats] = useState([]);
  const [activeChat, setActiveChat] = useState(null);

  useEffect(() => {
    const storedChats = JSON.parse(localStorage.getItem("chats") || "[]");
    setChats(storedChats);
    if (storedChats.length > 0) {
      setActiveChat(storedChats[0].id);
    }
  }, []);

  const handleCloseChat = () => {
    setIsChatOpen(false);
  };

  const handleStartChat = () => {
    setIsChatOpen(true);
    if (chats.length === 0) {
      createNewChat();
    }
  };
  const createNewChat = (initialMessage = "") => {
    const newChat = {
      id: Math.random().toString(),
      messages: initialMessage
        ? [
            {
              type: "prompt",
              text: initialMessage,
              timestamp: new Date().toLocaleTimeString(),
            },
          ]
        : [],
    };
    console.log(chats);

    setChats([newChat, ...chats]);
    localStorage.setItem("chats", JSON.stringify([newChat, ...chats]));
    localStorage.setItem("newchat", JSON.stringify(newChat.messages));
    setActiveChat(newChat.id);
  };

  return (
    <>
      <div className="container">
        {isChatOpen ? (
          <ChatBotStart
            handleClose={handleCloseChat}
            chats={chats}
            setChats={setChats}
            activeChat={activeChat}
            setActiveChat={setActiveChat}
            handleNewChat={createNewChat}
          />
        ) : (
          <ChatbotContainer handleClick={handleStartChat} />
        )}
      </div>
    </>
  );
}

export default App;
