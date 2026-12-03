import type { CSSProperties } from "react";

export function PearArt({ value }: { value: number }) {
  const style = { "--reveal": value / 100 } as CSSProperties;
  return (
    <div className="pear-art" style={style} aria-hidden="true">
      <div className="pear-orbit orbit-one" /><div className="pear-orbit orbit-two" />
      <svg className="pear-svg" viewBox="0 0 360 470" fill="none">
        <defs>
          <linearGradient id="pearSkin" x1="35" y1="84" x2="301" y2="396" gradientUnits="userSpaceOnUse"><stop stopColor="#E8F5A8"/><stop offset=".43" stopColor="#BCD95E"/><stop offset="1" stopColor="#85A333"/></linearGradient>
          <linearGradient id="pearCut" x1="158" y1="143" x2="294" y2="387" gradientUnits="userSpaceOnUse"><stop stopColor="#FFF4CF"/><stop offset="1" stopColor="#E8D49B"/></linearGradient>
          <linearGradient id="pearShadow" x1="189" y1="160" x2="312" y2="390" gradientUnits="userSpaceOnUse"><stop stopColor="#91A543"/><stop offset="1" stopColor="#5B6E2B"/></linearGradient>
          <radialGradient id="pearGlow" cx="0" cy="0" r="1" gradientTransform="matrix(87 94 -116 108 111 145)" gradientUnits="userSpaceOnUse"><stop stopColor="#F8FFD6" stopOpacity=".78"/><stop offset="1" stopColor="#F8FFD6" stopOpacity="0"/></radialGradient>
        </defs>
        <ellipse cx="184" cy="423" rx="122" ry="19" fill="#110C19" fillOpacity=".35" />
        <g className="whole-fruit">
          <path d="M180 109c1-24 4-49 18-69 10-14 24-22 42-22-2 22-12 39-32 51-9 5-17 18-19 40" fill="#A96543" stroke="#5E372B" strokeWidth="5" strokeLinecap="round"/>
          <path d="M223 23c27-19 59-17 81 0-22 22-49 29-81 0Z" fill="#A8C85B" stroke="#647B37" strokeWidth="4" strokeLinejoin="round"/>
          <path d="M180 111c-11 24-37 31-75 41-58 15-83 59-83 118 0 82 67 150 159 150s160-68 160-150c0-59-26-103-83-118-39-10-65-19-78-41Z" fill="url(#pearSkin)" stroke="#DDF08C" strokeWidth="4"/>
          <path d="M90 161c-24 24-35 54-35 89 0 19 4 38 12 56" stroke="#F5FFD2" strokeOpacity=".7" strokeWidth="9" strokeLinecap="round"/>
          <path d="M100 146c27-12 49-17 67-35" stroke="#9CB64D" strokeWidth="4" strokeLinecap="round" opacity=".6"/>
          <path d="M70 232c9-46 42-68 91-76 8 38-6 62-38 74-20 7-38 8-53 2Z" fill="url(#pearGlow)"/>
          <circle cx="111" cy="260" r="4" fill="#6D8139" opacity=".55"/><circle cx="91" cy="297" r="3" fill="#6D8139" opacity=".5"/><circle cx="128" cy="338" r="4" fill="#6D8139" opacity=".45"/><circle cx="76" cy="330" r="3" fill="#6D8139" opacity=".4"/>
        </g>
        <g className="cut-fruit">
          <path d="M179 112c-12 24-37 31-75 41-58 15-83 59-83 118 0 82 67 150 159 150 11 0 22-1 33-3-40-29-62-69-62-125 0-72 28-132 73-171-19-5-34-11-45-20Z" fill="url(#pearShadow)" stroke="#CADB7A" strokeWidth="3"/>
          <path d="M183 124c-11 20-34 27-69 37-53 14-76 54-76 109 0 76 60 136 142 136 9 0 18-.5 26-1.7-33-29-50-66-50-115 0-64 23-119 61-157-12-3-24-6-34-8Z" fill="url(#pearCut)" stroke="#FFF6D8" strokeWidth="4"/>
          <path d="M205 186c-24 22-39 59-39 103 0 42 13 74 37 99" stroke="#D3B778" strokeWidth="4" strokeLinecap="round" opacity=".85"/>
          <ellipse cx="199" cy="280" rx="22" ry="31" fill="#D7BD83" opacity=".75"/><ellipse cx="199" cy="280" rx="10" ry="22" fill="#78523C"/>
          <path d="M206 260c15-19 36-32 61-40" stroke="#FFF9E7" strokeWidth="8" strokeLinecap="round" opacity=".75"/>
          <path d="M209 214c22-27 54-46 87-49" stroke="#F9E8B3" strokeWidth="6" strokeLinecap="round" opacity=".55"/>
          <path d="M180 109c1-24 4-49 18-69 10-14 24-22 42-22" stroke="#85513B" strokeWidth="8" strokeLinecap="round"/>
        </g>
      </svg>
      <span className="pear-sticker sticker-top">good things<br />grow here</span>
      <span className="pear-sticker sticker-side">whole ↗<br />inside</span>
      <span className="pear-shadow-note">A little more to the story</span>
    </div>
  );
}

