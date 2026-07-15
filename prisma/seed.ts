import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import pg from "pg";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not defined");
}

const pool = new pg.Pool({
  connectionString,
});

const adapter = new PrismaPg(pool);

const prisma = new PrismaClient({
  adapter,
});

async function main() {
  console.log("🌱 Seeding database...");

  // =========================
  // 1. PROGRAMS
  // =========================
  const programP132 = await prisma.program.upsert({
    where: { code: "P132" },
    update: { name: "B.Tech. (Computer Science and Engineering)" },
    create: {
      code: "P132",
      name: "B.Tech. (Computer Science and Engineering)",
    },
  });

  const programP132NNP = await prisma.program.upsert({
    where: { code: "P132-NNP" },
    update: { name: "B.Tech. (CSE - AI and ML)" },
    create: {
      code: "P132-NNP",
      name: "B.Tech. (CSE - AI and ML)",
    },
  });

  // =========================
  // 2. SEMESTERS
  // =========================
  const semester1 = await prisma.semester.upsert({
    where: { number: 1 },
    update: { title: "Semester 1" },
    create: { number: 1, title: "Semester 1" },
  });

  const semester2 = await prisma.semester.upsert({
    where: { number: 2 },
    update: { title: "Semester 2" },
    create: { number: 2, title: "Semester 2" },
  });

  const semester3 = await prisma.semester.upsert({
    where: { number: 3 },
    update: { title: "Semester 3" },
    create: { number: 3, title: "Semester 3" },
  });

  const semester4 = await prisma.semester.upsert({
    where: { number: 4 },
    update: { title: "Semester 4" },
    create: { number: 4, title: "Semester 4" },
  });

  // =========================
  // 3. SUBJECTS definitions
  // =========================
  const allSubjects = [
    // Semester 1 Subjects
    { code: "CSE111", name: "Orientation to Computing-I", semesterId: semester1.id, description: "Introduction to computing and computer science." },
    { code: "CSE326", name: "Internet Programming Laboratory", semesterId: semester1.id, description: "Practical introduction to internet and web programming." },
    { code: "INT108", name: "Python Programming", semesterId: semester1.id, description: "Fundamentals of programming using Python." },
    { code: "MTH165", name: "Mathematics for Engineers", semesterId: semester1.id, description: "Fundamental mathematics for engineering students." },
    { code: "ECE249", name: "Basic Electrical and Electronics Engineering", semesterId: semester1.id, description: "Fundamentals of electrical and electronics engineering." },
    { code: "CHE110", name: "Environmental Studies", semesterId: semester1.id, description: "Introduction to environmental studies and sustainability." },
    { code: "ECE279", name: "Basic Electrical and Electronics Engineering Laboratory", semesterId: semester1.id, description: "Practical laboratory for electrical and electronics engineering." },

    // Semester 2 Subjects
    { code: "CSE101", name: "Computer Programming", semesterId: semester2.id, description: "Fundamentals of computer programming." },
    { code: "CSE121", name: "Orientation to Computing-II", semesterId: semester2.id, description: "Advanced orientation to computing concepts." },
    { code: "CSE320", name: "Software Engineering", semesterId: semester2.id, description: "Software development processes and engineering principles." },
    { code: "INT306", name: "Database Management Systems", semesterId: semester2.id, description: "Fundamentals of databases, SQL and database management systems." },
    { code: "MTH166", name: "Differential Equations and Vector Calculus", semesterId: semester2.id, description: "Differential equations and vector calculus for engineering." },
    { code: "MEC136", name: "Engineering Drawing with AutoCAD", semesterId: semester2.id, description: "Engineering drawing and design using AutoCAD." },
    { code: "PHY110", name: "Engineering Physics", semesterId: semester2.id, description: "Fundamental concepts of engineering physics." },
    { code: "FRN601", name: "French Language Skills I", semesterId: semester2.id, description: "Introduction to French language skills I." },
    { code: "GER601", name: "German Language Skills I", semesterId: semester2.id, description: "Introduction to German language skills I." },
    { code: "JAP601", name: "Japanese Language Skills I", semesterId: semester2.id, description: "Introduction to Japanese language skills I." },
    { code: "PEL121", name: "Communication Skills-I", semesterId: semester2.id, description: "Communication skills development I." },
    { code: "PEL125", name: "Upper Intermediate Communication Skills-I", semesterId: semester2.id, description: "Upper intermediate communication skills I." },
    { code: "PEL130", name: "Advanced Communication Skills-I", semesterId: semester2.id, description: "Advanced communication skills I." },
    { code: "SPA601", name: "Spanish Language Skills I", semesterId: semester2.id, description: "Introduction to Spanish language skills I." },

    // Semester 3 Subjects
    { code: "GER602", name: "German Language Skills II", semesterId: semester3.id, description: "Continuation of German language skills." },
    { code: "CSE202", name: "Object Oriented Programming", semesterId: semester3.id, description: "Object-oriented programming concepts and implementation." },
    { code: "CSE205", name: "Data Structures and Algorithms", semesterId: semester3.id, description: "Fundamental data structures and algorithmic techniques." },
    { code: "CSE306", name: "Computer Networks", semesterId: semester3.id, description: "Fundamentals of computer networks and communication." },
    { code: "CSE423", name: "Virtualization and Cloud Computing", semesterId: semester3.id, description: "Introduction to virtualization and cloud computing." },
    { code: "GEN231", name: "Community Development Project", semesterId: semester3.id, description: "Community-focused development project." },
    { code: "INT335", name: "Design Thinking", semesterId: semester3.id, description: "Problem solving and innovation using design thinking." },
    { code: "MTH401", name: "Discrete Mathematics", semesterId: semester3.id, description: "Discrete mathematical concepts for computer science." },
    { code: "CSE276", name: "Artificial Intelligence Foundations", semesterId: semester3.id, description: "Introduction to core artificial intelligence paradigms." },
    { code: "FRN602", name: "French Language Skills II", semesterId: semester3.id, description: "French Language Skills II." },
    { code: "JAP602", name: "Japanese Language Skills II", semesterId: semester3.id, description: "Japanese Language Skills II." },
    { code: "PEL132", name: "Communication Skills-II", semesterId: semester3.id, description: "Communication Skills-II." },
    { code: "PEL134", name: "Upper Intermediate Communication Skills-II", semesterId: semester3.id, description: "Upper Intermediate Communication Skills-II." },
    { code: "PEL136", name: "Advanced Communication Skills-II", semesterId: semester3.id, description: "Advanced Communication Skills-II." },
    { code: "SPA602", name: "Spanish Language Skills II", semesterId: semester3.id, description: "Spanish Language Skills II." },

    // Semester 4 Subjects
    { code: "PEA305", name: "Analytical Skills-I", semesterId: semester4.id, description: "Development of analytical and aptitude skills I." },
    { code: "PEA307", name: "Advanced Analytical Skills-I", semesterId: semester4.id, description: "Advanced development of analytical and aptitude skills I." },
    { code: "CSE211", name: "Computer Organization and Design", semesterId: semester4.id, description: "Fundamentals of computer architecture and organization." },
    { code: "CSE310", name: "Programming in Java", semesterId: semester4.id, description: "Programming and application development using Java." },
    { code: "CSE316", name: "Operating Systems", semesterId: semester4.id, description: "Fundamental concepts and principles of operating systems." },
    { code: "CSE325", name: "Operating Systems Laboratory", semesterId: semester4.id, description: "Practical implementation of operating system concepts." },
    { code: "INT428", name: "Artificial Intelligence Essentials", semesterId: semester4.id, description: "Fundamental concepts and applications of artificial intelligence." },
    { code: "MTH302", name: "Probability and Statistics", semesterId: semester4.id, description: "Probability and statistical methods for engineering." },
    { code: "CSE275", name: "Optimization Techniques for Machine Learning", semesterId: semester4.id, description: "Mathematical optimization algorithms for machine learning." },
    { code: "INT255", name: "Mathematics Behind Machine Learning", semesterId: semester4.id, description: "Linear algebra, calculus and statistics for ML." },
  ];

  const dbSubjectsMap = new Map<string, string>(); // Code -> DB ID

  for (const sub of allSubjects) {
    const createdSub = await prisma.subject.upsert({
      where: { code: sub.code },
      update: {
        name: sub.name,
        description: sub.description,
        semesterId: sub.semesterId,
      },
      create: {
        code: sub.code,
        name: sub.name,
        description: sub.description,
        semesterId: sub.semesterId,
      },
    });
    dbSubjectsMap.set(sub.code, createdSub.id);
  }

  console.log("✅ All subjects upserted.");

  // ===================================
  // 4. CLEAN OLD RELATIONS (Safe new tables)
  // ===================================
  await prisma.programSubject.deleteMany();
  await prisma.electiveBasketOption.deleteMany();
  await prisma.userElectiveSelection.deleteMany();
  await prisma.electiveBasket.deleteMany();

  console.log("🧹 Cleaned new mapping tables.");

  // ===================================
  // 5. CURRICULUM MAPS (Compulsory Subjects)
  // ===================================
  const p132CompulsoryCodes = [
    // Sem 1
    "CSE111", "CSE326", "INT108", "MTH165",
    // Sem 2
    "CSE101", "CSE121", "CSE320", "INT306", "MTH166",
    // Sem 3
    "CSE202", "CSE205", "CSE306", "CSE423", "GEN231", "INT335", "MTH401",
    // Sem 4
    "CSE211", "CSE310", "CSE316", "CSE325", "INT428", "MTH302",
  ];

  const p132NNPCompulsoryCodes = [
    // Sem 1
    "CSE111", "CSE326", "INT108", "MTH165",
    // Sem 2
    "CSE101", "CSE121", "CSE320", "INT306", "MTH166",
    // Sem 3
    "CSE202", "CSE205", "CSE276", "CSE306", "GEN231", "INT335", "MTH401",
    // Sem 4
    "CSE211", "CSE275", "CSE310", "CSE316", "CSE325", "INT255", "MTH302",
  ];

  // Map P132 Compulsory
  for (const code of p132CompulsoryCodes) {
    const subjectId = dbSubjectsMap.get(code);
    if (subjectId) {
      await prisma.programSubject.create({
        data: {
          programCode: "P132",
          subjectId,
          type: "COMPULSORY",
        },
      });
    }
  }

  // Map P132-NNP Compulsory
  for (const code of p132NNPCompulsoryCodes) {
    const subjectId = dbSubjectsMap.get(code);
    if (subjectId) {
      await prisma.programSubject.create({
        data: {
          programCode: "P132-NNP",
          subjectId,
          type: "COMPULSORY",
        },
      });
    }
  }

  console.log("✅ Compulsory subjects mapped.");

  // ===================================
  // 6. ELECTIVE BASKETS
  // ===================================

  // Function helper to create a basket and its options
  async function seedBasket(
    programCode: string,
    semesterId: string,
    code: string,
    name: string,
    subjectCodes: string[]
  ) {
    const basket = await prisma.electiveBasket.create({
      data: {
        programCode,
        semesterId,
        code,
        name,
      },
    });

    for (const subCode of subjectCodes) {
      const subjectId = dbSubjectsMap.get(subCode);
      if (subjectId) {
        await prisma.electiveBasketOption.create({
          data: {
            basketId: basket.id,
            subjectId,
          },
        });
      }
    }
  }

  const coreElective1Codes = ["ECE249", "MEC136"];
  const coreElective2Codes = ["CHE110", "PHY110"];
  const coreElective3Codes = ["ECE279"];
  const languageElective1Codes = ["FRN601", "GER601", "JAP601", "PEL121", "PEL125", "PEL130", "SPA601"];
  const languageElective2Codes = ["FRN602", "GER602", "JAP602", "PEL132", "PEL134", "PEL136", "SPA602"];
  const aptitudeElective1Codes = ["PEA305", "PEA307"];

  // Seed Baskets for both programs
  const programs = ["P132", "P132-NNP"];

  for (const progCode of programs) {
    // Semester 1 Baskets
    await seedBasket(progCode, semester1.id, "CORE_ELECTIVE_1", "Core Elective 1", coreElective1Codes);
    await seedBasket(progCode, semester1.id, "CORE_ELECTIVE_2", "Core Elective 2", coreElective2Codes);
    await seedBasket(progCode, semester1.id, "CORE_ELECTIVE_3", "Core Elective 3", coreElective3Codes);

    // Semester 2 Baskets
    await seedBasket(progCode, semester2.id, "CORE_ELECTIVE_1", "Core Elective 1", coreElective1Codes);
    await seedBasket(progCode, semester2.id, "CORE_ELECTIVE_2", "Core Elective 2", coreElective2Codes);
    await seedBasket(progCode, semester2.id, "CORE_ELECTIVE_3", "Core Elective 3", coreElective3Codes);
    await seedBasket(progCode, semester2.id, "LANGUAGE_ELECTIVE_1", "Language Elective 1", languageElective1Codes);

    // Semester 3 Baskets
    await seedBasket(progCode, semester3.id, "LANGUAGE_ELECTIVE_2", "Language Elective 2", languageElective2Codes);

    // Semester 4 Baskets
    await seedBasket(progCode, semester4.id, "APTITUDE_ELECTIVE_1", "Aptitude Elective 1", aptitudeElective1Codes);
  }

  console.log("✅ Elective baskets and options created successfully!");

  // ===================================
  // 7. Curated Useful Websites
  // ===================================
  console.log("🌱 Seeding Useful Websites...");
  const websites = [
    { name: "LeetCode", category: "CODING_PRACTICE", priceLabel: "Freemium", url: "https://leetcode.com", description: "Solve coding challenges, practice DSA questions, and prepare for interviews.", useCase: "DSA coding practice", whoShouldUse: "All engineering students", whenToUse: "Daily from 2nd year onwards", logo: "Code2" },
    { name: "MDN Web Docs", category: "LEARNING", priceLabel: "Free", url: "https://developer.mozilla.org", description: "Detailed documentation for HTML, CSS, JavaScript, and web APIs.", useCase: "Reference for web development", whoShouldUse: "Frontend & Fullstack learners", whenToUse: "While building web applications", logo: "BookOpen" },
    { name: "Figma", category: "DESIGN", priceLabel: "Freemium", url: "https://figma.com", description: "Collaborative interface design tool for designing user interfaces.", useCase: "Designing UI mockups", whoShouldUse: "UI/UX designers, developers", whenToUse: "Before writing frontend code", logo: "Paintbrush" },
    { name: "GitHub", category: "DEVELOPER_RESOURCES", priceLabel: "Free", url: "https://github.com", description: "Hosting service for Git repositories, version control, and collaboration.", useCase: "Version control & portfolio building", whoShouldUse: "All developers", whenToUse: "For every single code project", logo: "Github" },
    { name: "Claude AI", category: "AI_RESEARCH", priceLabel: "Freemium", url: "https://claude.ai", description: "Anthropic's advanced AI chatbot, excellent for coding assistance.", useCase: "Debugging and brainstorming", whoShouldUse: "All students", whenToUse: "When learning or solving errors", logo: "Sparkles" },
    { name: "roadmap.sh", category: "DEVELOPER_RESOURCES", priceLabel: "Free", url: "https://roadmap.sh", description: "Community-driven visual roadmaps and learning guides for developers.", useCase: "Visual reference for learning tracks", whoShouldUse: "All developers", whenToUse: "When starting a new career track", logo: "Layers" }
  ];
  for (const site of websites) {
    await prisma.usefulWebsite.upsert({
      where: { name: site.name },
      update: site,
      create: site
    });
  }

  // ===================================
  // 8. Curated Tool Guides
  // ===================================
  console.log("🌱 Seeding Tool Guides...");
  const tools = [
    {
      name: "Git",
      category: "DEVELOPER",
      difficulty: "Beginner",
      learningTime: "2-3 Hours",
      logo: "GitBranch",
      description: "Distributed version control system to track file changes and collaborate.",
      whyUse: "Crucial for team projects, tracking coding history, and open-source contributions.",
      whenToStart: "1st year - immediate priority",
      beginnerSetup: "Download Git from git-scm.com and run `git config --global user.name` and email configurations in terminal.",
      stepByStep: "1. `git init` to start repository.\n2. `git add .` to stage files.\n3. `git commit -m 'initial'` to save changes.\n4. `git push` to upload to cloud.",
      shortcuts: "git st (status), git co (checkout), git br (branch)",
      bestPractices: "Commit early, commit often, and write descriptive commit messages.",
      mistakes: "Committing node_modules or secret environment files (.env)."
    },
    {
      name: "GitHub",
      category: "DEVELOPER",
      difficulty: "Beginner",
      learningTime: "2 Hours",
      logo: "Github",
      description: "Cloud hosting platform for Git repositories, collaboration, PR reviews, and pages hosting.",
      whyUse: "Allows developers to publish portfolios, collaborate via Pull Requests, and leverage CI/CD actions.",
      whenToStart: "1st year - immediate priority alongside Git",
      beginnerSetup: "Go to github.com, sign up for an account, and configure a secure SSH key access.",
      stepByStep: "1. **Create Repository**: Initialize a Public/Private repository with a README.md and .gitignore.\n2. **Clone**: Run `git clone <url>` locally.\n3. **Branches & PRs**: Create a branch, commit changes, push, and open a Pull Request (PR).\n4. **Collaboration**: Code review, merge branches, and resolve conflicts.",
      shortcuts: "Keyboard shortcut: 't' to activate file finder inside any repo page; 's' to focus search.",
      bestPractices: "Add README files, set up appropriate .gitignore, keep profile pinned with your top projects.",
      mistakes: "Pushing raw database credentials or API keys; forgetting to git pull before pushing changes."
    },
    {
      name: "VS Code",
      category: "DEVELOPER",
      difficulty: "Beginner",
      learningTime: "1 Hour",
      logo: "Code",
      description: "Fast, customizable code editor with massive extension support.",
      whyUse: "Industry-standard editor for writing almost any programming language.",
      whenToStart: "1st year - immediate priority",
      beginnerSetup: "Install VS Code. Open Extensions tab (Ctrl+Shift+X) and install Prettier, ESLint, and language packs.",
      stepByStep: "1. Open Folder to start project.\n2. Use built-in terminal (Ctrl+`) to run scripts.\n3. Customize settings in JSON mode.",
      shortcuts: "Ctrl+P (Find file), Ctrl+Shift+P (Command palette), Alt+Up/Down (Move line)",
      bestPractices: "Use code formatters, auto-save settings, and master keyboard shortcuts.",
      mistakes: "Running multiple heavy extensions that slow down startup."
    },
    {
      name: "Postman",
      category: "DEVELOPER",
      difficulty: "Intermediate",
      learningTime: "2 Hours",
      logo: "Terminal",
      description: "API Client platform to design, build, test, and document REST endpoints.",
      whyUse: "Simplifies mock testing, headers inspection, and query variable parameters configuration.",
      whenToStart: "2nd year - when building backend endpoints",
      beginnerSetup: "Download Postman client. Create a workspace to organize collection requests.",
      stepByStep: "1. Create Request: Select method (GET, POST, etc.) and paste URL.\n2. Body/Headers: Configure headers and JSON payloads.\n3. Send: Inspect response codes and JSON logs.",
      shortcuts: "Ctrl+Enter to send request; Ctrl+Alt+E to format request body.",
      bestPractices: "Organize API endpoints into dynamic Collections and set up environment variable tokens.",
      mistakes: "Accidentally hardcoding authorization headers instead of using collection variables."
    },
    {
      name: "Docker",
      category: "DEVELOPER",
      difficulty: "Advanced",
      learningTime: "4 Hours",
      logo: "Terminal",
      description: "Containerization engine to package code and system libraries into isolated execution boxes.",
      whyUse: "Solves the 'works on my machine' issue by unifying compiler and package layers.",
      whenToStart: "3rd year - priority for deployment preparations",
      beginnerSetup: "Install Docker Desktop for Windows/macOS. Configure virtualization support in BIOS (WSL 2).",
      stepByStep: "1. Write Dockerfile: Define base image, copy source, install dependencies.\n2. Build Image: Run `docker build -t app .`.\n3. Run Container: Run `docker run -p 3000:3000 app`.",
      shortcuts: "docker ps (list running), docker images (list cached), docker logs (view logs)",
      bestPractices: "Use multi-stage builds to keep build sizes light; write a proper .dockerignore file.",
      mistakes: "Hardcoding secrets in Dockerfiles or committing database files into image layers."
    },
    {
      name: "Linux",
      category: "DEVELOPER",
      difficulty: "Intermediate",
      learningTime: "3 Hours",
      logo: "Terminal",
      description: "Open-source kernel and OS commands system powering backend servers and cloud platforms.",
      whyUse: "Crucial for configuring cloud VMs, server permissions, and executing bash scripts.",
      whenToStart: "1st year - learn basic command line utilities",
      beginnerSetup: "Open Terminal in macOS/Linux or configure Windows Subsystem for Linux (WSL 2).",
      stepByStep: "1. Navigate: Use `ls`, `cd`, and `pwd`.\n2. Modify: Use `mkdir`, `touch`, `cp`, `mv`, and `rm`.\n3. Permissions: Use `chmod 755` or `chown` to alter rights.\n4. Network: Use `curl` and `ping`.",
      shortcuts: "Tab (Autocomplete), Ctrl+C (Interrupt), Ctrl+R (History search)",
      bestPractices: "Prefer standard scripts over hardcoding commands; never execute `rm -rf /`.",
      mistakes: "Running everything as root (`sudo`) unnecessarily, leading to folder permission locks."
    },
    {
      name: "GitHub Copilot",
      category: "AI",
      difficulty: "Beginner",
      learningTime: "1 Hour",
      logo: "Sparkles",
      description: "AI-driven code assistant offering real-time suggestions and autocomplete in editors.",
      whyUse: "Improves syntax typing speeds, writes unit tests boilerplate, and writes quick helper scripts.",
      whenToStart: "2nd year - use to boost coding output speed",
      beginnerSetup: "Install GitHub Copilot extension in VS Code. Authorize with your GitHub account.",
      stepByStep: "1. Suggest: Start typing code; press Tab to accept. 2. Chat: Open panel (Ctrl+I) to ask questions.",
      shortcuts: "Tab (Accept), Alt+[ or Alt+] (Next/Prev suggestion), Ctrl+Enter (Show suggestions list)",
      bestPractices: "Verify code accuracy before accepting; use to write tests and simple algorithms.",
      mistakes: "Accepting suggestions blindly without auditing logic correctness."
    },
    {
      name: "ChatGPT",
      category: "AI",
      difficulty: "Beginner",
      learningTime: "1 Hour",
      logo: "Sparkles",
      description: "OpenAI conversation interface assisting in debugging, logic explanations, and coding queries.",
      whyUse: "Acts as a 24/7 personal tutor explaining complex computer science concepts.",
      whenToStart: "1st year - use for learning helper guidance",
      beginnerSetup: "Create an account on chatgpt.com. Keep a study context ready.",
      stepByStep: "1. Prompt: Write precise requirements. 2. Iterate: Refine instructions based on output logs.",
      shortcuts: "Shift+Enter to add a line break in text box.",
      bestPractices: "Write highly detailed prompts explaining constraints; ask it to explain line-by-line.",
      mistakes: "Copy-pasting assignments without learning the underlying mechanics."
    },
    {
      name: "Claude",
      category: "AI",
      difficulty: "Beginner",
      learningTime: "1 Hour",
      logo: "Sparkles",
      description: "Anthropic's advanced assistant, highly recommended for layout styling and system reviews.",
      whyUse: "Produces extremely coherent CSS layout code and handles complex system planning questions.",
      whenToStart: "2nd year - utilize for project refactoring",
      beginnerSetup: "Create a free profile on claude.ai. Utilize the Project features where supported.",
      stepByStep: "1. Upload: Attach schema or code snippets. 2. Prompt: Ask for refactoring recommendations.",
      shortcuts: "Shift+Enter for multi-line inputs.",
      bestPractices: "Prompt Claude to act as a Senior Technical Reviewer to critique your files.",
      mistakes: "Uploading confidential or proprietary files to the assistant."
    },
    {
      name: "Gemini",
      category: "AI",
      difficulty: "Beginner",
      learningTime: "1 Hour",
      logo: "Sparkles",
      description: "Google's AI model integrated with live search indexes and developer APIs.",
      whyUse: "Excellent for fetching documentation links and explaining APIs with live code examples.",
      whenToStart: "1st year - immediate learning support assistant",
      beginnerSetup: "Log in with Google credentials at gemini.google.com.",
      stepByStep: "1. Prompt: Ask for code links. 2. Verify: Follow hyperlinks to official docs.",
      shortcuts: "Double enter to submit.",
      bestPractices: "Compare Gemini outputs with official documentation databases for verification.",
      mistakes: "Relying on deprecated methods since libraries change frequently."
    },
    {
      name: "Antigravity",
      category: "AI",
      difficulty: "Advanced",
      learningTime: "2 Hours",
      logo: "Sparkles",
      description: "DeepMind's agentic AI coding workspace tool assisting in complex file transformations.",
      whyUse: "Automates multi-file search and replace operations, syncing directories instantly.",
      whenToStart: "3rd year - for advanced pipeline integrations",
      beginnerSetup: "Integrate Antigravity extension tools inside your editor command shells.",
      stepByStep: "1. Task: Input plan. 2. Validate: Review file diffs. 3. Build: Run compilation commands.",
      shortcuts: "Ctrl+Space to summon agent panels.",
      bestPractices: "Review every code diff carefully before committing modifications.",
      mistakes: "Letting agents overwrite custom data collections without git staging checkpoints."
    },
    {
      name: "Perplexity",
      category: "AI",
      difficulty: "Beginner",
      learningTime: "1 Hour",
      logo: "Sparkles",
      description: "Answer search engine citing references, docs, and stack articles directly.",
      whyUse: "Finds the latest tutorials and documents quickly, bypassing search engine ads.",
      whenToStart: "1st year - search alternative",
      beginnerSetup: "Create an account on perplexity.ai.",
      stepByStep: "1. Search: Type technical question. 2. Cite: Click numbered references to view sources.",
      shortcuts: "Enter to search.",
      bestPractices: "Use Copilot mode for deeper technical reasoning searches.",
      mistakes: "Trusting cited links without double-checking their publication date."
    },
    {
      name: "Figma",
      category: "DESIGN",
      difficulty: "Beginner",
      learningTime: "2 Hours",
      logo: "Paintbrush",
      description: "Collaborative browser interface design editor to map website mockups and layouts.",
      whyUse: "Allows prototyping user interfaces and layouts before writing frontend styling code.",
      whenToStart: "1st year - design layouts early",
      beginnerSetup: "Sign up at figma.com and download Figma Desktop for smooth local font handling.",
      stepByStep: "1. Frame: Create frame layout. 2. Layout Grid: Configure columns. 3. Vector Shapes: Draw components.",
      shortcuts: "Ctrl+\\ to toggle UI panel; Spacebar + Drag to pan canvas.",
      bestPractices: "Design mobile layouts alongside desktop layouts; use standard component groups.",
      mistakes: "Exporting raw images without compressing, slowing down site load times."
    },
    {
      name: "Canva",
      category: "DESIGN",
      difficulty: "Beginner",
      learningTime: "1 Hour",
      logo: "Paintbrush",
      description: "Simple graphic design tool containing thousands of templates for flyers, decks, and banners.",
      whyUse: "Excellent for quick placement resume assets, cover letters, and pitch slides.",
      whenToStart: "1st year - career asset designs",
      beginnerSetup: "Log in on canva.com with standard student education licenses.",
      stepByStep: "1. Create: Select Presentation layout. 2. Template: Customize color palette. 3. Export: Save PDF.",
      shortcuts: "Ctrl+D to duplicate current selected item.",
      bestPractices: "Maintain high color contrast; align items along clear grids.",
      mistakes: "Overcrowding slides with paragraphs of text instead of brief bullet points."
    },
    {
      name: "Notion",
      category: "PRODUCTIVITY",
      difficulty: "Beginner",
      learningTime: "2 Hours",
      logo: "Compass",
      description: "All-in-one workspace dashboard to capture academic notes, trackers, and syllabus wikis.",
      whyUse: "Allows students to compile notes, track placement schedules, and manage group documents.",
      whenToStart: "1st year - immediate organizer",
      beginnerSetup: "Create a Notion workspace and download desktop client.",
      stepByStep: "1. Page: Create database table. 2. Templates: Configure revision checklist tables.",
      shortcuts: "/ to summon commands; Ctrl+Shift+L to toggle dark mode theme.",
      bestPractices: "Keep folders simple; use databases with filter status indicators.",
      mistakes: "Spending days designing aesthetic dashboards instead of studying content."
    },
    {
      name: "Vercel",
      category: "DEVELOPER",
      difficulty: "Beginner",
      learningTime: "1 Hour",
      logo: "Terminal",
      description: "Hosting deployment system to publish frontend React, Next.js, and static html sites.",
      whyUse: "Deploys code directly from GitHub git commits and updates preview links on every branch.",
      whenToStart: "1st year - host your portfolio site",
      beginnerSetup: "Log in at vercel.com using your GitHub account parameters.",
      stepByStep: "1. Project: Import Git repository. 2. Configure: Add environment variables. 3. Deploy: Click deploy.",
      shortcuts: "vercel deploy CLI command.",
      bestPractices: "Double check build errors locally (`npm run build`) before pushing to GitHub.",
      mistakes: "Committing secret API credentials to source repositories instead of configuring Vercel environment tabs."
    }
  ];
  for (const tool of tools) {
    await prisma.toolGuide.upsert({
      where: { name: tool.name },
      update: tool,
      create: tool
    });
  }

  // ===================================
  // 9. Curved Roadmaps
  // ===================================
  console.log("🌱 Seeding Engineering Roadmaps (49 career paths)...");
  const { careerRoadmaps } = await import("../src/data/careerRoadmaps");
  for (const rData of careerRoadmaps) {
    const existing = await prisma.roadmap.findUnique({
      where: { slug: rData.slug }
    });

    if (existing) {
      await prisma.roadmap.update({
        where: { id: existing.id },
        data: {
          title: rData.title,
          description: rData.description,
          category: rData.category,
          difficulty: rData.difficulty,
          duration: rData.duration,
          prerequisites: rData.prerequisites
        }
      });
    } else {
      await prisma.roadmap.create({
        data: {
          slug: rData.slug,
          title: rData.title,
          description: rData.description,
          category: rData.category,
          difficulty: rData.difficulty,
          duration: rData.duration,
          prerequisites: rData.prerequisites,
          stages: {
            create: rData.stages.map((stage) => ({
              title: stage.title,
              description: stage.description,
              order: stage.order,
              items: {
                create: stage.items.map((item) => ({
                  title: item.title,
                  description: item.description,
                  order: item.order,
                  type: item.type,
                  details: item.details,
                  resources: item.resources
                }))
              }
            }))
          }
        }
      });
    }
  }

  // ===================================
  // 10. Curated Project Ideas
  // ===================================
  console.log("🌱 Seeding Project Ideas...");
  const projects = [
    {
      title: "Personal Portfolio Website",
      difficulty: "Beginner",
      domain: "Web Development",
      timeRequired: "1 Week",
      problemStatement: "Every engineering student needs a central hub to display their skills, projects, and social handles.",
      learningGoals: "HTML/CSS semantics, Flexbox grids, media queries, basic Javascript domain deployment.",
      requiredSkills: "HTML5, CSS3, Javascript basics",
      technologies: "VS Code, Git, Github Pages/Vercel",
      suggestedFeatures: "About Me header, Projects Grid, Contact Form, Resume Download Button, Dark Mode Toggle."
    },
    {
      title: "AI Weather Dashboard",
      difficulty: "Intermediate",
      domain: "Web Development",
      timeRequired: "2 Weeks",
      problemStatement: "Build a responsive web application that fetches live weather forecast data and provides clothing recommendations.",
      learningGoals: "Async API requests, JSON parsing, dynamic DOM manipulation, geolocation web APIs.",
      requiredSkills: "CSS, JavaScript, Fetch API",
      technologies: "React, OpenWeatherMap API, Vercel",
      suggestedFeatures: "Live search by city, 5-day weather chart forecasts, location detection, clothing recommendation engine."
    }
  ];
  for (const proj of projects) {
    await prisma.projectIdea.upsert({
      where: { title: proj.title },
      update: proj,
      create: proj
    });
  }

  // ===================================
  // 11. Curated Opportunities
  // ===================================
  console.log("🌱 Seeding Curated Opportunities...");
  const opportunities = [
    {
      title: "Google Summer of Code (GSoC) 2027",
      organization: "Google & Open Source Organizations",
      category: "OPEN_SOURCE",
      deadline: new Date("2027-04-15T00:00:00Z"),
      eligibility: "Open to students aged 18+ who are enrolled in educational institutions.",
      description: "GSoC is a global, online program focused on bringing student developers into open source software development. Students work on a 12-week programming project with their mentor organization.",
      url: "https://summerofcode.withgoogle.com"
    },
    {
      title: "Smart India Hackathon (SIH) 2026",
      organization: "Ministry of Education, Government of India",
      category: "HACKATHON",
      deadline: new Date("2026-10-30T00:00:00Z"),
      eligibility: "All Indian undergraduate college students in teams of 6.",
      description: "SIH is a nationwide initiative to provide students with a platform to solve some of the pressing problems we face in our daily lives, inculcating a product innovation culture.",
      url: "https://sih.gov.in"
    }
  ];
  for (const opp of opportunities) {
    const existing = await prisma.opportunity.findFirst({
      where: { title: opp.title }
    });
    if (existing) {
      await prisma.opportunity.update({
        where: { id: existing.id },
        data: opp
      });
    } else {
      await prisma.opportunity.create({
        data: opp
      });
    }
  }

  // ===================================
  // 12. Curated AI Tools
  // ===================================
  console.log("🌱 Seeding AI Tools Curations...");
  const aiTools = [
    {
      name: "Cursor AI",
      category: "CODING",
      priceLabel: "Freemium",
      url: "https://cursor.com",
      description: "Custom fork of VS Code designed for optimal pairing with AI code generation models.",
      useCases: "Intelligent auto-complete, multi-file code refactoring, context-aware bug fixing.",
      howToUse: "1. Download Cursor. 2. Log in with Cursor account. 3. Use Cmd+K in editor to generate code inline."
    },
    {
      name: "Perplexity AI",
      category: "RESEARCH",
      priceLabel: "Freemium",
      url: "https://perplexity.ai",
      description: "An AI-powered conversational search engine providing cited search results.",
      useCases: "Gathering references, studying computer science proofs, verifying technical terms.",
      howToUse: "Ask technical questions and review cited external articles to verify the findings."
    }
  ];
  for (const tool of aiTools) {
    await prisma.aITool.upsert({
      where: { name: tool.name },
      update: tool,
      create: tool
    });
  }

  console.log("🌱 Database seeding complete!");
}

main()
  .catch((error) => {
    console.error("❌ Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });