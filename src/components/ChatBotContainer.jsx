const ChatbotContainer = ({ handleClick }) => {
  return (
    <div className="chatbot-container">
      <button className="chatbot-button" onClick={handleClick}>
        Chat AI
      </button>
    </div>
  );
};
export default ChatbotContainer;
