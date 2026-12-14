import React from "react";

const loadingscreen = () => {
  return (
    <>
      <div className="fixed inset-0 w-full h-full bg-black/70 backdrop-blur-sm flex flex-col items-center justify-center z-[9999] text-white">
        <div className="border-[5px] sm:border-[6px] border-white/30 border-t-white rounded-full w-10 h-10 sm:w-[50px] sm:h-[50px] animate-spin mb-3 sm:mb-4"></div>
        <p className="text-base sm:text-lg md:text-xl font-monument-regular tracking-wider animate-pulse">Loading...</p>
      </div>
    </>
  );
};

export default loadingscreen;
