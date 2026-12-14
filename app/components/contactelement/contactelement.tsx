import React from "react";

interface ContactProps {
  name: string;
  profilePic: string;
  isOnline: boolean;
  lastMessage?: string;
  lastMessageTime?: string;
  onClick?: () => void;
}

const ContactElement: React.FC<ContactProps> = ({
  name,
  profilePic,
  isOnline,
  lastMessage,
  lastMessageTime,
  onClick,
}) => {
  return (
    <div
      className="bg-bg-white h-[60px] sm:h-[66px] w-full sm:w-[340px] md:w-[361px] rounded-pill pl-2 sm:pl-2.5 gap-2 sm:gap-2.5 flex justify-start items-center mb-2 sm:mb-2.5 relative overflow-hidden cursor-pointer hover:bg-gray-50 hover:shadow-sm transition-all duration-200 active:scale-[0.99]"
      onClick={onClick}
    >
      <img
        src={profilePic}
        alt="Profile"
        className="bg-gray-300 h-[46px] w-[46px] sm:h-[52px] sm:w-[52px] rounded-full object-cover flex-shrink-0"
      />
      <div className="flex-1 flex flex-col justify-center h-full py-1 sm:py-1.5 min-w-0">
        <div className="flex justify-between items-center pr-2 sm:pr-3">
          <h3 className="text-sm sm:text-base m-0 font-monument-regular truncate">{name}</h3>
          {lastMessageTime && <span className="text-[9px] sm:text-[10px] text-text-secondary flex-shrink-0 ml-2">{lastMessageTime}</span>}
        </div>
        <div className="flex justify-between items-center pr-2 sm:pr-3">
          <p className="text-[9px] sm:text-[10px] text-text-secondary m-0 overflow-hidden whitespace-nowrap text-ellipsis max-w-[180px] sm:max-w-[230px]">
            {lastMessage?.startsWith("[Image]") ? "[Image]" : lastMessage}
          </p>
        </div>
      </div>
      {isOnline && <div className="bg-green-400 h-2 w-2 sm:h-2.5 sm:w-2.5 rounded-full absolute right-2 sm:right-2.5 bottom-2 sm:bottom-2.5 ring-2 ring-white" />}
    </div>
  );
};

export default ContactElement;
