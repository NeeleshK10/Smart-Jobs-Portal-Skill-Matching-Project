import mongoose from "mongoose";
import dotenv from "dotenv";
import Company from "../models/Company.js";
import Skill from "../models/Skill.js";
import Job from "../models/Job.js";

dotenv.config();

const IT_COMPANIES = [
  { name: "Accenture", logo: "🅰", location: "Bengaluru", openJobs: 412, type: "IT" },
  { name: "Adobe", logo: "🅰", location: "Noida", openJobs: 87, type: "IT" },
  { name: "Amazon", logo: "🛒", location: "Hyderabad", openJobs: 538, type: "IT" },
  { name: "Apple", logo: "🍎", location: "Bengaluru", openJobs: 64, type: "IT" },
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
];

const NON_IT_COMPANIES = [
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
];

const TECH_SKILLS = [
  { name: "Angular", icon: "🅰", roles: ["Frontend Dev", "UI Engineer"], demand: 72, category: "Technical" },
  { name: "AWS", icon: "☁", roles: ["Cloud Engineer", "DevOps"], demand: 94, category: "Technical" },
  { name: "Bootstrap", icon: "🅱", roles: ["Frontend Dev"], demand: 55, category: "Technical" },
  { name: "C", icon: "🔵", roles: ["Embedded Dev", "Systems"], demand: 48, category: "Technical" },
  { name: "C++", icon: "➕", roles: ["Game Dev", "Systems"], demand: 60, category: "Technical" },
  { name: "CSS", icon: "🎨", roles: ["Frontend Dev", "UI Dev"], demand: 88, category: "Technical" },
  { name: "Django", icon: "🟢", roles: ["Backend Dev"], demand: 66, category: "Technical" },
  { name: "Docker", icon: "🐳", roles: ["DevOps", "SRE"], demand: 82, category: "Technical" },
  { name: "Express.js", icon: "⚡", roles: ["Backend Dev"], demand: 71, category: "Technical" },
  { name: "Firebase", icon: "🔥", roles: ["Mobile Dev", "Full Stack"], demand: 64, category: "Technical" },
  { name: "Flutter", icon: "🦋", roles: ["Mobile Dev"], demand: 68, category: "Technical" },
  { name: "Git", icon: "🌿", roles: ["All Engineers"], demand: 96, category: "Technical" },
  { name: "HTML", icon: "📄", roles: ["Frontend Dev"], demand: 90, category: "Technical" },
  { name: "Java", icon: "☕", roles: ["Backend Dev", "Android"], demand: 86, category: "Technical" },
  { name: "JavaScript", icon: "🟨", roles: ["Frontend Dev", "Full Stack"], demand: 95, category: "Technical" },
  { name: "Kubernetes", icon: "⎈", roles: ["DevOps", "Platform Eng"], demand: 80, category: "Technical" },
  { name: "MongoDB", icon: "🍃", roles: ["Backend Dev"], demand: 70, category: "Technical" },
  { name: "MySQL", icon: "🐬", roles: ["DBA", "Backend Dev"], demand: 78, category: "Technical" },
  { name: "Next.js", icon: "▲", roles: ["Frontend Dev", "Full Stack"], demand: 84, category: "Technical" },
  { name: "Node.js", icon: "🟩", roles: ["Backend Dev", "Full Stack"], demand: 87, category: "Technical" },
  { name: "Python", icon: "🐍", roles: ["AI/ML", "Data Science"], demand: 93, category: "Technical" },
  { name: "React", icon: "⚛", roles: ["Frontend Dev", "Full Stack"], demand: 96, category: "Technical" },
  { name: "Spring Boot", icon: "🌱", roles: ["Backend Dev"], demand: 74, category: "Technical" },
  { name: "SQL", icon: "🗄", roles: ["Data Analyst", "Backend"], demand: 89, category: "Technical" },
  { name: "Tailwind CSS", icon: "💨", roles: ["Frontend Dev"], demand: 76, category: "Technical" },
  { name: "TypeScript", icon: "🟦", roles: ["Full Stack", "Frontend"], demand: 90, category: "Technical" },
  { name: "Vue.js", icon: "💚", roles: ["Frontend Dev"], demand: 58, category: "Technical" },
];

const NON_TECH_SKILLS = [
  { name: "Communication", icon: "💬", roles: ["HR", "Sales", "Management"], demand: 92, category: "Non-Technical" },
  { name: "Customer Handling", icon: "🤝", roles: ["Support", "Sales"], demand: 78, category: "Non-Technical" },
  { name: "Leadership", icon: "👑", roles: ["Management"], demand: 84, category: "Non-Technical" },
  { name: "Negotiation", icon: "⚖", roles: ["Sales", "Procurement"], demand: 70, category: "Non-Technical" },
  { name: "Presentation Skills", icon: "📊", roles: ["Marketing", "Sales"], demand: 74, category: "Non-Technical" },
  { name: "Problem Solving", icon: "🧩", roles: ["All Roles"], demand: 89, category: "Non-Technical" },
  { name: "Project Management", icon: "📋", roles: ["PM", "Operations"], demand: 81, category: "Non-Technical" },
  { name: "Sales Skills", icon: "💰", roles: ["Sales", "BD"], demand: 76, category: "Non-Technical" },
  { name: "Teamwork", icon: "👥", roles: ["All Roles"], demand: 88, category: "Non-Technical" },
  { name: "Time Management", icon: "⏱", roles: ["All Roles"], demand: 80, category: "Non-Technical" },
];

