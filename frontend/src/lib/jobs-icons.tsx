import type { ComponentType, SVGProps } from "react";
import {
  SiAccenture, SiApple, SiCognizant,
  SiGoogle, SiHcl, SiInfosys, SiIntel, SiPaytm, SiSalesforce,
  SiSap, SiTcs, SiMahindra, SiWipro, SiZoho,
  SiAirtel, SiHdfcbank, SiIcicibank, SiZomato,
  SiAngular, SiBootstrap, SiC, SiCplusplus, SiCss,
  SiDjango, SiDocker, SiExpress, SiFirebase, SiFlutter, SiGit, SiHtml5,
  SiKubernetes, SiMongodb, SiMysql, SiNextdotjs, SiNodedotjs, SiPython,
  SiReact, SiSpring, SiTailwindcss, SiTypescript, SiVuedotjs,
} from "react-icons/si";
import {
  FaJava, FaJsSquare, FaDatabase, FaWindows, FaBuilding, FaIndustry, FaCookieBite,
  FaLeaf, FaGem, FaComments, FaHandshake, FaCrown, FaBalanceScale,
  FaChartBar, FaPuzzlePiece, FaClipboardList, FaDollarSign, FaUsers, FaClock,
  FaAmazon, FaAws,
} from "react-icons/fa";
import { TbBrandOpera, TbBriefcase, TbCar } from "react-icons/tb";

type Icon = ComponentType<SVGProps<SVGSVGElement>>;

const COMPANY: Record<string, { Icon: Icon; color: string }> = {
  Accenture: { Icon: SiAccenture, color: "#A100FF" },
  Adobe: { Icon: TbBriefcase, color: "#FF0000" },
  Amazon: { Icon: FaAmazon, color: "#FF9900" },
  Apple: { Icon: SiApple, color: "#FFFFFF" },
  Capgemini: { Icon: TbBriefcase, color: "#0070AD" },
  Cognizant: { Icon: SiCognizant, color: "#1A5DAB" },
  Deloitte: { Icon: TbBriefcase, color: "#86BC25" },
  Google: { Icon: SiGoogle, color: "#4285F4" },
  HCL: { Icon: SiHcl, color: "#006BB6" },
  IBM: { Icon: TbBriefcase, color: "#1F70C1" },
  Infosys: { Icon: SiInfosys, color: "#007CC3" },
  Intel: { Icon: SiIntel, color: "#0071C5" },
  Microsoft: { Icon: FaWindows, color: "#00A4EF" },
  Oracle: { Icon: TbBrandOpera, color: "#F80000" },
  Paytm: { Icon: SiPaytm, color: "#00BAF2" },
  Salesforce: { Icon: SiSalesforce, color: "#00A1E0" },
  SAP: { Icon: SiSap, color: "#0FAAFF" },
  TCS: { Icon: SiTcs, color: "#EE3124" },
  "Tech Mahindra": { Icon: SiMahindra, color: "#E31837" },
  Wipro: { Icon: SiWipro, color: "#341C53" },
  Zoho: { Icon: SiZoho, color: "#E42527" },

  Airtel: { Icon: SiAirtel, color: "#E40000" },
  "Asian Paints": { Icon: FaIndustry, color: "#EF2C2D" },
  Britannia: { Icon: FaCookieBite, color: "#E8B647" },
  Dabur: { Icon: FaLeaf, color: "#5BA84A" },
  HDFC: { Icon: SiHdfcbank, color: "#004C8F" },
  "Hindustan Unilever": { Icon: FaIndustry, color: "#1F36C7" },
  ICICI: { Icon: SiIcicibank, color: "#F37920" },
  ITC: { Icon: FaBuilding, color: "#C8A951" },
  Reliance: { Icon: FaGem, color: "#0066B3" },
  "Tata Motors": { Icon: TbCar, color: "#1E5BAA" },
  TVS: { Icon: FaIndustry, color: "#00529B" },
  Zomato: { Icon: SiZomato, color: "#E23744" },
};

const SKILL: Record<string, { Icon: Icon; color: string }> = {
  Angular: { Icon: SiAngular, color: "#DD0031" },
  AWS: { Icon: FaAws, color: "#FF9900" },
  Bootstrap: { Icon: SiBootstrap, color: "#7952B3" },
  C: { Icon: SiC, color: "#A8B9CC" },
  "C++": { Icon: SiCplusplus, color: "#00599C" },
  CSS: { Icon: SiCss, color: "#1572B6" },
  Django: { Icon: SiDjango, color: "#092E20" },
  Docker: { Icon: SiDocker, color: "#2496ED" },
  "Express.js": { Icon: SiExpress, color: "#FFFFFF" },
  Firebase: { Icon: SiFirebase, color: "#FFCA28" },
  Flutter: { Icon: SiFlutter, color: "#02569B" },
  Git: { Icon: SiGit, color: "#F05032" },
  HTML: { Icon: SiHtml5, color: "#E34F26" },
  Java: { Icon: FaJava, color: "#E76F00" },
  JavaScript: { Icon: FaJsSquare, color: "#F7DF1E" },
  Kubernetes: { Icon: SiKubernetes, color: "#326CE5" },
  MongoDB: { Icon: SiMongodb, color: "#47A248" },
  MySQL: { Icon: SiMysql, color: "#4479A1" },
  "Next.js": { Icon: SiNextdotjs, color: "#FFFFFF" },
  "Node.js": { Icon: SiNodedotjs, color: "#5FA04E" },
  Python: { Icon: SiPython, color: "#3776AB" },
  React: { Icon: SiReact, color: "#61DAFB" },
  "Spring Boot": { Icon: SiSpring, color: "#6DB33F" },
  SQL: { Icon: FaDatabase, color: "#00758F" },
  "Tailwind CSS": { Icon: SiTailwindcss, color: "#06B6D4" },
  TypeScript: { Icon: SiTypescript, color: "#3178C6" },
  "Vue.js": { Icon: SiVuedotjs, color: "#4FC08D" },

  Communication: { Icon: FaComments, color: "#A78BFA" },
  "Customer Handling": { Icon: FaHandshake, color: "#F472B6" },
  Leadership: { Icon: FaCrown, color: "#FBBF24" },
  Negotiation: { Icon: FaBalanceScale, color: "#60A5FA" },
  "Presentation Skills": { Icon: FaChartBar, color: "#34D399" },
  "Problem Solving": { Icon: FaPuzzlePiece, color: "#F87171" },
  "Project Management": { Icon: FaClipboardList, color: "#22D3EE" },
  "Sales Skills": { Icon: FaDollarSign, color: "#10B981" },
  Teamwork: { Icon: FaUsers, color: "#C084FC" },
  "Time Management": { Icon: FaClock, color: "#FB923C" },
};

export function CompanyIcon({ name, fallback, size = 24 }: { name: string; fallback?: string; size?: number }) {
  const e = COMPANY[name];
  if (!e) return <span style={{ fontSize: size }}>{fallback || name.charAt(0)}</span>;
  const { Icon, color } = e;
  return <Icon style={{ color, width: size, height: size }} aria-label={name} />;
}

export function SkillIcon({ name, fallback, size = 22 }: { name: string; fallback?: string; size?: number }) {
  const e = SKILL[name];
  if (!e) return <span style={{ fontSize: size }}>{fallback || name.charAt(0)}</span>;
  const { Icon, color } = e;
  return <Icon style={{ color, width: size, height: size }} aria-label={name} />;
}
