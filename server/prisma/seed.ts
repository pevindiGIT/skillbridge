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

type ProjectSeed = {
  slug: string;
  title: string;
  description: string;
  difficulty: "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
  estimatedHours: number;
  careers: string[];
};

const projects: ProjectSeed[] = [
  { slug: "personal-portfolio", title: "Personal Portfolio", description: "Build a site that introduces you, shows your work and how to contact you.", difficulty: "BEGINNER", estimatedHours: 20, careers: ["frontend-developer", "full-stack-developer"] },
  { slug: "todo-list-app", title: "To-do List Application", description: "Create a task list where you can add, complete and delete tasks.", difficulty: "BEGINNER", estimatedHours: 15, careers: ["frontend-developer", "full-stack-developer"] },
  { slug: "weather-app", title: "Weather App", description: "Show the weather for any city by fetching data from a public weather API.", difficulty: "INTERMEDIATE", estimatedHours: 30, careers: ["frontend-developer", "full-stack-developer"] },
  { slug: "ecommerce-ui", title: "E-commerce UI", description: "Design a shop front with a product list, product page and cart.", difficulty: "INTERMEDIATE", estimatedHours: 50, careers: ["frontend-developer"] },
  { slug: "rest-api-notes", title: "Notes REST API", description: "Build a REST API with Express and PostgreSQL for creating and listing notes.", difficulty: "BEGINNER", estimatedHours: 25, careers: ["backend-developer", "full-stack-developer"] },
  { slug: "auth-service", title: "Authentication Service", description: "Add registration, login and JWT-protected routes to an API.", difficulty: "INTERMEDIATE", estimatedHours: 35, careers: ["backend-developer", "full-stack-developer"] },
  { slug: "blog-platform", title: "Full Stack Blog", description: "Build a blog with user accounts, posts and comments, from database to UI.", difficulty: "ADVANCED", estimatedHours: 80, careers: ["full-stack-developer"] },
  { slug: "test-plan", title: "Test Plan for a Web App", description: "Write test cases and bug reports for an existing web application.", difficulty: "BEGINNER", estimatedHours: 15, careers: ["qa-engineer"] },
  { slug: "e2e-suite", title: "End-to-end Test Suite", description: "Automate the main user flows of a web app with an end-to-end test tool.", difficulty: "INTERMEDIATE", estimatedHours: 40, careers: ["qa-engineer"] },
  { slug: "dockerize-app", title: "Dockerise an Application", description: "Package a web app and its database with Docker and Docker Compose.", difficulty: "BEGINNER", estimatedHours: 15, careers: ["devops-engineer", "backend-developer"] },
  { slug: "ci-pipeline", title: "CI/CD Pipeline", description: "Set up a pipeline that tests, builds and deploys a project on every push.", difficulty: "INTERMEDIATE", estimatedHours: 30, careers: ["devops-engineer"] },
  { slug: "sales-dashboard", title: "Sales Analysis Dashboard", description: "Clean a sales dataset with SQL and Python, then present the findings in a dashboard.", difficulty: "INTERMEDIATE", estimatedHours: 40, careers: ["data-analyst"] },
  { slug: "sql-practice", title: "SQL Query Practice", description: "Answer business questions from a sample database using joins and aggregates.", difficulty: "BEGINNER", estimatedHours: 12, careers: ["data-analyst", "backend-developer"] },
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

  for (const { careers: careerSlugs, ...project } of projects) {
    const p = await prisma.project.upsert({ where: { slug: project.slug }, update: project, create: project });
    for (const slug of careerSlugs) {
      const career = await prisma.career.findUnique({ where: { slug }, select: { id: true } });
      if (!career) throw new Error(`Unknown career slug: ${slug}`);
      await prisma.careerProject.upsert({
        where: { careerId_projectId: { careerId: career.id, projectId: p.id } },
        update: {},
        create: { careerId: career.id, projectId: p.id },
      });
    }
  }
  console.log(`Seeded ${skillIds.size} skills, ${careers.length} careers, ${projects.length} projects`);
}

main().finally(() => prisma.$disconnect());
