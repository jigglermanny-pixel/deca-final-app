import { useState, useEffect } from "react";
import { generateCode, getSecondsUntilNextCode } from "@/lib/codeUtils";

export default function AttendanceCodeDisplay({ sessionId }) {
  const [code, setCode] = useState(() => generateCode(sessionId));
  const [countdown, setCountdown] = useState(() => getSecondsUntilNextCode());

  useEffect(() => {
    const interval = setInterval(() => {
      const remaining = getSecondsUntilNextCode();
      setCountdown(remaining);
      setCode(generateCode(sessionId));
    }, 1000);
    return () => clearInterval(interval);
  }, [sessionId]);

  const progress = ((60 - countdown) / 60) * 100;

  return (
    <div className="text-center">
      <p className="text-sm font-medium text-muted-foreground mb-3">Current Code</p>
      <div className="inline-flex items-center gap-1 bg-foreground text-background px-8 py-5 rounded-2xl">
        {code.split("").map((char, i) => (
          <span key={i} className="text-4xl sm:text-5xl font-mono font-bold tracking-wider">
            {char}
          </span>
        ))}
      </div>
      <div className="mt-4 max-w-xs mx-auto">
        <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
          <span>New code in</span>
          <span className="font-mono font-semibold">{countdown}s</span>
        </div>
        <div className="h-1.5 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-all duration-1000"
            style={{ width: `${100 - progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}