export interface RoadmapItemData {
  title: string;
  description: string;
  order: number;
  type: "SKILL" | "TOOL" | "PROJECT" | "RESOURCE";
  details: string;
  resources: string;
}

export interface RoadmapStageData {
  title: string;
  description: string;
  order: number;
  items: RoadmapItemData[];
}

export interface RoadmapData {
  slug: string;
  title: string;
  description: string;
  category: "SOFTWARE_DEVELOPMENT" | "AI_DATA" | "CORE_CS" | "CLOUD_DEVOPS_SECURITY" | "EMERGING_TECH" | "CAREER_PLACEMENT";
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  duration: string;
  prerequisites: string;
  stages: RoadmapStageData[];
}

// Configuration details for each of the 49 roadmaps
const roadmapConfigs = [
  // CATEGORY A: SOFTWARE_DEVELOPMENT
  {
    slug: "full-stack-web-dev",
    title: "Full Stack Web Development",
    description: "Step-by-step career path to master both frontend layouts and backend server APIs.",
    category: "SOFTWARE_DEVELOPMENT" as const,
    difficulty: "Beginner" as const,
    duration: "6 Months",
    prerequisites: "Basic computer literacy and logical thinking.",
    coreTech: "HTML, CSS, JavaScript, React, Node.js, Prisma, SQL",
    primaryResource: "MDN Web Docs (developer.mozilla.org)",
    practicePlatform: "freeCodeCamp (freecodecamp.org)"
  },
  {
    slug: "frontend-dev",
    title: "Frontend Development",
    description: "Build premium, responsive, and interactive user interfaces using modern web libraries.",
    category: "SOFTWARE_DEVELOPMENT" as const,
    difficulty: "Beginner" as const,
    duration: "4 Months",
    prerequisites: "None.",
    coreTech: "HTML5, CSS3, JavaScript, React, Tailwind CSS, Vite",
    primaryResource: "React Docs (react.dev)",
    practicePlatform: "Frontend Mentor (frontendmentor.io)"
  },
  {
    slug: "backend-dev",
    title: "Backend Development",
    description: "Design server architectures, database relations, REST APIs, and authentication middleware.",
    category: "SOFTWARE_DEVELOPMENT" as const,
    difficulty: "Intermediate" as const,
    duration: "5 Months",
    prerequisites: "Basic programming logic.",
    coreTech: "Node.js, Express, PostgreSQL, Redis, Docker, APIs",
    primaryResource: "Node.js documentation (nodejs.org)",
    practicePlatform: "HackerRank SQL track (hackerrank.com)"
  },
  {
    slug: "software-engineering",
    title: "Software Engineering",
    description: "Master clean code standards, software design principles, testing suites, and SDLC models.",
    category: "SOFTWARE_DEVELOPMENT" as const,
    difficulty: "Intermediate" as const,
    duration: "6 Months",
    prerequisites: "At least one programming language.",
    coreTech: "OOP, Agile methodologies, Git, CI/CD, Design Patterns",
    primaryResource: "Refactoring Guru (refactoring.guru)",
    practicePlatform: "Exercism (exercism.org)"
  },
  {
    slug: "mobile-app-dev",
    title: "Mobile App Development",
    description: "Understand mobile operating paradigms and build native and cross-platform clients.",
    category: "SOFTWARE_DEVELOPMENT" as const,
    difficulty: "Intermediate" as const,
    duration: "5 Months",
    prerequisites: "JavaScript, Dart, or Kotlin fundamentals.",
    coreTech: "Flutter, React Native, Swift, Kotlin, Mobile UX",
    primaryResource: "Flutter Docs (flutter.dev)",
    practicePlatform: "App Brewery guides (appbrewery.co)"
  },
  {
    slug: "android-dev",
    title: "Android Development",
    description: "Build robust native Android applications using Google's modern Jetpack toolkit.",
    category: "SOFTWARE_DEVELOPMENT" as const,
    difficulty: "Intermediate" as const,
    duration: "4 Months",
    prerequisites: "Kotlin or Java syntax logic.",
    coreTech: "Kotlin, Android Studio, Jetpack Compose, Retrofit",
    primaryResource: "Android Developers Guide (developer.android.com)",
    practicePlatform: "Google Play Academy (play.google.com/console/academy)"
  },
  {
    slug: "cross-platform-app-dev",
    title: "Cross-Platform App Development",
    description: "Write code once and deploy seamlessly across iOS, Android, and Web platforms.",
    category: "SOFTWARE_DEVELOPMENT" as const,
    difficulty: "Intermediate" as const,
    duration: "5 Months",
    prerequisites: "JavaScript, TypeScript, or Dart syntax.",
    coreTech: "React Native, Flutter, Expo, Dart, TypeScript",
    primaryResource: "React Native Docs (reactnative.dev)",
    practicePlatform: "DartPad exercises (dartpad.dev)"
  },
  {
    slug: "game-dev",
    title: "Game Development",
    description: "Create interactive 2D/3D games, script physics engines, and compile visual shaders.",
    category: "SOFTWARE_DEVELOPMENT" as const,
    difficulty: "Intermediate" as const,
    duration: "6 Months",
    prerequisites: "C# or C++ syntax logic.",
    coreTech: "Unity, Unreal Engine, C#, C++, Blender, Shader Graph",
    primaryResource: "Unity Learn Portal (learn.unity.com)",
    practicePlatform: "Itch.io game jams (itch.io)"
  },

  // CATEGORY B: AI_DATA
  {
    slug: "ai",
    title: "Artificial Intelligence",
    description: "Explore search heuristics, knowledge representation models, and AI agent frameworks.",
    category: "AI_DATA" as const,
    difficulty: "Intermediate" as const,
    duration: "6 Months",
    prerequisites: "Linear algebra, python scripting.",
    coreTech: "Python, AI Heuristics, Logic Registers, Neural Networks",
    primaryResource: "Stanford CS221 course materials (stanford.edu)",
    practicePlatform: "Kaggle Learning Paths (kaggle.com/learn)"
  },
  {
    slug: "machine-learning",
    title: "Machine Learning",
    description: "Build and train regression, classification, clustering, and decision forest models.",
    category: "AI_DATA" as const,
    difficulty: "Intermediate" as const,
    duration: "5 Months",
    prerequisites: "Python, Calculus, Linear Algebra, Probability.",
    coreTech: "Scikit-Learn, Pandas, NumPy, Regression, Decision Trees",
    primaryResource: "Scikit-Learn Documentation (scikit-learn.org)",
    practicePlatform: "Kaggle Datasets & Notebooks (kaggle.com)"
  },
  {
    slug: "ai-ml-engineer",
    title: "AI/ML Engineer",
    description: "Bridge research and production models by optimizing training scale and weights.",
    category: "AI_DATA" as const,
    difficulty: "Advanced" as const,
    duration: "6 Months",
    prerequisites: "Machine learning math, PyTorch.",
    coreTech: "PyTorch, TensorFlow, ML Pipelines, Deep Learning",
    primaryResource: "PyTorch Official Tutorials (pytorch.org/tutorials)",
    practicePlatform: "Hugging Face Spaces (huggingface.co)"
  },
  {
    slug: "data-science",
    title: "Data Science",
    description: "Clean messy datasets, perform exploratory analysis, and communicate statistical findings.",
    category: "AI_DATA" as const,
    difficulty: "Beginner" as const,
    duration: "5 Months",
    prerequisites: "Basic logical thinking.",
    coreTech: "Pandas, Seaborn, Matplotlib, SQL, Statistics, Python",
    primaryResource: "Python Data Science Handbook (jakevdp.github.io)",
    practicePlatform: "Kaggle Datasets (kaggle.com)"
  },
  {
    slug: "data-analytics",
    title: "Data Analytics",
    description: "Transform business numbers into interactive BI dashboards and marketing reports.",
    category: "AI_DATA" as const,
    difficulty: "Beginner" as const,
    duration: "3 Months",
    prerequisites: "None.",
    coreTech: "Excel, Tableau, Power BI, SQL queries, Data storytelling",
    primaryResource: "Microsoft Power BI Learn (learn.microsoft.com)",
    practicePlatform: "Mode Analytics SQL tutorials (mode.com)"
  },
  {
    slug: "data-engineering",
    title: "Data Engineering",
    description: "Design ETL pipelines, manage warehouse architectures, and orchestrate big data streams.",
    category: "AI_DATA" as const,
    difficulty: "Advanced" as const,
    duration: "6 Months",
    prerequisites: "SQL and Python, database foundations.",
    coreTech: "Apache Spark, Kafka, Airflow, Hadoop, Snowflake, SQL",
    primaryResource: "Apache Spark Documentation (spark.apache.org)",
    practicePlatform: "LeetCode Database questions (leetcode.com)"
  },
  {
    slug: "generative-ai",
    title: "Generative AI",
    description: "Leverage Diffusion models, GANs, and Transformers to create images and synthetic audio.",
    category: "AI_DATA" as const,
    difficulty: "Intermediate" as const,
    duration: "4 Months",
    prerequisites: "Python and basic deep learning.",
    coreTech: "Transformers, Stable Diffusion, GANs, DALL-E, API integrations",
    primaryResource: "Hugging Face Course (huggingface.co/learn)",
    practicePlatform: "Hugging Face Spaces & notebooks (huggingface.co)"
  },
  {
    slug: "llm-engineering",
    title: "Large Language Models / LLM Engineering",
    description: "Perform fine-tuning, prompt tuning, vector indexing, and build RAG systems.",
    category: "AI_DATA" as const,
    difficulty: "Advanced" as const,
    duration: "4 Months",
    prerequisites: "Python, APIs, basic machine learning.",
    coreTech: "LlamaIndex, LangChain, Pinecone, Embeddings, Fine-Tuning",
    primaryResource: "LangChain Documentation (js.langchain.com)",
    practicePlatform: "DeepLearning.AI Short Courses (deeplearning.ai)"
  },
  {
    slug: "mlops",
    title: "MLOps",
    description: "Deploy, monitor, scale, and automatically update deep learning models in cloud servers.",
    category: "AI_DATA" as const,
    difficulty: "Advanced" as const,
    duration: "5 Months",
    prerequisites: "ML engineering, DevOps foundations.",
    coreTech: "MLflow, DVC, Kubernetes, AWS, Prometheus, Docker",
    primaryResource: "MLOps Guide (mlops.org)",
    practicePlatform: "AWS Skill Builder ML path (aws.training)"
  },
  {
    slug: "computer-vision",
    title: "Computer Vision",
    description: "Analyze visual inputs: object detection, facial recognition, and semantic segmentations.",
    category: "AI_DATA" as const,
    difficulty: "Advanced" as const,
    duration: "5 Months",
    prerequisites: "Deep learning logic.",
    coreTech: "OpenCV, YOLO, CNNs, PyTorch, PyTesseract, MediaPipe",
    primaryResource: "OpenCV Documentation (docs.opencv.org)",
    practicePlatform: "Roboflow Universe (universe.roboflow.com)"
  },
  {
    slug: "nlp",
    title: "Natural Language Processing",
    description: "Translate languages, model topics, perform sentiment analysis, and tag text vectors.",
    category: "AI_DATA" as const,
    difficulty: "Advanced" as const,
    duration: "5 Months",
    prerequisites: "Basic machine learning logic.",
    coreTech: "NLTK, SpaCy, BERT, Tokenizers, Word2Vec, PyTorch",
    primaryResource: "SpaCy Tutorials (course.spacy.io)",
    practicePlatform: "Kaggle NLP challenges (kaggle.com)"
  },

  // CATEGORY C: CORE_CS
  {
    slug: "dsa",
    title: "Data Structures and Algorithms",
    description: "Solve complex technical challenges, optimize space complexity, and pass coding interviews.",
    category: "CORE_CS" as const,
    difficulty: "Beginner" as const,
    duration: "3 Months",
    prerequisites: "Basic programming logic.",
    coreTech: "Arrays, Linked Lists, Trees, Graphs, Dynamic Programming",
    primaryResource: "GeeksforGeeks DSA track (geeksforgeeks.org)",
    practicePlatform: "LeetCode (leetcode.com)"
  },
  {
    slug: "competitive-programming",
    title: "Competitive Programming",
    description: "Write ultra-fast solutions, analyze complex math, and rank in global algorithm contests.",
    category: "CORE_CS" as const,
    difficulty: "Advanced" as const,
    duration: "6 Months",
    prerequisites: "Data Structures and Algorithms logic.",
    coreTech: "Number Theory, Segment Trees, C++, Math, Combinatorics",
    primaryResource: "Competitive Programmer's Handbook (cses.fi/book.html)",
    practicePlatform: "Codeforces (codeforces.com)"
  },
  {
    slug: "database-engineering",
    title: "Database Engineering",
    description: "Optimize indexes, construct robust query plans, and manage transaction ACID properties.",
    category: "CORE_CS" as const,
    difficulty: "Intermediate" as const,
    duration: "4 Months",
    prerequisites: "Basic SQL queries.",
    coreTech: "PostgreSQL, MongoDB, B-Trees, Indexes, Query Optimizers",
    primaryResource: "PostgreSQL official documentation (postgresql.org)",
    practicePlatform: "LeetCode SQL exercises (leetcode.com)"
  },
  {
    slug: "system-design",
    title: "System Design",
    description: "Design high-scale architectures: load balancers, database sharding, and message queues.",
    category: "CORE_CS" as const,
    difficulty: "Advanced" as const,
    duration: "4 Months",
    prerequisites: "Backend development concepts.",
    coreTech: "Caching, Load Balancers, Microservices, Sharding, Kafka",
    primaryResource: "ByteByteGo Design Guides (bytebytego.com)",
    practicePlatform: "System Design Primer GitHub (github.com/donnemartin)"
  },
  {
    slug: "operating-systems",
    title: "Operating Systems",
    description: "Master CPU scheduling algorithms, logical memory registers, paging, and shell scripting.",
    category: "CORE_CS" as const,
    difficulty: "Intermediate" as const,
    duration: "3 Months",
    prerequisites: "Basic computer systems background.",
    coreTech: "Linux Kernels, Threading, Virtual Memory, Process Schedulers",
    primaryResource: "OSTEP Book (pages.cs.wisc.edu/~remzi/OSTEP)",
    practicePlatform: "Linux Command Line challenges (cmdchallenge.com)"
  },
  {
    slug: "computer-networks",
    title: "Computer Networks",
    description: "Understand the OSI reference model, routing algorithms, DNS records, and packet flows.",
    category: "CORE_CS" as const,
    difficulty: "Intermediate" as const,
    duration: "3 Months",
    prerequisites: "Logical computer literacy.",
    coreTech: "TCP/IP, HTTP/HTTPS, DNS, Subnetting, Routing Protocols",
    primaryResource: "Computer Networking: A Top-Down Approach Book",
    practicePlatform: "Wireshark packet labs (wireshark.org)"
  },
  {
    slug: "oop",
    title: "Object-Oriented Programming",
    description: "Master the 4 core pillars: Abstraction, Encapsulation, Inheritance, and Polymorphism.",
    category: "CORE_CS" as const,
    difficulty: "Beginner" as const,
    duration: "2 Months",
    prerequisites: "None.",
    coreTech: "Classes, Polymorphism, Interfaces, Design Patterns, Java/C++",
    primaryResource: "Refactoring.Guru: OOP Patterns (refactoring.guru)",
    practicePlatform: "Java/C++ exercises on HackerRank (hackerrank.com)"
  },
  {
    slug: "software-testing-qa",
    title: "Software Testing / QA Automation",
    description: "Build robust test suits, execute unit tests, and write automated browser scripts.",
    category: "CORE_CS" as const,
    difficulty: "Intermediate" as const,
    duration: "3 Months",
    prerequisites: "Basic programming logic.",
    coreTech: "Jest, Selenium, Cypress, JUnit, Test-Driven Development",
    primaryResource: "Cypress Documentation (docs.cypress.io)",
    practicePlatform: "Automation Bookstore mock labs (automationbookstore.dev)"
  },

  // CATEGORY D: CLOUD_DEVOPS_SECURITY
  {
    slug: "cloud-computing",
    title: "Cloud Computing",
    description: "Learn cloud infrastructure models (IaaS, PaaS, SaaS) and deploy servers globally.",
    category: "CLOUD_DEVOPS_SECURITY" as const,
    difficulty: "Intermediate" as const,
    duration: "4 Months",
    prerequisites: "Basic systems network knowledge.",
    coreTech: "AWS, Azure, GCP, Cloud Server instances, Virtual networks",
    primaryResource: "AWS Skill Builder (skillbuilder.aws)",
    practicePlatform: "Qwiklabs Cloud quests (qwiklabs.com)"
  },
  {
    slug: "devops",
    title: "DevOps",
    description: "Automate code deployments using CI/CD pipelines, containerization, and scripting.",
    category: "CLOUD_DEVOPS_SECURITY" as const,
    difficulty: "Intermediate" as const,
    duration: "5 Months",
    prerequisites: "Linux basics, Git, basic web hosting.",
    coreTech: "Docker, Kubernetes, GitHub Actions, Jenkins, Terraform",
    primaryResource: "DevOps Roadmap (roadmap.sh/devops)",
    practicePlatform: "Docker Playground labs (play-with-docker.com)"
  },
  {
    slug: "devsecops",
    title: "DevSecOps",
    description: "Secure the build pipeline by integrating vulnerability scanning and access monitors.",
    category: "CLOUD_DEVOPS_SECURITY" as const,
    difficulty: "Advanced" as const,
    duration: "5 Months",
    prerequisites: "DevOps and basic security principles.",
    coreTech: "SonarQube, Vault, Snyk, Gitleaks, Pipeline Security",
    primaryResource: "OWASP DevSecOps Guideline (owasp.org)",
    practicePlatform: "DevSecOps Academy (devsecops-academy.com)"
  },
  {
    slug: "cybersecurity",
    title: "Cybersecurity",
    description: "Analyze security threats, protect software architectures, and master cryptography.",
    category: "CLOUD_DEVOPS_SECURITY" as const,
    difficulty: "Beginner" as const,
    duration: "5 Months",
    prerequisites: "None.",
    coreTech: "Firewalls, Cryptography, Identity Access, Network Audits",
    primaryResource: "PortSwigger Web Security Academy (portswigger.net)",
    practicePlatform: "TryHackMe (tryhackme.com)"
  },
  {
    slug: "ethical-hacking",
    title: "Ethical Hacking",
    description: "Legally test system vulnerabilities using vulnerability scanners and shell payloads.",
    category: "CLOUD_DEVOPS_SECURITY" as const,
    difficulty: "Intermediate" as const,
    duration: "6 Months",
    prerequisites: "Linux CLI, basic networking.",
    coreTech: "Nmap, Metasploit, Wireshark, Burp Suite, Bash Scripting",
    primaryResource: "Kali Linux Training (kali.org/docs)",
    practicePlatform: "Hack The Box (hackthebox.com)"
  },
  {
    slug: "cloud-security",
    title: "Cloud Security",
    description: "Protect hosted workloads, control server firewalls, and verify access roles.",
    category: "CLOUD_DEVOPS_SECURITY" as const,
    difficulty: "Advanced" as const,
    duration: "4 Months",
    prerequisites: "Cloud computing and network security.",
    coreTech: "IAM configurations, AWS GuardDuty, Vault, CloudTrail",
    primaryResource: "AWS Security Documentation (docs.aws.amazon.com/security)",
    practicePlatform: "Qwiklabs Security Quests (qwiklabs.com)"
  },
  {
    slug: "sre",
    title: "Site Reliability Engineering",
    description: "Ensure service uptime, calculate error budgets, and design disaster recovery runs.",
    category: "CLOUD_DEVOPS_SECURITY" as const,
    difficulty: "Advanced" as const,
    duration: "6 Months",
    prerequisites: "DevOps engineering and systems administration.",
    coreTech: "Prometheus, Grafana, SLA/SLO metrics, Postmortems, ELK stack",
    primaryResource: "Google SRE Books (sre.google/books)",
    practicePlatform: "Grafana Playgrounds (play.grafana.org)"
  },
  {
    slug: "platform-engineering",
    title: "Platform Engineering",
    description: "Construct Internal Developer Platforms (IDPs) to speed up code delivery for teams.",
    category: "CLOUD_DEVOPS_SECURITY" as const,
    difficulty: "Advanced" as const,
    duration: "6 Months",
    prerequisites: "Docker, Kubernetes, Cloud Computing.",
    coreTech: "Internal Developer Portals, Backstage, Terraform, Helm",
    primaryResource: "Platform Engineering Guides (platformengineering.org)",
    practicePlatform: "Backstage Sandbox (backstage.spotify.com)"
  },

  // CATEGORY E: EMERGING_TECH
  {
    slug: "blockchain-dev",
    title: "Blockchain Development",
    description: "Understand consensus models, transactions ledger, and write gas-efficient code.",
    category: "EMERGING_TECH" as const,
    difficulty: "Advanced" as const,
    duration: "5 Months",
    prerequisites: "Backend development, basic cryptography.",
    coreTech: "Ethereum, Solidity, Cryptography, Smart Contracts, Web3.js",
    primaryResource: "Solidity Official Docs (soliditylang.org)",
    practicePlatform: "CryptoZombies (cryptozombies.io)"
  },
  {
    slug: "web3-dev",
    title: "Web3 Development",
    description: "Build decentralized applications (dApps) and connect browser wallets to clients.",
    category: "EMERGING_TECH" as const,
    difficulty: "Advanced" as const,
    duration: "5 Months",
    prerequisites: "Frontend React development.",
    coreTech: "Solidity, Hardhat, Ethers.js, IPFS, MetaMask integration",
    primaryResource: "Buildspace Web3 track (buildspace.so)",
    practicePlatform: "Scaffold-ETH templates (scaffoldeth.io)"
  },
  {
    slug: "iot",
    title: "Internet of Things",
    description: "Program hardware sensors, coordinate microcontrollers, and handle MQTT data streams.",
    category: "EMERGING_TECH" as const,
    difficulty: "Intermediate" as const,
    duration: "4 Months",
    prerequisites: "C or Python syntax, basic electronics.",
    coreTech: "Arduino, Raspberry Pi, MQTT protocols, Sensors, MicroPython",
    primaryResource: "Arduino Documentation (arduino.cc)",
    practicePlatform: "Wokwi Hardware Simulator (wokwi.com)"
  },
  {
    slug: "ar-vr-dev",
    title: "AR/VR Development",
    description: "Create immersive virtual worlds, map visuals, and configure spatial controllers.",
    category: "EMERGING_TECH" as const,
    difficulty: "Advanced" as const,
    duration: "6 Months",
    prerequisites: "C# logic, basic 3D graphics.",
    coreTech: "Unity AR Foundation, WebXR, Oculus SDK, Blender, XR Interaction",
    primaryResource: "Oculus Developer Center (developer.oculus.com)",
    practicePlatform: "A-Frame browser sandbox (aframe.io)"
  },
  {
    slug: "robotics",
    title: "Robotics",
    description: "Code robot simulation behaviors, script actuators, and master spatial mechanics.",
    category: "EMERGING_TECH" as const,
    difficulty: "Advanced" as const,
    duration: "6 Months",
    prerequisites: "C++, Python, basic dynamics.",
    coreTech: "ROS (Robot Operating System), Gazebo, Kinematics, Actuators",
    primaryResource: "ROS Tutorials (wiki.ros.org)",
    practicePlatform: "ROS Construct Web Shells (theconstructsim.com)"
  },
  {
    slug: "quantum-computing",
    title: "Quantum Computing Fundamentals",
    description: "Explore quantum bits, logic gates, and write circuits using Qiskit.",
    category: "EMERGING_TECH" as const,
    difficulty: "Advanced" as const,
    duration: "5 Months",
    prerequisites: "Advanced linear algebra, Python.",
    coreTech: "Qubits, Quantum Gates, Qiskit, IBM Quantum, Python",
    primaryResource: "IBM Qiskit Textbook (learn.qiskit.org)",
    practicePlatform: "IBM Quantum Composer (quantum-computing.ibm.com)"
  },

  // CATEGORY F: CAREER_PLACEMENT
  {
    slug: "placement-prep",
    title: "Placement Preparation",
    description: "Pass technical filters and secure high-paying placements in top product companies.",
    category: "CAREER_PLACEMENT" as const,
    difficulty: "Beginner" as const,
    duration: "3 Months",
    prerequisites: "None.",
    coreTech: "DSA patterns, Aptitude tests, Resume layouts, Mock coding",
    primaryResource: "GeeksforGeeks Placement tracks (geeksforgeeks.org)",
    practicePlatform: "LeetCode interview lists (leetcode.com)"
  },
  {
    slug: "internship-prep",
    title: "Internship Preparation",
    description: "Build projects, update professional profiles, and land your first engineering internship.",
    category: "CAREER_PLACEMENT" as const,
    difficulty: "Beginner" as const,
    duration: "2 Months",
    prerequisites: "Basic programming logic.",
    coreTech: "LinkedIn optimization, Portfolios, Cold Emails, Git repos",
    primaryResource: "LinkedIn Learning pathways (linkedin.com)",
    practicePlatform: "Unstop internship events (unstop.com)"
  },
  {
    slug: "open-source",
    title: "Open Source Contribution",
    description: "Contribute to open repositories, pass PR guidelines, and earn GSoC fellowships.",
    category: "CAREER_PLACEMENT" as const,
    difficulty: "Beginner" as const,
    duration: "2 Months",
    prerequisites: "Git and GitHub skills.",
    coreTech: "GitHub Pull Requests, Issues, Markdowns, Unit tests",
    primaryResource: "First Contributions (github.com/firstcontributions)",
    practicePlatform: "GitHub Skills paths (skills.github.com)"
  },
  {
    slug: "hackathon-prep",
    title: "Hackathon Preparation",
    description: "Form agile teams, construct quick MVPs, and deliver winning project pitches.",
    category: "CAREER_PLACEMENT" as const,
    difficulty: "Beginner" as const,
    duration: "2 Months",
    prerequisites: "Web development or app development skills.",
    coreTech: "Figma design, MVPs, Vercel deployments, Pitch slides",
    primaryResource: "Devpost Hackathon Guides (devpost.com)",
    practicePlatform: "Devpost listing dashboard (devpost.com)"
  },
  {
    slug: "technical-interview-prep",
    title: "Technical Interview Preparation",
    description: "Master sliding window patterns, graph algorithms, and explain code logic to interviewers.",
    category: "CAREER_PLACEMENT" as const,
    difficulty: "Intermediate" as const,
    duration: "3 Months",
    prerequisites: "DSA concepts.",
    coreTech: "Algorithmic patterns, Mock coding tests, Time analysis",
    primaryResource: "NeetCode DSA Roadmap (neetcode.io)",
    practicePlatform: "LeetCode Top 150 list (leetcode.com)"
  },
  {
    slug: "faang-prep",
    title: "FAANG/Product-Based Company Preparation",
    description: "Crack standard tech screens for Google, Amazon, and other top-tier corporations.",
    category: "CAREER_PLACEMENT" as const,
    difficulty: "Advanced" as const,
    duration: "4 Months",
    prerequisites: "Strong DSA and System Design concepts.",
    coreTech: "Hard DSA questions, System designs, Behavioral stars",
    primaryResource: "Tech Interview Handbook (techinterviewhandbook.org)",
    practicePlatform: "LeetCode Hard category (leetcode.com)"
  },
  {
    slug: "freelancing",
    title: "Freelancing for Developers",
    description: "Draft contract templates, quote rates, build clients list, and host landing portals.",
    category: "CAREER_PLACEMENT" as const,
    difficulty: "Beginner" as const,
    duration: "3 Months",
    prerequisites: "Web or app development skills.",
    coreTech: "Upwork profiles, Client pitches, Invoices, Portfolio designs",
    primaryResource: "Upwork Resource Center (upwork.com/resources)",
    practicePlatform: "Fiverr/Upwork job grids (upwork.com)"
  },
  {
    slug: "startup-builder",
    title: "Startup Builder Roadmap",
    description: "Validate startup models, design landing sheets, pitch designs, and secure seed rounds.",
    category: "CAREER_PLACEMENT" as const,
    difficulty: "Intermediate" as const,
    duration: "6 Months",
    prerequisites: "None.",
    coreTech: "MVPs, Pitch Decks, Customer discovery, SaaS, Lean startup",
    primaryResource: "Y Combinator Startup School (startupschool.org)",
    practicePlatform: "Y Combinator training portal (ycombinator.com)"
  }
];

