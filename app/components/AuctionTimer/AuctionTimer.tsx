"use client";
import React, { useState, useEffect } from "react";

interface Props {
  endTime: Date | string;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

const AuctionTimer: React.FC<Props> = ({ endTime }) => {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);

  useEffect(() => {
    const calculate = () => {
      const diff = new Date(endTime).getTime() - Date.now();
      if (diff <= 0) {
        setTimeLeft(null);
        return;
      }
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    };
    calculate();
    const interval = setInterval(calculate, 1000);
    return () => clearInterval(interval);
  }, [endTime]);

  if (!timeLeft) {
    return (
      <span className="bg-red-100 text-red-600 rounded-pill px-4 py-2 font-monument-black text-sm">
        Auction Ended
      </span>
    );
  }

  return (
    <div className="border border-gold/30 rounded-card p-4">
      <p className="font-monument text-text-secondary text-xs mb-2 uppercase tracking-wide">Ends in</p>
      <div className="flex gap-2">
        {([["days", timeLeft.days], ["hrs", timeLeft.hours], ["min", timeLeft.minutes], ["sec", timeLeft.seconds]] as [string, number][]).map(
          ([label, value]) => (
            <div key={label} className="bg-bg-white rounded-card p-3 text-center min-w-[56px]">
              <p className="font-monument-ultra text-purple text-2xl leading-none">{String(value).padStart(2, "0")}</p>
              <p className="font-monument text-text-secondary text-xs mt-1">{label}</p>
            </div>
          )
        )}
      </div>
    </div>
  );
};

export default AuctionTimer;
