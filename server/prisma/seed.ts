import prisma from "../src/config/prisma.js";

const skills: Record<string, [name: string, category: string]> = {
  html: ["HTML", "Web Fundamentals"],
  css: ["CSS", "Web Fundamentals"],
  javascript: ["JavaScript", "Programming"],
  typescript: ["TypeScript", "Programming"],
  react: ["React", "Frontend"],
  "responsive-design": ["Responsive Design", "Frontend"],
  "web-accessibility": ["Web Accessibility", "Frontend"],
  nodejs: ["Node.js", "Backend"],
  express: ["Express.js", "Backend"],
  "rest-apis": ["REST API Design", "Backend"],
  sql: ["SQL", "Databases"],
  postgresql: ["PostgreSQL", "Databases"],
  authentication: ["Authentication & Security", "Backend"],
  git: ["Git", "Tools"],
  "problem-solving": ["Problem Solving", "Fundamentals"],
  "test-design": ["Test Case Design", "Quality"],
  "manual-testing": ["Manual Testing", "Quality"],
  "test-automation": ["Test Automation", "Quality"],
  "api-testing": ["API Testing", "Quality"],
  "bug-reporting": ["Bug Reporting", "Quality"],
  linux: ["Linux", "DevOps"],
  docker: ["Docker", "DevOps"],
  "ci-cd": ["CI/CD", "DevOps"],
  cloud: ["Cloud Platforms", "DevOps"],
  kubernetes: ["Kubernetes", "DevOps"],
  monitoring: ["Monitoring & Logging", "DevOps"],
  python: ["Python", "Programming"],
  excel: ["Excel / Spreadsheets", "Data"],
  statistics: ["Statistics", "Data"],
  "data-visualization": ["Data Visualization", "Data"],
  "data-cleaning": ["Data Cleaning", "Data"],
  "data-storytelling": ["Data Storytelling", "Data"],
};

// [skill slug, requiredLevel 0-4, importance 1-5]
type Req = [string, number, number];
const careers: { name: string; slug: string; description: string; reqs: Req[] }[] = [
  {
    name: "Frontend Developer",
    slug: "frontend-developer",
    description: "Builds the user-facing parts of web applications.",
    reqs: [["html", 4, 5], ["css", 4, 5], ["javascript", 4, 5], ["react", 3, 4], ["typescript", 3, 3], ["responsive-design", 3, 4], ["web-accessibility", 2, 3], ["git", 3, 3], ["rest-apis", 2, 2]],
  },
  {
    name: "Backend Developer",
    slug: "backend-developer",
    description: "Builds the servers, APIs and databases behind applications.",
    reqs: [["nodejs", 4, 5], ["express", 3, 4], ["rest-apis", 4, 5], ["sql", 4, 5], ["postgresql", 3, 4], ["authentication", 3, 4], ["typescript", 3, 3], ["git", 3, 3], ["docker", 2, 2], ["problem-solving", 3, 4]],
  },
  {
    name: "Full Stack Developer",
    slug: "full-stack-developer",
    description: "Works across both the frontend and backend of web applications.",
    reqs: [["html", 3, 3], ["css", 3, 3], ["javascript", 4, 5], ["typescript", 3, 4], ["react", 3, 4], ["nodejs", 3, 4], ["express", 3, 3], ["rest-apis", 3, 4], ["sql", 3, 4], ["authentication", 3, 3], ["git", 3, 3], ["docker", 2, 2]],
  },
  {
    name: "QA Engineer",
    slug: "qa-engineer",
    description: "Ensures software quality through manual and automated testing.",
    reqs: [["test-design", 4, 5], ["manual-testing", 4, 5], ["bug-reporting", 4, 4], ["test-automation", 3, 4], ["api-testing", 3, 4], ["javascript", 2, 3], ["sql", 2, 2], ["git", 2, 2], ["ci-cd", 2, 2], ["problem-solving", 3, 4]],
  },
  {
    name: "DevOps Engineer",
    slug: "devops-engineer",
    description: "Automates building, deploying and operating software reliably.",
    reqs: [["linux", 4, 5], ["git", 3, 3], ["docker", 4, 5], ["ci-cd", 4, 5], ["cloud", 3, 4], ["kubernetes", 3, 4], ["monitoring", 3, 4], ["python", 2, 3], ["problem-solving", 3, 3]],
  },
  {
    name: "Data Analyst",
    slug: "data-analyst",
    description: "Turns raw data into insights that support business decisions.",
    reqs: [["sql", 4, 5], ["excel", 4, 4], ["statistics", 3, 4], ["data-cleaning", 3, 4], ["data-visualization", 3, 5], ["python", 3, 3], ["data-storytelling", 3, 4], ["problem-solving", 3, 3]],
  },
];

async function main() {
  const skillIds = new Map<string, number>();
  for (const [slug, [name, category]] of Object.entries(skills)) {
    const s = await prisma.skill.upsert({ where: { slug }, update: { name, category }, create: { slug, name, category } });
    skillIds.set(slug, s.id);
  }

  for (const { reqs, ...career } of careers) {
    const c = await prisma.career.upsert({ where: { slug: career.slug }, update: career, create: career });
    for (const [slug, requiredLevel, importance] of reqs) {
      const skillId = skillIds.get(slug);
      if (skillId === undefined) throw new Error(`Unknown skill slug: ${slug}`);
      await prisma.careerSkill.upsert({
        where: { careerId_skillId: { careerId: c.id, skillId } },
        update: { requiredLevel, importance },
        create: { careerId: c.id, skillId, requiredLevel, importance },
      });
    }
  }
  console.log(`Seeded ${skillIds.size} skills, ${careers.length} careers`);
}

main().finally(() => prisma.$disconnect());
