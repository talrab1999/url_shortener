import React from 'react';

interface MessageProps {
  type: 'success' | 'error';
  message: string;
}

const Message: React.FC<MessageProps> = ({ type, message }) => {
  return (
    <div className={`message ${type}-message`}>
      <span>{message}</span>
    </div>
  );
};

export default Message;