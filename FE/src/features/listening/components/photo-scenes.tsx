import type { ReactNode } from "react";

// LISTENING-009: twelve original flat illustrations for the Part 1 style photograph items, drawn here as SVG so no
// third-party image is needed (author: this project). Fixed illustration colors are used on purpose: a picture does not
// change with the theme, and each scene sits on its own background.
const skin = "#e8b992", ink = "#27303f";

type PersonProps = { x: number; y: number; shirt: string; hair?: string; pose?: "stand" | "sit" | "walk"; arm?: "down" | "forward" | "up" | "both"; flip?: boolean; pants?: string };
function Person({ x, y, shirt, hair = "#3b2a20", pose = "stand", arm = "down", flip = false, pants = ink }: PersonProps) {
  const sit = pose === "sit", walk = pose === "walk";
  const arms = { down: [[8, -48, 11, -26]], forward: [[8, -48, 28, -38]], up: [[8, -48, 20, -76]], both: [[8, -48, 28, -38], [-8, -48, 24, -36]] }[arm];
  return <g transform={`translate(${x} ${y})${flip ? " scale(-1 1)" : ""}`}>
    {sit ? <><rect x="-9" y="-24" width="30" height="9" rx="4" fill={pants} /><rect x="14" y="-24" width="9" height="26" rx="4" fill={pants} /></>
      : <><rect x={walk ? -12 : -9} y="-22" width="8" height="24" rx="4" fill={pants} transform={walk ? "rotate(12 -8 -22)" : undefined} /><rect x={walk ? 4 : 2} y="-22" width="8" height="24" rx="4" fill={pants} transform={walk ? "rotate(-12 8 -22)" : undefined} /></>}
    <rect x="-11" y="-54" width="22" height="36" rx="8" fill={shirt} />
    {arms.map(([x1, y1, x2, y2], index) => <line key={index} x1={x1} y1={y1} x2={x2} y2={y2} stroke={shirt} strokeWidth="7" strokeLinecap="round" />)}
    {arms.map(([, , x2, y2], index) => <circle key={`h${index}`} cx={x2} cy={y2} r="3.6" fill={skin} />)}
    <circle cx="0" cy="-64" r="10" fill={skin} /><path d="M-10 -66a10 10 0 0 1 20 0c-5-4-14-4-20 0z" fill={hair} />
    <circle cx="3.5" cy="-64" r="1.2" fill={ink} />
  </g>;
}
const Ground = ({ y = 150, color = "#c9d6c2" }: { y?: number | string; color?: string }) => <rect x="0" y={y} width="320" height={200 - Number(y)} fill={color} />;
const Table = ({ x, y, w = 70 }: { x: number; y: number; w?: number }) => <g><rect x={x} y={y} width={w} height="7" rx="2" fill="#8a5a3b" /><rect x={x + 6} y={y + 7} width="5" height="34" fill="#6b4329" /><rect x={x + w - 11} y={y + 7} width="5" height="34" fill="#6b4329" /></g>;
const Cup = ({ x, y }: { x: number; y: number }) => <g><rect x={x} y={y} width="11" height="10" rx="2" fill="#fff" stroke={ink} strokeWidth="1.2" /><path d={`M${x + 11} ${y + 2}h3a3 3 0 0 1 0 6h-3`} fill="none" stroke={ink} strokeWidth="1.2" /></g>;
const Book = ({ x, y, color = "#3566a8" }: { x: number; y: number; color?: string }) => <g><rect x={x} y={y} width="22" height="15" rx="2" fill={color} /><rect x={x + 2} y={y + 2} width="18" height="11" fill="#f6efe0" /><line x1={x + 11} y1={y + 2} x2={x + 11} y2={y + 13} stroke={color} strokeWidth="1.4" /></g>;
const Tree = ({ x, y }: { x: number; y: number }) => <g><rect x={x - 5} y={y - 40} width="10" height="42" fill="#7a5230" /><circle cx={x} cy={y - 56} r="28" fill="#4f9a55" /><circle cx={x - 16} cy={y - 42} r="18" fill="#5aa860" /></g>;
const Box = ({ x, y, w = 50, h = 36 }: { x: number; y: number; w?: number; h?: number }) => <g><rect x={x} y={y} width={w} height={h} fill="#c8954f" stroke="#8c6430" strokeWidth="1.5" /><line x1={x + w / 2} y1={y} x2={x + w / 2} y2={y + h} stroke="#8c6430" strokeWidth="2" /></g>;