const JOBS = [
  { title: "Senior React Engineer", company: "Google", location: "Bengaluru", type: "Full-time", salary: "₹38–55 LPA", skills: ["React", "TypeScript", "Next.js"], category: "Frontend Development", experienceRequired: "5-8 years", description: "Design and build premium responsive user interfaces for global search services. Ensure performance and state optimization." },
  { title: "Cloud DevOps Engineer", company: "Microsoft", location: "Hyderabad", type: "Full-time", salary: "₹28–42 LPA", skills: ["AWS", "Kubernetes", "Docker"], category: "DevOps", experienceRequired: "3-5 years", description: "Build scalable cloud infrastructure and CI/CD deployment pipelines on Azure/AWS. Secure virtual instances and setup logging." },
  { title: "Full Stack Developer", company: "Infosys", location: "Pune", type: "Full-time", salary: "₹12–22 LPA", skills: ["Node.js", "React", "MongoDB"], category: "Full Stack Development", experienceRequired: "2-4 years", description: "Maintain core features and integrate secure business portals. Handle database modeling, route setups and UI features." },
  { title: "ML Engineer", company: "Amazon", location: "Bengaluru", type: "Full-time", salary: "₹32–48 LPA", skills: ["Python", "AWS", "SQL"], category: "AI/ML", experienceRequired: "3-6 years", description: "Train neural networks and scale large language model pipelines. Build semantic indexes, vectorized database queries, and retrieval algorithms." },
  { title: "Backend Engineer", company: "Zoho", location: "Chennai", type: "Full-time", salary: "₹14–24 LPA", skills: ["Java", "Spring Boot", "MySQL"], category: "Backend Development", experienceRequired: "2-5 years", description: "Design fast API schemas and multi-tenant databases. Optimize search indices and transaction execution processes." },
  { title: "UI/UX Designer", company: "Adobe", location: "Noida", type: "Full-time", salary: "₹18–30 LPA", skills: ["Figma", "CSS"], category: "UI/UX", experienceRequired: "2-5 years", description: "Create harmonious user journeys, color palettes, and glassmorphic designs. Conduct user research and visual testing." },
  { title: "Mobile App Developer", company: "Paytm", location: "Noida", type: "Full-time", salary: "₹16–26 LPA", skills: ["Flutter", "Firebase"], category: "Mobile Development", experienceRequired: "1-3 years", description: "Design high performance cross-platform mobile apps. Optimize background tasks and integrate secure payment routes." },
  { title: "Data Scientist", company: "Salesforce", location: "Hyderabad", type: "Full-time", salary: "₹26–40 LPA", skills: ["Python", "SQL"], category: "Data Science", experienceRequired: "3-5 years", description: "Perform statistical queries and predictive user analytics. Produce executive charts, trending summaries, and growth statistics." },
  { title: "Marketing Manager", company: "Hindustan Unilever", location: "Mumbai", type: "Full-time", salary: "₹20–32 LPA", skills: ["Communication", "Leadership"], category: "Marketing", experienceRequired: "4-6 years", description: "Lead FMCG marketing plans and run brand awareness campaigns. Coordinate with sales leads and manage timeline budgets." },
  { title: "Relationship Manager", company: "HDFC", location: "Mumbai", type: "Full-time", salary: "₹8–14 LPA", skills: ["Sales Skills", "Negotiation"], category: "Finance", experienceRequired: "1-3 years", description: "Retain high network value clients and advice banking schemes. Draft loans, check eligibility and process accounts." },
  { title: "Operations Lead", company: "Zomato", location: "Gurgaon", type: "Full-time", salary: "₹15–25 LPA", skills: ["Project Management", "Leadership"], category: "Operations", experienceRequired: "3-5 years", description: "Coordinate delivery hubs, optimize logistics speed, and handle merchant accounts. Ensure customer support readiness." },
  { title: "Sales Executive", company: "Airtel", location: "Delhi", type: "Full-time", salary: "₹6–10 LPA", skills: ["Sales Skills", "Communication"], category: "Sales", experienceRequired: "0-2 years", description: "Onboard corporate telecommunication packages. Reach monthly signup quotas, draft proposals, and conduct cold outreach." },
];

const seedData = async () => {
  const mongoUri = process.env.MONGO_URI || "mongodb://localhost:27017/smartjobs";
  
  try {
    console.log("[SEEDER] Connecting to database...");
    await mongoose.connect(mongoUri);
    console.log("[SEEDER] Connected to MongoDB");

    // 1. Seed Companies
    console.log("[SEEDER] Clearing old Companies data...");
    await Company.deleteMany({});
    const allCompanies = [...IT_COMPANIES, ...NON_IT_COMPANIES];
    await Company.insertMany(allCompanies);
    console.log(`[SEEDER] Successfully seeded ${allCompanies.length} Companies`);

    // 2. Seed Skills
    console.log("[SEEDER] Clearing old Skills data...");
    await Skill.deleteMany({});
    const allSkills = [...TECH_SKILLS, ...NON_TECH_SKILLS];
    await Skill.insertMany(allSkills);
    console.log(`[SEEDER] Successfully seeded ${allSkills.length} Skills`);

    // 3. Seed Jobs
    console.log("[SEEDER] Clearing old Jobs data...");
    await Job.deleteMany({});
    await Job.insertMany(JOBS);
    console.log(`[SEEDER] Successfully seeded ${JOBS.length} Jobs`);

    console.log("[SEEDER] Seeding complete! Database is populated with production-ready dataset.");
    process.exit(0);
  } catch (error) {
    console.error("[SEEDER] Critical error during database seeding:", error);
    process.exit(1);
  }
};

seedData();
