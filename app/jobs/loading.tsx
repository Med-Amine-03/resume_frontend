"use client";

import { useState, useEffect } from "react";

const messages = [
  "Preparing your job search...",
  "Connecting to LinkedIn...",
  "Scraping job listings...",
  "Analyzing data...",
  "Almost there...",
  "Finalizing results..."
];

export default function JobLoading({ loading }: { loading: boolean }) {
  const [currentMessage, setCurrentMessage] = useState(messages[0]);

  useEffect(() => {
    if (!loading) return;

    let index = 0;
    const interval = setInterval(() => {
      index = (index + 1) % messages.length;
      setCurrentMessage(messages[index]);
    }, 3000);

    return () => clearInterval(interval);
  }, [loading]);

  if (!loading) return null;

  return (
    <div className="flex flex-col items-center gap-2 pt-44">
      <p className="text-center font-medium text-xl text-muted-foreground mb-3">{currentMessage}</p>
      <div className="w-64 h-1 bg-gray-300 rounded-full overflow-hidden">
        <div className="h-full bg-purple-600 animate-progress"></div>
      </div>

      <style jsx>{`
        .animate-progress {
          width: 0%;
          animation: progress 5s linear infinite;
        }
        @keyframes progress {
          0% { width: 0%; }
          50% { width: 80%; }
          100% { width: 0%; }
        }
      `}</style>
    </div>
  );
}
