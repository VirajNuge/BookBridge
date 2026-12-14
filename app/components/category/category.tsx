import React from "react";
import Link from "next/link";

interface CategoryProps {
  image: string;
  heading: string;
  link: string;
}

const Category: React.FC<CategoryProps> = ({ image, heading, link }) => {
  return (
    <Link href={link} className="no-underline block w-fit mx-auto">
      <div className="h-[160px] w-[160px] sm:h-[180px] sm:w-[180px] md:h-[200px] md:w-[200px] lg:h-[220px] lg:w-[210px] border-[3px] border-purple rounded-card sm:rounded-[30px] lg:rounded-[35px] flex flex-col justify-center items-center gap-3 sm:gap-4 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:border-gold bg-bg-white p-3 sm:p-4 group">
        <img src={image} alt={heading} className="h-[50px] sm:h-[60px] md:h-[65px] lg:h-[70px] object-contain transition-transform duration-300 group-hover:-translate-y-1" />
        <h1 className="font-monument-ext text-purple text-[13px] sm:text-[14px] md:text-[15px] lg:text-[16px] text-center m-0 leading-tight">
          {heading}
        </h1>
        <button className="font-monument-regular font-bold text-white bg-purple py-1.5 sm:py-2 px-4 sm:px-5 md:px-6 rounded-pill text-xs sm:text-sm transition-all duration-300 cursor-pointer hover:bg-gold hover:scale-95 group-hover:shadow-md">
          Browse
        </button>
      </div>
    </Link>
  );
};

export default Category;
