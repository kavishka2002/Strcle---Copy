"use client";

import { useEffect, useState } from "react";
import styles from "./new-year-banner.module.css";

const confettiColors = ["#ffd987", "#78e3d0", "#f7a6cb", "#a6c5ff", "#fff3cf"];
const confetti = Array.from({ length: 28 }, (_, index) => ({
  left: `${(index * 37 + 8) % 100}%`,
  top: `${(index * 23 + 12) % 100}%`,
  delay: `-${(index * 0.31 % 5).toFixed(2)}s`,
  duration: `${(4.4 + index % 5 * 0.55).toFixed(2)}s`,
  color: confettiColors[index % confettiColors.length],
  size: 4 + index % 4 * 1.5,
  round: index % 3 === 0
}));

function Firework({ className }: { className: string }) {
  return <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
    <circle cx="50" cy="50" r="5" fill="#fff4ce"/>
    {Array.from({ length: 12 }, (_, index) => <line key={index} x1="50" y1="50" x2="50" y2="9"
      transform={`rotate(${index * 30} 50 50)`} stroke={index % 2 ? "#79e4d2" : "#ffcf78"} strokeWidth="2.2" strokeLinecap="round"/>)}
    <circle cx="50" cy="50" r="25" fill="none" stroke="#f4a9d0" strokeWidth="1.5" strokeDasharray="2 7"/>
  </svg>;
}

export function NewYearBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const start = new Date(2026, 11, 30).getTime();
    const end = new Date(2027, 0, 3).getTime();
    let timer: number | undefined;
    const refresh = () => {
      window.clearTimeout(timer);
      const now = Date.now();
      const active = now >= start && now < end;
      setVisible(active);
      const nextBoundary = now < start ? start : active ? end : undefined;
      if (nextBoundary !== undefined) timer = window.setTimeout(refresh, nextBoundary - now + 20);
    };
    refresh();
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  if (!visible) return null;

  return <section className={styles.banner} aria-labelledby="new-year-heading">
    <div className={styles.glow} aria-hidden="true"/>
    <div className={styles.confetti} aria-hidden="true">
      {confetti.map((particle, index) => (
        <i key={index} style={{
          left: particle.left,
          top: particle.top,
          animationDelay: particle.delay,
          animationDuration: particle.duration,
          backgroundColor: particle.color,
          width: particle.size,
          height: particle.round ? particle.size : particle.size * 1.8,
          borderRadius: particle.round ? "50%" : 3
        }}/>
      ))}
    </div>
    <Firework className={`${styles.firework} ${styles.fireworkOne}`}/>
    <Firework className={`${styles.firework} ${styles.fireworkTwo}`}/>
    <div className={styles.copy}>
      <div className={styles.kicker}><span aria-hidden="true">✦</span> A FRESH START</div>
      <h2 id="new-year-heading" className={styles.heading}>Happy New Year<span className={styles.srOnly}> 2027</span></h2>
      <p lang="si" className={styles.sinhala}>සුබ නව වසරක් වේවා!</p>
    </div>
    <div className={styles.yearArt} aria-hidden="true">
      <span className={styles.year}>2027</span>
      <span className={styles.ribbon}>CHEERS TO NEW BEGINNINGS</span>
    </div>
  </section>;
}