const scenes: Record<string, ReactNode> = {
  "cafe-reading": <>
    <rect width="320" height="200" fill="#f4e3c8" /><rect x="20" y="24" width="64" height="52" rx="4" fill="#bfe0f0" stroke="#8a5a3b" strokeWidth="4" /><Ground y="140" color="#d9b98c" />
    <Person x={150} y={146} shirt="#c0506a" hair="#2b1d16" pose="sit" arm="forward" flip />
    <Table x={150} y={108} w={90} /><Book x={168} y={93} /><Cup x={212} y={98} />
    <rect x="258" y="70" width="26" height="70" rx="3" fill="#6fa86a" /><circle cx="271" cy="62" r="16" fill="#55904f" />
  </>,
  "bus-stop": <>
    <rect width="320" height="200" fill="#cfe6f5" /><Ground y="140" color="#9aa3a8" /><rect y="170" width="320" height="6" fill="#e8e1b8" />
    <rect x="30" y="60" width="6" height="80" fill="#4a5560" /><rect x="22" y="44" width="42" height="22" rx="3" fill="#2f6fb0" /><text x="43" y="60" fontSize="14" fontWeight="700" fill="#fff" textAnchor="middle">BUS</text>
    <Person x={95} y={148} shirt="#d3873a" /><Person x={125} y={148} shirt="#3b8f7a" hair="#6b4329" />
    <rect x="175" y="86" width="140" height="62" rx="8" fill="#e05252" /><rect x="185" y="94" width="26" height="22" fill="#cfe6f5" /><rect x="218" y="94" width="26" height="22" fill="#cfe6f5" /><rect x="251" y="94" width="26" height="22" fill="#cfe6f5" />
    <circle cx="205" cy="150" r="12" fill={ink} /><circle cx="285" cy="150" r="12" fill={ink} />
  </>,
  "cooking": <>
    <rect width="320" height="200" fill="#f1ece0" /><rect y="120" width="320" height="80" fill="#cfd6dc" /><rect x="190" y="30" width="100" height="44" rx="4" fill="#f7f3ea" stroke="#b9b2a0" strokeWidth="2" />
    <rect x="130" y="108" width="150" height="14" fill="#9aa5ad" /><rect x="136" y="122" width="138" height="78" fill="#7c8890" />
    <rect x="170" y="86" width="44" height="22" rx="3" fill="#47525b" /><rect x="164" y="82" width="56" height="6" rx="3" fill="#47525b" />
    <path d="M180 70c-6-8 6-12 0-20M194 70c-6-8 6-12 0-20M208 70c-6-8 6-12 0-20" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" />
    <Person x={110} y={190} shirt="#3566a8" arm="forward" />
  </>,
  "bike-park": <>
    <rect width="320" height="200" fill="#cdeaf7" /><Ground y="140" color="#8bc47a" /><Tree x={50} y={146} /><Tree x={270} y={140} />
    <circle cx="150" cy="150" r="22" fill="none" stroke={ink} strokeWidth="4" /><circle cx="224" cy="150" r="22" fill="none" stroke={ink} strokeWidth="4" />
    <path d="M150 150l28-34h28l18 34M178 116l-10-12h-12M206 116l-6-14" fill="none" stroke="#d2493f" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    <Person x={188} y={146} shirt="#f2b84b" hair="#3b2a20" pose="sit" arm="forward" />
  </>,
  "office-laptop": <>
    <rect width="320" height="200" fill="#e5eaf0" /><rect x="214" y="26" width="76" height="54" rx="3" fill="#fff" stroke="#9aa5ad" strokeWidth="3" /><path d="M222 66l14-14 12 8 14-18 18 20" fill="none" stroke="#3566a8" strokeWidth="3" />
    <Ground y="150" color="#c9b9a0" /><Table x={80} y={112} w={140} />
    <rect x="130" y="92" width="48" height="4" rx="2" fill="#6b7580" /><rect x="136" y="64" width="40" height="30" rx="3" fill="#47525b" /><rect x="140" y="68" width="32" height="22" fill="#9fd3f5" />
    <Person x={110} y={150} shirt="#3566a8" pose="sit" arm="forward" /><Person x={232} y={156} shirt="#c0506a" hair="#2b1d16" arm="forward" flip />
  </>,
  "shop-cart": <>
    <rect width="320" height="200" fill="#f6f0e4" /><Ground y="150" color="#d8d0be" />
    {[30, 70].map(y => <rect key={y} x="12" y={y} width="150" height="8" fill="#8a7a62" />)}
    {[18, 44, 70, 96, 122].map((x, i) => <rect key={x} x={x} y={44} width="18" height="26" rx="2" fill={["#e05252", "#3566a8", "#f2b84b", "#4f9a55", "#8a5ac0"][i]} />)}
    {[22, 50, 78, 106, 132].map((x, i) => <rect key={x} x={x} y={4} width="22" height="26" rx="2" fill={["#3566a8", "#f2b84b", "#e05252", "#4f9a55", "#c0506a"][i]} />)}
    <Person x={190} y={156} shirt="#d3873a" hair="#2b1d16" arm="forward" />
    <path d="M214 98h14l8 28h40l8-34" fill="none" stroke="#6b7580" strokeWidth="4" strokeLinejoin="round" /><rect x="234" y="104" width="52" height="22" fill="#9aa5ad" opacity="0.6" />
    <circle cx="242" cy="140" r="6" fill={ink} /><circle cx="280" cy="140" r="6" fill={ink} /><rect x="236" y="104" width="12" height="12" fill="#e05252" /><rect x="252" y="108" width="12" height="8" fill="#f2b84b" />
  </>,
  "rain-umbrella": <>
    <rect width="320" height="200" fill="#9fb2c2" /><Ground y="150" color="#6f7a85" /><rect y="176" width="320" height="4" fill="#8794a0" />
    {[30, 70, 110, 150, 190, 230, 270, 300].map((x, i) => <line key={x} x1={x} y1={10 + (i % 3) * 18} x2={x - 6} y2={26 + (i % 3) * 18} stroke="#e8f1f8" strokeWidth="2" strokeLinecap="round" />)}
    {[50, 130, 210, 280].map((x, i) => <line key={x} x1={x} y1={70 + (i % 2) * 20} x2={x - 6} y2={86 + (i % 2) * 20} stroke="#e8f1f8" strokeWidth="2" strokeLinecap="round" />)}
    <Person x={165} y={160} shirt="#2f6fb0" pose="walk" arm="up" />
    <path d="M120 78a46 46 0 0 1 92 0z" fill="#d3493f" /><line x1="166" y1="78" x2="185" y2="86" stroke={ink} strokeWidth="3" />
    <ellipse cx="190" cy="170" rx="30" ry="4" fill="#7e8c99" />
  </>,
  "library-shelf": <>
    <rect width="320" height="200" fill="#eadfc9" /><Ground y="160" color="#b99a6e" />
    <rect x="150" y="14" width="150" height="148" fill="#8a5a3b" />
    {[34, 70, 106, 142].map(y => <rect key={y} x="156" y={y} width="138" height="6" fill="#6b4329" />)}
    {[0, 1, 2, 3].map(row => Array.from({ length: 9 }, (_, i) => <rect key={`${row}-${i}`} x={160 + i * 15} y={row * 36 + 18 - (i % 3) * 3} width="11" height={16 + (i % 3) * 3} fill={["#3566a8", "#e05252", "#4f9a55", "#f2b84b", "#8a5ac0", "#d3873a"][(i + row * 2) % 6]} />))}
    <Person x={110} y={170} shirt="#3b8f7a" arm="up" hair="#3b2a20" />
    <Book x={126} y={86} color="#e05252" />
  </>,
  "carrying-box": <>
    <rect width="320" height="200" fill="#e7ebe4" /><Ground y="150" color="#c4b9a4" /><rect x="244" y="60" width="50" height="90" fill="#c9d6dc" stroke="#8a97a0" strokeWidth="3" />
    <Person x={105} y={158} shirt="#2f6fb0" pose="walk" arm="forward" /><Person x={205} y={158} shirt="#d3873a" hair="#2b1d16" pose="walk" arm="forward" flip />
    <Box x={128} y={98} w={52} h={40} />
  </>,
  "meeting-board": <>
    <rect width="320" height="200" fill="#eef0f3" /><Ground y="150" color="#cbbfae" />
    <rect x="200" y="22" width="100" height="62" fill="#fff" stroke="#8a97a0" strokeWidth="4" /><path d="M210 40h50M210 54h72M210 68h40" stroke="#3566a8" strokeWidth="3" strokeLinecap="round" />
    <Table x={40} y={112} w={150} />
    <Person x={62} y={150} shirt="#c0506a" hair="#2b1d16" pose="sit" arm="forward" /><Person x={112} y={150} shirt="#3566a8" pose="sit" arm="down" /><Person x={162} y={150} shirt="#4f9a55" hair="#6b4329" pose="sit" arm="forward" flip />
    <Person x={250} y={160} shirt="#d3873a" arm="up" flip />
  </>,
  "train-platform": <>
    <rect width="320" height="200" fill="#cfe0ee" /><rect y="140" width="320" height="60" fill="#a9adb2" /><rect y="150" width="320" height="5" fill="#e8d86a" />
    <rect x="130" y="52" width="190" height="82" rx="10" fill="#3566a8" />{[142, 180, 218, 256, 292].map(x => <rect key={x} x={x} y="64" width="26" height="26" rx="3" fill="#dff0fb" />)}<rect x="130" y="104" width="190" height="6" fill="#f2b84b" />
    <circle cx="170" cy="138" r="8" fill={ink} /><circle cx="270" cy="138" r="8" fill={ink} />
    <Person x={40} y={176} shirt="#c0506a" hair="#2b1d16" /><Person x={78} y={176} shirt="#3b8f7a" /><Person x={108} y={176} shirt="#d3873a" hair="#6b4329" />
  </>,
  "watering-plants": <>
    <rect width="320" height="200" fill="#d6ecf6" /><Ground y="140" color="#7fba6e" /><rect x="30" y="112" width="260" height="8" fill="#8a5a3b" />
    {[60, 120, 190, 250].map((x, i) => <g key={x}><rect x={x - 12} y="120" width="24" height="22" rx="3" fill="#c87449" /><path d={`M${x} 120v-${22 + (i % 2) * 8}`} stroke="#3f8a4d" strokeWidth="4" />{[-12, 12].map(dx => <ellipse key={dx} cx={x + dx} cy={96 - (i % 2) * 8} rx="11" ry="6" fill="#4f9a55" />)}<circle cx={x} cy={88 - (i % 2) * 8} r="6" fill={["#e05252", "#f2b84b", "#c0506a", "#8a5ac0"][i]} /></g>)}
    <Person x={150} y={176} shirt="#d3873a" hair="#2b1d16" arm="forward" />
    <path d="M182 128h22l-4 16h-14z" fill="#3566a8" /><path d="M204 132l16-10" stroke="#3566a8" strokeWidth="4" strokeLinecap="round" />
    {[0, 1, 2].map(i => <line key={i} x1={222 + i * 6} y1={124 + i * 3} x2={226 + i * 6} y2={140 + i * 3} stroke="#7fb8e0" strokeWidth="2" strokeLinecap="round" />)}
  </>,
};

export const photoSceneIds = Object.keys(scenes);

/** An original illustration for a Part 1 item. It is decorative until the answer is checked, so it has no spoiling description. */
export function PhotoScene({ scene, label, className }: { scene: string; label: string; className?: string }) {
  return <svg className={className} viewBox="0 0 320 200" role="img" aria-label={label} width="100%" style={{ maxWidth: 480, borderRadius: 12, display: "block" }}>
    {scenes[scene] ?? <rect width="320" height="200" fill="#ddd" />}
  </svg>;
}
