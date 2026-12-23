"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { christmasWindow } from "@/lib/christmas";
import styles from "./christmas.module.css";

export function Christmas() {
  const [active, setActive] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  useEffect(() => {
    let timer: number | undefined;
    function refresh() {
      window.clearTimeout(timer);
      const now = Date.now();
      const {active, next} = christmasWindow(now);
      setActive(active);
      if (next) timer = window.setTimeout(refresh, Math.min(next-now, 86400000));
    }
    refresh();
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  if (!active || dismissed) return null;
  return <div className={styles.scene + " no-print"}>
    <div aria-hidden="true">
      {Array.from({length:54}, (_,i) => <i key={i} style={{
        left: (i*37.87)%100+"%", fontSize: 6+i%5*3,
        animationDelay: -(i*2.71%14)+"s", animationDuration: 9+i%8+"s"
      }}>{i%4===0?"❄":"•"}</i>)}
    </div>
    <div className={styles.greeting}>
      <span aria-hidden="true">🎄</span> Happy Christmas!
      <button type="button" aria-label="Hide greeting and snow" title="Hide greeting and snow" onClick={()=>setDismissed(true)}><X size={15}/></button>
    </div>
  </div>;
}
