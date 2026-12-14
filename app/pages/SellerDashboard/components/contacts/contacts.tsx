import React from "react";

interface ContactProps {
  image: string;
  name: string;
  linkTo: string;
}

const ContactCard: React.FC<ContactProps> = ({ image, name, linkTo }) => {
  return (
    <a href={linkTo} className="no-underline text-inherit block">
      <div className="bg-[#e5e5e5] h-[60px] w-full max-w-[275px] rounded-full flex items-center text-black font-monument-black mb-[15px] pr-[20px] gap-[20px]">
        <img
          src={image}
          alt={name}
          className="bg-white h-[40px] w-[40px] rounded-full ml-[20px] object-cover shrink-0"
          onError={(e) => {
            e.currentTarget.src = "/default-profile.png";
          }}
        />
        <div className="text-[16px] whitespace-nowrap overflow-hidden text-ellipsis">{name}</div>
      </div>
    </a>
  );
};

export default ContactCard;