const artPalettes: Record<string, { label: string; colors: [string, string, string] }> = {
  harvest: { label: "Harvest", colors: ["#D8EF86", "#769445", "#F2C98C"] },
  storage: { label: "Storage & transport", colors: ["#C5B7F8", "#786AA4", "#F0B996"] },
  processing: { label: "Processing", colors: ["#E78775", "#A64B4A", "#F2D986"] },
  retail: { label: "Retail", colors: ["#F1D18A", "#B97848", "#B4D27B"] },
  foodservice: { label: "Food service", colors: ["#FAB698", "#9A584E", "#F1D388"] },
  home: { label: "Home", colors: ["#D8EF86", "#819742", "#D0B7E7"] },
};

export function ChapterArt({ chapter }: { chapter: string }) {
  const item = artPalettes[chapter] || artPalettes.harvest;
  const [c0, c1, c2] = item.colors;
  const id = (name: string) => `${name}-${chapter}`;
  return (
    <svg className={`chapter-art chapter-art-${chapter}`} viewBox="0 0 440 330" fill="none" role="img" aria-label={`Original illustration for ${item.label.toLowerCase()}`}>
      <defs>
        <clipPath id={id("clip")}><rect x="18" y="18" width="404" height="294" rx="13" /></clipPath>
        <linearGradient id={id("sky")} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#150f1f" /><stop offset=".55" stopColor="#2c2140" /><stop offset="1" stopColor={c1} stopOpacity=".55" /></linearGradient>
        <radialGradient id={id("glow")} cx="342" cy="81" r="130" gradientUnits="userSpaceOnUse"><stop stopColor={c2} stopOpacity=".6" /><stop offset="1" stopColor={c2} stopOpacity="0" /></radialGradient>
        <radialGradient id={id("sun")} cx="335" cy="73" r="34" gradientUnits="userSpaceOnUse"><stop stopColor="#FFFDF0" /><stop offset=".55" stopColor={c2} /><stop offset="1" stopColor={c2} stopOpacity=".85" /></radialGradient>
        <linearGradient id={id("far")} x1="0" y1="140" x2="0" y2="260" gradientUnits="userSpaceOnUse"><stop stopColor={c1} stopOpacity=".5" /><stop offset="1" stopColor={c1} stopOpacity=".15" /></linearGradient>
        <linearGradient id={id("mid")} x1="0" y1="165" x2="0" y2="290" gradientUnits="userSpaceOnUse"><stop stopColor={c1} /><stop offset="1" stopColor="#20172D" /></linearGradient>
        <linearGradient id={id("near")} x1="0" y1="205" x2="0" y2="312" gradientUnits="userSpaceOnUse"><stop stopColor={c0} /><stop offset="1" stopColor={c0} stopOpacity=".55" /></linearGradient>
        <radialGradient id={id("body")} cx="198" cy="140" r="120" gradientUnits="userSpaceOnUse"><stop stopColor="#FFFFFF" stopOpacity=".95" /><stop offset=".22" stopColor={c0} /><stop offset="1" stopColor={c1} /></radialGradient>
        <radialGradient id={id("vignette")} cx="220" cy="165" r="250" gradientUnits="userSpaceOnUse"><stop offset=".55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#0B0713" stopOpacity=".5" /></radialGradient>
        <filter id={id("blur")} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5" /></filter>
      </defs>
      <g clipPath={`url(#${id("clip")})`}>
        <rect x="18" y="18" width="404" height="294" fill={`url(#${id("sky")})`} />
        <circle cx="342" cy="81" r="130" fill={`url(#${id("glow")})`} />
        <circle className="art-sparkle" cx="92" cy="58" r="1.8" fill="#F8F3E9" />
        <circle className="art-sparkle art-sparkle-b" cx="168" cy="86" r="1.4" fill="#F8F3E9" />
        <circle className="art-sparkle art-sparkle-c" cx="256" cy="52" r="1.6" fill="#F8F3E9" />
        <circle cx="342" cy="81" r="31" fill={`url(#${id("sun")})`} />
        <path d="M18 196c60-40 110-62 170-58 70 5 100 48 234 28v146H18V196Z" fill={`url(#${id("far")})`} />
        <path d="M39 238c66-33 105-67 144-72 63-8 98 46 216 12v111H39V238Z" fill={`url(#${id("mid")})`} opacity=".9" />
        <path d="M18 262c78-32 144-22 205-15 64 8 101-16 199-37v102H18v-50Z" fill={`url(#${id("near")})`} />
        <path d="M18 262c78-32 144-22 205-15 64 8 101-16 199-37" stroke="#F8F3E9" strokeOpacity=".35" strokeWidth="1.4" />
        <path d="M69 65h133" stroke="#F8F3E9" strokeWidth="1.5" strokeDasharray="4 8" opacity=".4" />
        <path d="M93 112h221" stroke="#F8F3E9" strokeWidth="1.5" strokeDasharray="4 8" opacity=".3" />
        <path d="M57 177h319" stroke="#F8F3E9" strokeWidth="1.5" strokeDasharray="4 8" opacity=".22" />
        {chapter === "harvest" && <g className="art-prop">{[70, 104, 330, 366].map((x, i) => <g key={x} transform={`translate(${x} ${248 - (i % 2) * 6})`}><path d="M0 0v-22" stroke="#20172D" strokeOpacity=".7" strokeWidth="2.4" strokeLinecap="round" /><path d="M0-14c-10-2-14-9-14-15 9 0 14 5 14 15Z" fill="#B8D863" /><path d="M0-19c9-1 14-8 14-14-9 0-14 5-14 14Z" fill="#D8EF86" /></g>)}</g>}
        {(chapter === "storage" || chapter === "retail") && <g className="art-prop">{[[58, 232], [92, 226], [334, 228], [370, 224]].map(([x, y]) => <g key={`${x}`} transform={`translate(${x} ${y})`}><rect width="30" height="26" rx="3" fill="#20172D" fillOpacity=".55" stroke="#F8F3E9" strokeOpacity=".5" /><path d="M0 9h30M0 17h30" stroke="#F8F3E9" strokeOpacity=".3" /></g>)}</g>}
        {chapter === "processing" && <g className="art-prop"><rect x="50" y="244" width="340" height="9" rx="4.5" fill="#20172D" fillOpacity=".6" /><g className="art-spin">{[70, 110, 330, 370].map((x) => <circle key={x} cx={x} cy="249" r="3.4" fill="#F8F3E9" fillOpacity=".7" />)}</g></g>}
        {chapter === "foodservice" && <g className="art-prop"><ellipse cx="220" cy="250" rx="118" ry="14" fill="#F8F3E9" fillOpacity=".2" /><ellipse cx="220" cy="248" rx="96" ry="10" fill="#F8F3E9" fillOpacity=".25" /></g>}
        {chapter === "home" && <g className="art-prop"><rect x="52" y="116" width="64" height="86" rx="4" fill="#F8F3E9" fillOpacity=".14" stroke="#F8F3E9" strokeOpacity=".5" /><path d="M84 116v86M52 159h64" stroke="#F8F3E9" strokeOpacity=".4" /></g>}
        <ellipse cx="226" cy="246" rx="74" ry="10" fill="#0B0713" fillOpacity=".4" filter={`url(#${id("blur")})`} />
        <g className="art-object">
          <path d="M213 91c0-15 8-26 20-34 13 8 17 21 11 37l-4 13h-25l-2-16Z" fill={c2} stroke="#F8F3E9" strokeWidth="2.4" />
          <path d="M209 103c-25 8-42 28-44 59-2 43 20 70 62 70 38 0 59-25 59-66 0-35-20-58-49-64-9-2-19-2-28 1Z" fill={`url(#${id("body")})`} stroke="#F8F3E9" strokeWidth="2.4" />
          <path d="M254 130c14 12 21 30 18 52-4 29-22 46-50 48 24-14 34-38 32-62-1-14-1-27 0-38Z" fill="#20172D" opacity=".26" />
          <path d="M194 137c9-15 21-21 36-21" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" opacity=".75" />
          <circle cx="188" cy="150" r="3.5" fill="#FFFFFF" opacity=".8" />
          <path d="M236 70c9 4 16 12 18 22-11-1-19-8-18-22Z" fill={c0} opacity=".85" />
        </g>
        <rect x="31" y="31" width="138" height="29" rx="14.5" fill="#F8F3E9" fillOpacity=".1" stroke="#F8F3E9" strokeOpacity=".32" />
        <text x="48" y="50" fill="#F8F3E9" fontFamily="monospace" fontSize="11" letterSpacing="1.4">{item.label.toUpperCase()}</text>
        <path d="M365 249c7-11 13-17 23-20" stroke="#20172D" strokeWidth="3" strokeLinecap="round" opacity=".65" />
        <path d="M354 270c12-7 23-8 35-5" stroke="#20172D" strokeWidth="3" strokeLinecap="round" opacity=".55" />
        <rect x="18" y="18" width="404" height="294" fill={`url(#${id("vignette")})`} />
      </g>
    </svg>
  );
}

export function Sunburst({ className = "" }: { className?: string }) {
  return <svg className={className} viewBox="0 0 70 70" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="2"><circle cx="35" cy="35" r="11"/><path d="M35 4v13M35 53v13M4 35h13M53 35h13M13 13l9 9M48 48l9 9M57 13l-9 9M22 48l-9 9" strokeLinecap="round"/></g><circle cx="35" cy="35" r="5" fill="currentColor"/></svg>;
}
