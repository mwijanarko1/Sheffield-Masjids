import type { ReactNode } from "react";
import {
  Camera,
  Clapperboard,
  Ellipsis,
  Heart,
  House,
  MessageCircle,
  Music2,
  Search,
  Send,
  SquarePlus,
} from "lucide-react";
import styles from "./story.module.css";

/*
 * A short video feed, laid out like Instagram Reels, for Prayer Focus to cover.
 * The accounts are made up and the "videos" are drawings.
 */

function Scene({ children }: { children: ReactNode }) {
  return (
    <svg className={styles.reelScene} viewBox="0 0 402 790" preserveAspectRatio="xMidYMid slice">
      {children}
    </svg>
  );
}

function Beach() {
  return (
    <Scene>
      <linearGradient id="reel-dusk" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#2c1e5c" />
        <stop offset="0.55" stopColor="#c8517a" />
        <stop offset="1" stopColor="#ffb56b" />
      </linearGradient>
      <linearGradient id="reel-sea" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#8a4a78" />
        <stop offset="1" stopColor="#1b1440" />
      </linearGradient>
      <rect width="402" height="480" fill="url(#reel-dusk)" />
      <circle cx="235" cy="440" r="78" fill="#ffd98a" />
      <path d="M0 410q60-28 130-8t110-2q80-26 162 6v16H0z" fill="#e98a7d" opacity="0.5" />
      <rect y="465" width="402" height="325" fill="url(#reel-sea)" />
      <g fill="#ffd98a">
        <rect x="170" y="478" width="130" height="5" rx="2.5" opacity="0.9" />
        <rect x="195" y="496" width="84" height="5" rx="2.5" opacity="0.75" />
        <rect x="160" y="518" width="110" height="5" rx="2.5" opacity="0.55" />
        <rect x="215" y="544" width="70" height="5" rx="2.5" opacity="0.4" />
        <rect x="185" y="576" width="96" height="5" rx="2.5" opacity="0.28" />
      </g>
      <path d="M0 690q110-46 230-6t172-10v116H0z" fill="#120c26" />
      <g fill="none" stroke="#120c26" strokeLinecap="round">
        <path d="M58 700q-6-140 30-250" strokeWidth="13" />
        <path
          d="M88 450q-40-40-84-14M88 450q-10-56-62-62M88 450q22-52 74-46M88 450q48-18 76 24M88 450q-34-2-52 40"
          strokeWidth="11"
        />
      </g>
    </Scene>
  );
}

function Ramen() {
  return (
    <Scene>
      <rect width="402" height="790" fill="#5a3722" />
      <g stroke="#432718" strokeWidth="3" opacity="0.7">
        <path d="M0 96h402M0 258h402M0 430h402M0 604h402" />
      </g>
      <g transform="rotate(24 330 330)" fill="#e8c48f">
        <rect x="352" y="110" width="9" height="420" rx="4.5" />
        <rect x="372" y="118" width="9" height="420" rx="4.5" />
      </g>
      <circle cx="196" cy="398" r="176" fill="#000" opacity="0.28" />
      <circle cx="190" cy="385" r="172" fill="#f4efe6" />
      <circle cx="190" cy="385" r="146" fill="#c9781f" />
      <circle cx="190" cy="385" r="132" fill="#e29a36" />
      <g fill="none" stroke="#ffe3a1" strokeWidth="9" strokeLinecap="round">
        <path d="M96 392q34-46 74-6t84-6" />
        <path d="M92 422q40-40 82-4t92-10" />
        <path d="M108 452q36-32 70-4t72-12" />
        <path d="M126 480q30-22 56-4t54-12" />
      </g>
      <g transform="rotate(-22 148 322)">
        <ellipse cx="148" cy="322" rx="46" ry="35" fill="#fff7e8" />
        <circle cx="150" cy="322" r="18" fill="#f7a21b" />
      </g>
      <g transform="rotate(30 252 336)">
        <ellipse cx="252" cy="336" rx="44" ry="34" fill="#fff7e8" />
        <circle cx="250" cy="336" r="17" fill="#f7a21b" />
      </g>
      <g fill="#3f8f3a">
        <ellipse cx="270" cy="428" rx="38" ry="17" transform="rotate(-38 270 428)" />
        <ellipse cx="284" cy="402" rx="34" ry="14" transform="rotate(-8 284 402)" />
      </g>
      <g fill="#8fd16a">
        <circle cx="176" cy="278" r="9" />
        <circle cx="204" cy="296" r="7" />
        <circle cx="150" cy="470" r="8" />
        <circle cx="206" cy="432" r="7" />
      </g>
      <g fill="none" stroke="#fff" strokeWidth="12" strokeLinecap="round" opacity="0.2">
        <path d="M130 215q-32-36 0-70t0-70" />
        <path d="M226 205q-32-36 0-70t0-70" />
      </g>
    </Scene>
  );
}

