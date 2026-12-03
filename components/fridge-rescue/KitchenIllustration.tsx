"use client";

import type { IngredientId } from "@/lib/fridgeRescue";
import styles from "@/components/fridge-rescue/FridgeRescue.module.css";

type Props = {
  fridgeOpen: boolean;
  visibleCounts: Readonly<Record<IngredientId, number>>;
  mealIngredients: readonly IngredientId[];
};

const pepperColors = ["#d97946", "#bd624d"];

export function KitchenIllustration({ fridgeOpen, visibleCounts, mealIngredients }: Props) {
  return (
    <svg
      className={styles.illustration}
      viewBox="0 0 960 620"
      role="img"
      aria-label="Cutaway illustration of a cozy wooden kitchen with a refrigerator, shelves, stove, dining table, and plants"
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <linearGradient id="wallWood" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#d0a578" />
          <stop offset="1" stopColor="#9b704e" />
        </linearGradient>
        <linearGradient id="rightWall" x1="0" x2="1">
          <stop offset="0" stopColor="#b88d65" />
          <stop offset="1" stopColor="#8e684d" />
        </linearGradient>
        <linearGradient id="floorWood" x1="0" x2="0.9" y1="0" y2="1">
          <stop offset="0" stopColor="#c5a27c" />
          <stop offset="1" stopColor="#947254" />
        </linearGradient>
        <linearGradient id="fridgeMetal" x1="0" x2="1">
          <stop offset="0" stopColor="#514b4c" />
          <stop offset=".45" stopColor="#332f35" />
          <stop offset="1" stopColor="#4a4145" />
        </linearGradient>
        <linearGradient id="windowGlow" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#fff5c9" />
          <stop offset="1" stopColor="#d6e0bd" />
        </linearGradient>
        <pattern id="plankLines" width="38" height="100" patternUnits="userSpaceOnUse">
          <path d="M0 0v100M5 24h21M14 71h20" stroke="#573d2c" strokeOpacity=".12" strokeWidth="1" />
        </pattern>
        <filter id="roomShadow" x="-30%" y="-30%" width="160%" height="180%">
          <feDropShadow dx="0" dy="7" stdDeviation="7" floodColor="#34261d" floodOpacity=".26" />
        </filter>
        <filter id="windowGlowFilter" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
      </defs>

      <rect width="960" height="620" fill="#777a78" />
      <path d="M105 249 494 75v288L105 505Z" fill="url(#wallWood)" />
      <path d="m494 75 366 164v259L494 363Z" fill="url(#rightWall)" />
      <path d="M105 249 494 75v288L105 505Z" fill="url(#plankLines)" opacity=".7" />
      <path d="m494 75 366 164v259L494 363Z" fill="url(#plankLines)" opacity=".55" />
      <path d="M105 505 494 363l366 135-389 107Z" fill="url(#floorWood)" />
      <path d="m105 505 389-142 366 135-389 107Z" fill="none" stroke="#51433a" strokeWidth="6" />
      <path d="m124 515 368-135m-335 171 376-137m-308 171 379-138m-263 158 379-138m-145 105 376-136" stroke="#5d4938" strokeOpacity=".35" strokeWidth="2" />
      <path d="m210 466 369 135m-271-169 366 134m-253-168 365 134m-256-168 365 134" stroke="#5d4938" strokeOpacity=".32" strokeWidth="2" />

      <path d="m98 245 397-180 376 168-11 20L494 96 111 269Z" fill="#674a35" />
      <path d="m107 253 387-175 365 161-9 10L494 91 114 263Z" fill="#a77c52" />
      <path d="m494 66 8 13v290h-16V76Z" fill="#664a35" />
      <path d="M103 249 494 73v12L109 262Z" fill="#79583d" />

      {/* Sunlit window and its deep timber frame. */}
      <path d="m194 246 145-66v133l-145 66Z" fill="#664b39" filter="url(#roomShadow)" />
      <path d="m207 250 120-55v101l-120 55Z" fill="url(#windowGlow)" />
      <path d="m207 250 120-55v101l-120 55Z" fill="#fff5cc" opacity=".58" filter="url(#windowGlowFilter)" />
      <path d="m267 223 5-2v102l-5 2Zm-60 51 120-55v6l-120 55Z" fill="#f2e0bd" />
      <path d="m187 371 157-71 6 13-162 75Z" fill="#76563d" />
      <path d="m181 378 170-77v9l-170 77Z" fill="#c69a68" />

      {/* Small framed prints, open shelves, jars, and daily kitchen tools. */}
      <path d="m131 306 38-17v47l-38 17Z" fill="#4a3b34" />
      <path d="m137 308 26-12v32l-26 12Z" fill="#e7d4b8" />
      <circle cx="150" cy="322" r="7" fill="#d88458" />
      <path d="m375 174 47-21v56l-47 21Z" fill="#53443d" />
      <path d="m382 179 32-14v38l-32 14Z" fill="#e8dcc5" />
      <path d="m385 202 12-17 13 9Z" fill="#728853" />
      <path d="m604 197 119 53v12l-119-54Z" fill="#624731" />
      <path d="m612 185 119 53v12l-119-54Z" fill="#c2996c" />
      <path d="m620 175 107 48v9l-107-48Z" fill="#76563d" />
      <path d="m627 145 45 20v56l-45-20Z" fill="#74563d" />
      <path d="m634 152 31 14v39l-31-14Z" fill="#d5bea0" />
      <path d="m643 174 16 7v11l-16-7Z" fill="#f0e2c9" />
      <ellipse cx="695" cy="223" rx="11" ry="15" fill="#ccb28e" transform="rotate(-24 695 223)" />
      <path d="m695 205 18 8v28l-18-8Z" fill="#b46f53" />
      <path d="m712 212 11 5v27l-11-5Z" fill="#6c8053" />
      <path d="m127 382 97-43v13l-97 43Z" fill="#56443a" />
      <path d="m136 377 12-25 8 22Zm24-11 10-28 9 23Zm23-11 12-30 8 25Z" fill="#bb9265" />
      <path d="m130 407 89-39v8l-89 39Z" fill="#9b754f" />
      <path d="m141 421 63-28v9l-63 28Z" fill="#e2d4bd" />
      <path d="m221 425 16 7v44l-16-7Z" fill="#67503c" />
      <path d="m247 416 17 7v54l-17-7Z" fill="#66503f" />
      <path d="m278 405 18 8v51l-18-8Z" fill="#6d553e" />
      <ellipse cx="251" cy="418" rx="11" ry="5" fill="#d7c7ae" transform="rotate(-24 251 418)" />
      <ellipse cx="281" cy="405" rx="10" ry="5" fill="#b77c55" transform="rotate(-24 281 405)" />

      {/* Herb garlands trace the cutaway roof. */}
      <path d="M119 246Q160 198 220 202T333 157Q390 133 461 95" fill="none" stroke="#38543a" strokeWidth="10" strokeLinecap="round" />
      <path d="M521 94Q581 128 630 133T738 183Q789 204 842 240" fill="none" stroke="#38543a" strokeWidth="10" strokeLinecap="round" />
      {Array.from({ length: 19 }, (_, index) => {
        const x = 125 + index * 18;
        const y = 237 - index * 7.5 + Math.sin(index * 0.8) * 7;
        return (
          <g key={`vine-left-${index}`} transform={`translate(${x} ${y}) rotate(${-30 + index * 1.3})`}>
            <ellipse cx="-5" cy="-4" rx="14" ry="6" fill={index % 2 ? "#52784d" : "#6f935c"} />
            <ellipse cx="6" cy="5" rx="13" ry="6" fill={index % 3 ? "#789a62" : "#477044"} />
          </g>
        );
      })}
      {Array.from({ length: 17 }, (_, index) => {
        const x = 533 + index * 18;
        const y = 102 + index * 7.4 + Math.sin(index * 0.9) * 7;
        return (
          <g key={`vine-right-${index}`} transform={`translate(${x} ${y}) rotate(${18 + index * 1.2})`}>
            <ellipse cx="-5" cy="-4" rx="13" ry="6" fill={index % 2 ? "#52784d" : "#6f935c"} />
            <ellipse cx="6" cy="5" rx="13" ry="6" fill={index % 3 ? "#789a62" : "#477044"} />
          </g>
        );
      })}

      {/* Workbench, range and copper-toned cookware. */}
      <path d="m365 326 166-76 169 72-170 78Z" fill="#4a3a33" filter="url(#roomShadow)" />
      <path d="m377 325 155-69 151 66-154 69Z" fill="#b88b5d" stroke="#765638" strokeWidth="4" />
      <path d="m397 328 130-57 128 56-129 58Z" fill="#353239" />
      <path d="m390 397 150-68v84l-150 69Z" fill="#473936" />
      <path d="m540 329 144 62v82l-144-61Z" fill="#372f30" />
      <path d="m408 393 119-54m-113 65 113-52m-107 65 108-49" stroke="#bb8a4c" strokeWidth="4" />
      <path d="m549 342 117 50m-117-39 117 50m-117-39 117 50" stroke="#b18449" strokeWidth="4" />
      <ellipse cx="523" cy="299" rx="45" ry="21" fill="#383339" />
      <ellipse cx="523" cy="294" rx="34" ry="15" fill="#b98f54" />
      <ellipse cx="523" cy="290" rx="28" ry="11" fill="#e9dcc2" />
      <path d="m482 287-18-8m102 8 19-9" stroke="#6b5546" strokeWidth="6" strokeLinecap="round" />
      <ellipse cx="447" cy="316" rx="16" ry="8" fill="#d6a64c" />
      <ellipse cx="599" cy="316" rx="16" ry="8" fill="#d6a64c" />
      <ellipse cx="469" cy="349" rx="14" ry="7" fill="#d6a64c" />
      <ellipse cx="577" cy="349" rx="14" ry="7" fill="#d6a64c" />
      <path d="m474 355 16 7v37l-16-7Zm79 2 15-7v42l-15 7Z" fill="#d8c8ae" />

      {/* Retro refrigerator with an open, readable fictional interior. */}
      <g filter="url(#roomShadow)">
        <path d="m680 270 125-55 42 17v240l-167-62Z" fill="#26262b" />
        <path d="m680 270 126-55v195l-126 54Z" fill="url(#fridgeMetal)" stroke="#d1a353" strokeWidth="4" />
        <path d="m690 285 105-45v170l-105 46Z" fill="#dce5d2" />
        <path d="m697 320 88-38m-88 83 88-38m-88 81 88-38" stroke="#bbc7b4" strokeWidth="7" />
        {fridgeOpen && (
          <g>
            <path d="m690 286 105-46v170l-105 46Z" fill="#e7eddf" opacity=".7" />
            {visibleCounts.peppers > 0 && Array.from({ length: visibleCounts.peppers }, (_, index) => (
              <g key={`pepper-${index}`} transform={`translate(${716 + index * 35} ${310 + index * 5})`}>
                <path d="M-12 9Q-14-5-8-12q8-8 16 0 7 9 5 22-4 9-14 8t-11-9Z" fill={pepperColors[index % pepperColors.length]} />
                <path d="M0-12q-1-8 4-11" fill="none" stroke="#526943" strokeWidth="4" strokeLinecap="round" />
              </g>
            ))}
            {visibleCounts.spinach > 0 && (
              <g transform="translate(735 365)">
                <path d="M0 6Q-25-3-18-22q15-9 22 3Q15-41 28-29q5 14-7 26Q39-18 45-5 39 13 15 11L4 23-5 13Z" fill="#5f824e" />
                <path d="m3 13 13-36" stroke="#cad09f" strokeWidth="2" />
              </g>
            )}
            {visibleCounts.rice > 0 && (
              <g transform="translate(743 425)">
                <path d="m-20 1 4-17q17 7 34 0L22 1q-2 17-22 17T-20 1Z" fill="#f3e7d1" stroke="#8f775d" strokeWidth="3" />
                <ellipse cy="-13" rx="20" ry="6" fill="#fff8e9" />
              </g>
            )}
          </g>
        )}
        <g transform={fridgeOpen ? "translate(-57 11) rotate(-13 692 367)" : undefined}>
          <path d="m680 270 126-55v195l-126 54Z" fill="url(#fridgeMetal)" stroke="#d1a353" strokeWidth="4" />
          <path d="m691 279 102-45v169l-102 44Z" fill="none" stroke="#62585a" strokeWidth="2" />
          <path d="m785 298 7-3v53l-7 3Z" fill="#d9b36b" />
          <path d="m712 282 24-10v7l-24 10Z" fill="#d9b36b" />
          <path d="m738 282 22-10v7l-22 10Z" fill="#d9b36b" />
          <circle cx="712" cy="424" r="5" fill="#d7b26a" />
          <path d="m711 370 9-4v49l-9 4Z" fill="#dbb568" />
          <text x="716" y="300" fill="#f1d59d" fontSize="8" fontFamily="monospace" letterSpacing="2">STILL GOOD</text>
        </g>
      </g>

      {/* Dining table, chairs, bowls and small meal props. */}
      <g filter="url(#roomShadow)">
        <path d="m314 425 152-61 190 77-153 70Z" fill="#d0a374" stroke="#76573d" strokeWidth="5" />
        <path d="m350 440 5 70m244-16-3-67m-94 106-2-56" stroke="#684e39" strokeWidth="12" strokeLinecap="round" />
        <path d="m309 493-45 19-6-75 45-17Z" fill="#51443d" />
        <path d="m258 437 42-19 31 15-42 20Z" fill="#aa805a" />
        <path d="m260 447 41 18m-41 0 40 18m-40 0 40 18" stroke="#89694b" strokeWidth="6" />
        <path d="m637 465 42 18-2-79-43-17Z" fill="#51443d" />
        <path d="m634 404 43-18 32 15-43 20Z" fill="#aa805a" />
        <path d="m651 433 1 51m17-44 1 51" stroke="#8c6b4c" strokeWidth="6" />
        <ellipse cx="394" cy="420" rx="30" ry="15" fill="#e9ddc9" transform="rotate(-22 394 420)" />
        <ellipse cx="394" cy="417" rx="21" ry="10" fill="#f8efdf" transform="rotate(-22 394 417)" />
        <ellipse cx="551" cy="424" rx="30" ry="15" fill="#e9ddc9" transform="rotate(22 551 424)" />
        <ellipse cx="551" cy="421" rx="21" ry="10" fill="#f8efdf" transform="rotate(22 551 421)" />
        <path d="m476 397 22-10 15 7-22 10Z" fill="#e7ddca" />
        <path d="m481 401 18-8" stroke="#8a6a4d" strokeWidth="3" />
        <path d="m464 432 35-15 33 14-35 16Z" fill="#c27c57" />
        <ellipse cx="499" cy="427" rx="25" ry="10" fill="#e1c193" />
        <ellipse cx="499" cy="425" rx="17" ry="7" fill="#f5ecd9" />
        {mealIngredients.includes("peppers") && <ellipse cx="501" cy="421" rx="6" ry="3" fill="#d8794b" />}
        {mealIngredients.includes("spinach") && <path d="m492 424 8-7 7 4-9 7Z" fill="#648453" />}
        <path d="m520 449 16-7 14 6-16 7Z" fill="#c9b9a2" />
        <path d="m527 449 1 14 12 5 1-14Z" fill="#eee2cf" />
      </g>

      {/* Low baskets and a potted kitchen herb bring the miniature-room warmth. */}
      <path d="m482 541 90-32 83 31-91 35Z" fill="#9b7048" stroke="#574332" strokeWidth="4" />
      <path d="m496 540 69-25 62 25-71 27Z" fill="#c69864" />
      <path d="M506 539q2-22 16-26 18 1 16 24m1 4q2-27 21-31 16 6 9 27m5 1q3-24 19-25 15 10 5 26" fill="#d98b52" stroke="#a9683e" strokeWidth="3" />
      <path d="m127 472 23-10 34 16-24 11Z" fill="#9b7048" />
      <path d="m137 474 13-7 10 7-13 6Zm15 9 13-7 10 7-13 6Z" fill="#d88a55" />
      <path d="m827 450 18-8 16 7-18 9Z" fill="#8c6448" />
      <path d="m837 449 8-19m0 19 14-20" stroke="#698757" strokeWidth="5" strokeLinecap="round" />
      <path d="M463 241v32m-7-32h14l-2 15q-5 7-10 0Z" fill="#c9ad84" stroke="#70543c" strokeWidth="3" />
      <path d="M470 243q12-19 24 0" fill="none" stroke="#698453" strokeWidth="4" />

      <path d="m98 568 379-107 383 141-390 13Z" fill="#533f31" opacity=".45" />
      <rect className={styles.illustrationStamp} x="20" y="20" width="216" height="31" rx="15" />
      <text x="34" y="40" fill="#f7f1e7" fontSize="11" fontFamily="monospace" letterSpacing="1.3">STILL GOOD · KITCHEN 01</text>
    </svg>
  );
}