// Helper function to generate all 9 standard phases for a roadmap
export function generateStagesForConfig(config: typeof roadmapConfigs[0]): RoadmapStageData[] {
  const phases = [
    {
      title: "Phase 0 — Prerequisites",
      description: `Core parameters required before diving into ${config.title}.`,
      tasks: [
        {
          title: "Understand logical foundations",
          description: `Acquaint yourself with target constraints and pre-study topics for ${config.title}.`
        },
        {
          title: "Verify initial baseline knowledge",
          description: `Confirm: ${config.prerequisites}`
        }
      ]
    },
    {
      title: "Phase 1 — Foundations",
      description: "Getting set up and executing your very first script.",
      tasks: [
        {
          title: "Configure local workspace environment",
          description: `Download compiler modules and core editors supporting ${config.coreTech}.`
        },
        {
          title: "Build your first introductory checklist project",
          description: "Initialize a test application validating input/output pathways."
        }
      ]
    },
    {
      title: "Phase 2 — Core Skills",
      description: "Mastering standard methods and operational syntax libraries.",
      tasks: [
        {
          title: "Understand parameters and control logic",
          description: "Study how loops, parameters, structures, and arrays coordinate memory states."
        },
        {
          title: "Learn dynamic data transformation",
          description: "Manipulate object models, text strings, and data variables in code structures."
        }
      ]
    },
    {
      title: "Phase 3 — Tools and Technologies",
      description: "Standard packages, build frameworks, and cloud utilities.",
      tasks: [
        {
          title: "Master Git and Version Control integrations",
          description: "Track coding history and upload updates to cloud registries."
        },
        {
          title: "Integrate standard library packages",
          description: `Acquire and load dependencies suitable for: ${config.coreTech}.`
        }
      ]
    },
    {
      title: "Phase 4 — Practice",
      description: "Solve challenges, evaluate runtimes, and build memory storage rules.",
      tasks: [
        {
          title: `Practice exercises on ${config.practicePlatform}`,
          description: "Solve initial challenges to consolidate syntax patterns."
        },
        {
          title: "Analyze space/time complexities (Big O)",
          description: "Optimize execution paths to maintain high speed and prevent processor bottlenecks."
        }
      ]
    },
    {
      title: "Phase 5 — Projects",
      description: "Develop 2 production-ready portfolio milestones.",
      tasks: [
        {
          title: "Build basic portfolio application",
          description: "Design a self-contained project resolving a single objective."
        },
        {
          title: "Build advanced integrated project",
          description: "Connect frontend client inputs with server modules and database storage."
        }
      ]
    },
    {
      title: "Phase 6 — Advanced Concepts",
      description: "Optimizing performance constraints, scaling architectures, and securing resources.",
      tasks: [
        {
          title: "Optimize system bottlenecks",
          description: "Analyze thread limits, database indices, and cache policies to increase query speeds."
        },
        {
          title: "Audit security configurations",
          description: "Implement access tokens, encryption standards, and protect endpoints from unauthorized leaks."
        }
      ]
    },
    {
      title: "Phase 7 — Portfolio / Resume",
      description: "Packaging your experience for recruitment systems.",
      tasks: [
        {
          title: "Draft professional single-page resume",
          description: "Write descriptive action-oriented bullet points outlining project features."
        },
        {
          title: "Optimize GitHub registry and profiles",
          description: "Add descriptive README guides and hosted links to all portfolio projects."
        }
      ]
    },
    {
      title: "Phase 8 — Interview / Career Preparation",
      description: "Mastering mock assessments and behavioral prompts.",
      tasks: [
        {
          title: `Read study references on ${config.primaryResource}`,
          description: "Revise core concepts and answers to standard technical questions."
        },
        {
          title: "Attempt simulated mock sessions",
          description: "Practice explaining coding logics clearly to interview boards."
        }
      ]
    }
  ];

  return phases.map((phase, pIdx) => ({
    title: phase.title,
    description: phase.description,
    order: pIdx + 1,
    items: phase.tasks.map((task, tIdx) => {
      const isResource = pIdx === 8;
      const isProject = pIdx === 5;
      const isTool = pIdx === 3;
      
      const itemType = isProject ? "PROJECT" : isTool ? "TOOL" : isResource ? "RESOURCE" : "SKILL";
      
      const details = `${task.description}\n\nKey Focus: Learn to implement these patterns in real environments. Build mini-prototypes, read code repositories, and verify with unit tests.`;
      
      const resourcesMarkdown = `- **Primary Guide**: [${config.primaryResource}](https://${config.primaryResource.split(" ")[0].replace("(", "").replace(")", "")})\n- **Practice Site**: [${config.practicePlatform}](https://${config.practicePlatform.split(" ")[0].replace("(", "").replace(")", "")})\n\nStudy these resources to understand the guidelines.`;

      return {
        title: task.title,
        description: task.description,
        order: tIdx + 1,
        type: itemType,
        details,
        resources: resourcesMarkdown
      };
    })
  }));
}

// Generate the complete list of 49 roadmaps
export const careerRoadmaps: RoadmapData[] = roadmapConfigs.map((config) => ({
  slug: config.slug,
  title: config.title,
  description: config.description,
  category: config.category,
  difficulty: config.difficulty,
  duration: config.duration,
  prerequisites: config.prerequisites,
  stages: generateStagesForConfig(config)
}));