function Mountains() {
  return (
    <Scene>
      <linearGradient id="reel-day" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#2f7fd8" />
        <stop offset="1" stopColor="#bfe6fb" />
      </linearGradient>
      <rect width="402" height="790" fill="url(#reel-day)" />
      <g fill="#fff" opacity="0.9">
        <ellipse cx="96" cy="170" rx="62" ry="18" />
        <ellipse cx="130" cy="156" rx="40" ry="22" />
        <ellipse cx="320" cy="236" rx="54" ry="14" />
      </g>
      <path d="M-40 520L130 250l170 270z" fill="#4d6a8c" />
      <path d="M130 250l-46 73 24-10 22 22 24-24 26 14z" fill="#fff" />
      <path d="M110 520l180-220 160 220z" fill="#35506f" />
      <path d="M290 300l-40 49 22-6 18 20 20-22 22 10z" fill="#fff" />
      <path d="M0 505q100-36 210 0t192-8v90H0z" fill="#2f6b45" />
      <rect y="560" width="402" height="230" fill="#3b86b8" />
      <path d="M40 610h120M210 640h140M90 690h90" stroke="#bfe6fb" strokeWidth="5" strokeLinecap="round" opacity="0.6" />
      <g fill="#1d4a30">
        <path d="M24 570l28-96 28 96zM62 580l22-76 22 76zM300 576l30-104 30 104zM344 586l24-82 24 82z" />
      </g>
      <path d="M-10 790V690q90-40 170 20t90 80z" fill="#16361f" />
    </Scene>
  );
}

const REELS = [
  {
    art: <Beach />,
    overlay: "POV: you said one more video",
    user: "coastal.diaries",
    caption: "golden hour never misses 🌅",
    likes: "248K",
    comments: "1,932",
    shares: "12.4K",
    avatar: "linear-gradient(135deg, #ff7e5f, #6e3b8f)",
  },
  {
    art: <Ramen />,
    overlay: "15 minute ramen at home",
    user: "midnight.kitchen",
    caption: "save this for tonight 🍜",
    likes: "91.7K",
    comments: "804",
    shares: "5,210",
    avatar: "linear-gradient(135deg, #f7a21b, #7c2d12)",
  },
  {
    art: <Mountains />,
    overlay: "wait for the view…",
    user: "trail.notes",
    caption: "4 hours up. worth every step ⛰️",
    likes: "1.2M",
    comments: "8,477",
    shares: "64.9K",
    avatar: "linear-gradient(135deg, #8fd16a, #2f7fd8)",
  },
];

export default function Reels() {
  return (
    <div className={styles.reels}>
      <div className={styles.reelView}>
        <div className={styles.reelTrack}>
          {REELS.map((reel) => (
            <div key={reel.user} className={styles.reel}>
              {reel.art}
              <p className={styles.reelOverlay}>
                <span>{reel.overlay}</span>
              </p>
              <div className={styles.reelActions}>
                <span>
                  <Heart />
                  {reel.likes}
                </span>
                <span>
                  <MessageCircle />
                  {reel.comments}
                </span>
                <span>
                  <Send />
                  {reel.shares}
                </span>
                <Ellipsis />
                <i style={{ background: reel.avatar }} />
              </div>
              <div className={styles.reelMeta}>
                <div>
                  <i style={{ background: reel.avatar }} />
                  <b>{reel.user}</b>
                  <span>Follow</span>
                </div>
                <p>{reel.caption}</p>
                <small>
                  <Music2 />
                  {reel.user} · Original audio
                </small>
              </div>
              <i className={styles.reelProgress} />
            </div>
          ))}
        </div>
        <div className={styles.reelTop}>
          <b>Reels</b>
          <Camera />
        </div>
      </div>
      <div className={styles.reelTabs}>
        <House />
        <Clapperboard />
        <SquarePlus />
        <Search />
        <i />
      </div>
    </div>
  );
}
