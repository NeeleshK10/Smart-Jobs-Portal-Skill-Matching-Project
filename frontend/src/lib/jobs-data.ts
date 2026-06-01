export type Company = {
  name: string;
  logo: string; // single emoji or letter fallback
  location: string;
  openJobs: number;
  type: "IT" | "Non-IT";
  industry?: string;
};

export type Skill = {
  name: string;
  icon: string;
  roles: string[];
  demand: number; // 0-100
  type: "Technical" | "Non-Technical";
};

export type Job = {
  title: string;
  company: string;
  location: string;
  type: string;
  salary: string;
  skills: string[];
  posted: string;
};

export const TECH_CATEGORIES = [
  "Frontend Development", "Backend Development", "Full Stack Development", "AI/ML",
  "Data Science", "Cloud Computing", "Cybersecurity", "DevOps", "Mobile Development",
  "UI/UX", "Software Testing", "Blockchain", "IoT", "Database Administration",
];

export const NON_TECH_CATEGORIES = [
  "HR", "Marketing", "Sales", "Finance", "Operations", "Customer Support",
  "Business Analyst", "Management", "Content Writing", "Recruitment", "Administration",
];

export const LOCATIONS = [
  "Ahmedabad", "Bengaluru", "Bhubaneswar", "Chandigarh", "Chennai", "Coimbatore",
  "Delhi", "Gurgaon", "Hyderabad", "Jaipur", "Kochi", "Kolkata", "Mumbai", "Mysore",
  "Navi Mumbai", "Noida", "Pune", "Surat", "Thiruvananthapuram", "Vadodara", "Visakhapatnam",
].sort();

export const IT_COMPANIES: Company[] = ([
  { name: "Accenture", logo: "🅰", location: "Bengaluru", openJobs: 412, type: "IT" },
  { name: "Adobe", logo: "🅰", location: "Noida", openJobs: 87, type: "IT" },
  { name: "Amazon", logo: "🛒", location: "Hyderabad", openJobs: 538, type: "IT" },
  { name: "Apple", logo: "", location: "Bengaluru", openJobs: 64, type: "IT" },
  { name: "Capgemini", logo: "🔷", location: "Pune", openJobs: 321, type: "IT" },
  { name: "Cognizant", logo: "🔺", location: "Chennai", openJobs: 298, type: "IT" },
  { name: "Deloitte", logo: "🟢", location: "Mumbai", openJobs: 176, type: "IT" },
  { name: "Google", logo: "🔵", location: "Bengaluru", openJobs: 142, type: "IT" },
  { name: "HCL", logo: "🟣", location: "Noida", openJobs: 256, type: "IT" },
  { name: "IBM", logo: "🔷", location: "Bengaluru", openJobs: 211, type: "IT" },
  { name: "Infosys", logo: "🔵", location: "Bengaluru", openJobs: 489, type: "IT" },
  { name: "Intel", logo: "🟦", location: "Bengaluru", openJobs: 73, type: "IT" },
  { name: "Microsoft", logo: "🪟", location: "Hyderabad", openJobs: 198, type: "IT" },
  { name: "Oracle", logo: "🔴", location: "Bengaluru", openJobs: 124, type: "IT" },
  { name: "Paytm", logo: "💳", location: "Noida", openJobs: 92, type: "IT" },
  { name: "Salesforce", logo: "☁", location: "Hyderabad", openJobs: 108, type: "IT" },
  { name: "SAP", logo: "🟦", location: "Bengaluru", openJobs: 87, type: "IT" },
  { name: "TCS", logo: "🅃", location: "Mumbai", openJobs: 612, type: "IT" },
  { name: "Tech Mahindra", logo: "🔴", location: "Pune", openJobs: 187, type: "IT" },
  { name: "Wipro", logo: "🟢", location: "Bengaluru", openJobs: 354, type: "IT" },
  { name: "Zoho", logo: "🟧", location: "Chennai", openJobs: 96, type: "IT" },
] as Company[]).sort((a, b) => a.name.localeCompare(b.name));

export const NON_IT_COMPANIES: Company[] = ([
  { name: "Airtel", logo: "📶", location: "Gurgaon", openJobs: 88, type: "Non-IT", industry: "Telecom" },
  { name: "Asian Paints", logo: "🎨", location: "Mumbai", openJobs: 41, type: "Non-IT", industry: "Manufacturing" },
  { name: "Britannia", logo: "🍪", location: "Bengaluru", openJobs: 36, type: "Non-IT", industry: "FMCG" },
  { name: "Dabur", logo: "🌿", location: "Delhi", openJobs: 29, type: "Non-IT", industry: "FMCG" },
  { name: "HDFC", logo: "🏦", location: "Mumbai", openJobs: 154, type: "Non-IT", industry: "Banking" },
  { name: "Hindustan Unilever", logo: "🧴", location: "Mumbai", openJobs: 72, type: "Non-IT", industry: "FMCG" },
  { name: "ICICI", logo: "🏛", location: "Mumbai", openJobs: 137, type: "Non-IT", industry: "Banking" },
  { name: "ITC", logo: "🌾", location: "Kolkata", openJobs: 64, type: "Non-IT", industry: "Conglomerate" },
  { name: "Reliance", logo: "💎", location: "Mumbai", openJobs: 246, type: "Non-IT", industry: "Conglomerate" },
  { name: "Tata Motors", logo: "🚗", location: "Pune", openJobs: 118, type: "Non-IT", industry: "Automotive" },
  { name: "TVS", logo: "🏍", location: "Chennai", openJobs: 53, type: "Non-IT", industry: "Automotive" },
  { name: "Zomato", logo: "🍽", location: "Gurgaon", openJobs: 81, type: "Non-IT", industry: "Food Tech" },
] as Company[]).sort((a, b) => a.name.localeCompare(b.name));

