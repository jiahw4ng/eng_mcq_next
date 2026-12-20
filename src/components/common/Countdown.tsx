"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { MS_PER_SECOND } from "@/constants/time";

// counts down from when it is mounted, then calls onFinish once
export default function Countdown({ seconds, label, onFinish }: {
   seconds: number;
   label: string;
   onFinish: () => void;
}) {
   const [secondsLeft, setSecondsLeft] = useState(seconds);

   // not a dependency of the effect, so that a new callback neither delays the countdown nor is called again
   const handleFinish = useEffectEvent(onFinish);

   useEffect(() => {
      if (secondsLeft === 0) {
         handleFinish();
         return;
      }

      const timeout = setTimeout(() => setSecondsLeft(secondsLeft - 1), MS_PER_SECOND);
      return () => clearTimeout(timeout);
   }, [secondsLeft]);

   return <span role="timer">{label} in <strong>{secondsLeft}</strong></span>;
}