export const TECH_SKILLS: Skill[] = [
  ["Angular", "🅰", ["Frontend Dev", "UI Engineer"], 72],
  ["AWS", "☁", ["Cloud Engineer", "DevOps"], 94],
  ["Bootstrap", "🅱", ["Frontend Dev"], 55],
  ["C", "🔵", ["Embedded Dev", "Systems"], 48],
  ["C++", "➕", ["Game Dev", "Systems"], 60],
  ["CSS", "🎨", ["Frontend Dev", "UI Dev"], 88],
  ["Django", "🟢", ["Backend Dev"], 66],
  ["Docker", "🐳", ["DevOps", "SRE"], 82],
  ["Express.js", "⚡", ["Backend Dev"], 71],
  ["Firebase", "🔥", ["Mobile Dev", "Full Stack"], 64],
  ["Flutter", "🦋", ["Mobile Dev"], 68],
  ["Git", "🌿", ["All Engineers"], 96],
  ["HTML", "📄", ["Frontend Dev"], 90],
  ["Java", "☕", ["Backend Dev", "Android"], 86],
  ["JavaScript", "🟨", ["Frontend Dev", "Full Stack"], 95],
  ["Kubernetes", "⎈", ["DevOps", "Platform Eng"], 80],
  ["MongoDB", "🍃", ["Backend Dev"], 70],
  ["MySQL", "🐬", ["DBA", "Backend Dev"], 78],
  ["Next.js", "▲", ["Frontend Dev", "Full Stack"], 84],
  ["Node.js", "🟩", ["Backend Dev", "Full Stack"], 87],
  ["Python", "🐍", ["AI/ML", "Data Science"], 93],
  ["React", "⚛", ["Frontend Dev", "Full Stack"], 96],
  ["Spring Boot", "🌱", ["Backend Dev"], 74],
  ["SQL", "🗄", ["Data Analyst", "Backend"], 89],
  ["Tailwind CSS", "💨", ["Frontend Dev"], 76],
  ["TypeScript", "🟦", ["Full Stack", "Frontend"], 90],
  ["Vue.js", "💚", ["Frontend Dev"], 58],
].map(([name, icon, roles, demand]) => ({
  name: name as string, icon: icon as string, roles: roles as string[],
  demand: demand as number, type: "Technical" as const,
})).sort((a, b) => a.name.localeCompare(b.name));

export const NON_TECH_SKILLS: Skill[] = [
  ["Communication", "💬", ["HR", "Sales", "Management"], 92],
  ["Customer Handling", "🤝", ["Support", "Sales"], 78],
  ["Leadership", "👑", ["Management"], 84],
  ["Negotiation", "⚖", ["Sales", "Procurement"], 70],
  ["Presentation Skills", "📊", ["Marketing", "Sales"], 74],
  ["Problem Solving", "🧩", ["All Roles"], 89],
  ["Project Management", "📋", ["PM", "Operations"], 81],
  ["Sales Skills", "💰", ["Sales", "BD"], 76],
  ["Teamwork", "👥", ["All Roles"], 88],
  ["Time Management", "⏱", ["All Roles"], 80],
].map(([name, icon, roles, demand]) => ({
  name: name as string, icon: icon as string, roles: roles as string[],
  demand: demand as number, type: "Non-Technical" as const,
}));

export const JOBS: Job[] = [
  { title: "Senior React Engineer", company: "Google", location: "Bengaluru", type: "Full-time", salary: "₹38–55 LPA", skills: ["React", "TypeScript", "Next.js"], posted: "2d" },
  { title: "Cloud DevOps Engineer", company: "Microsoft", location: "Hyderabad", type: "Full-time", salary: "₹28–42 LPA", skills: ["AWS", "Kubernetes", "Docker"], posted: "1d" },
  { title: "Full Stack Developer", company: "Infosys", location: "Pune", type: "Full-time", salary: "₹12–22 LPA", skills: ["Node.js", "React", "MongoDB"], posted: "3d" },
  { title: "ML Engineer", company: "Amazon", location: "Bengaluru", type: "Full-time", salary: "₹32–48 LPA", skills: ["Python", "AWS", "SQL"], posted: "5h" },
  { title: "Backend Engineer", company: "Zoho", location: "Chennai", type: "Full-time", salary: "₹14–24 LPA", skills: ["Java", "Spring Boot", "MySQL"], posted: "1w" },
  { title: "UI/UX Designer", company: "Adobe", location: "Noida", type: "Full-time", salary: "₹18–30 LPA", skills: ["Figma", "CSS"], posted: "4d" },
  { title: "Mobile App Developer", company: "Paytm", location: "Noida", type: "Full-time", salary: "₹16–26 LPA", skills: ["Flutter", "Firebase"], posted: "2d" },
  { title: "Data Scientist", company: "Salesforce", location: "Hyderabad", type: "Full-time", salary: "₹26–40 LPA", skills: ["Python", "SQL"], posted: "6d" },
  { title: "Marketing Manager", company: "Hindustan Unilever", location: "Mumbai", type: "Full-time", salary: "₹20–32 LPA", skills: ["Communication", "Leadership"], posted: "3d" },
  { title: "Relationship Manager", company: "HDFC", location: "Mumbai", type: "Full-time", salary: "₹8–14 LPA", skills: ["Sales Skills", "Negotiation"], posted: "1d" },
  { title: "Operations Lead", company: "Zomato", location: "Gurgaon", type: "Full-time", salary: "₹15–25 LPA", skills: ["Project Management", "Leadership"], posted: "4d" },
  { title: "Sales Executive", company: "Airtel", location: "Delhi", type: "Full-time", salary: "₹6–10 LPA", skills: ["Sales Skills", "Communication"], posted: "2d" },
];
