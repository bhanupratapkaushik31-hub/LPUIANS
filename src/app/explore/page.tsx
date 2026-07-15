import React from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifySessionToken } from "@/lib/session";
import StudentNavbar from "@/components/StudentNavbar";
import { 
  BookOpen, FileText, CheckCircle, Award, Compass, Layers, Sparkles,
  Wrench, Cpu, Clock, Calculator, Briefcase, Globe, Target
} from "lucide-react";
import Link from "next/link";

export default async function ExplorePage() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("session")?.value;

  if (!sessionToken) {
    redirect("/login");
  }

  const session = await verifySessionToken(sessionToken);
  if (!session) {
    redirect("/login");
  }

  const sections = [
    {
      category: "ACADEMICS",
      color: "text-blue-400",
      items: [
        { label: "Subjects & Syllabus", desc: "Browse your semester courses", href: "/dashboard", icon: <BookOpen className="h-5 w-5" /> },
        { label: "Mock Test Center", desc: "Simulate timed MST/EST exams", href: "/practice/mock-tests", icon: <Clock className="h-5 w-5" /> },
        { label: "MCQ & PYQ practice", desc: "Unit-wise question banks", href: "/practice", icon: <CheckCircle className="h-5 w-5" /> },
      ]
    },
    {
      category: "CAREER & PLACEMENTS",
      color: "text-violet-400",
      items: [
        { label: "Standard Roadmaps", desc: "Study 49 career pathways", href: "/roadmaps", icon: <Layers className="h-5 w-5" /> },
        { label: "AI Roadmap Generator", desc: "Custom study planner", href: "/roadmaps/ai", icon: <Sparkles className="h-5 w-5" /> },
        { label: "Placement Prep Center", desc: "Checklists for DSA & resumes", href: "/explore/guides", icon: <Briefcase className="h-5 w-5" /> },
        { label: "Opportunities Hub", desc: "Hackathons and internships", href: "/explore/opportunities", icon: <Award className="h-5 w-5" /> },
      ]
    },
    {
      category: "DEVELOPER TOOLS",
      color: "text-indigo-400",
      items: [
        { label: "Developer Essentials", desc: "Master Git, VS Code, Docker", href: "/tools", icon: <Wrench className="h-5 w-5" /> },
        { label: "AI tools directory", desc: "Explore coding copilots", href: "/explore/ai-tools", icon: <Cpu className="h-5 w-5" /> },
      ]
    },
    {
      category: "DISCOVERY & DIRECTORIES",
      color: "text-emerald-400",
      items: [
        { label: "Useful Websites", desc: "LeetCode, MDN, Figma, GitHub", href: "/explore/websites", icon: <Globe className="h-5 w-5" /> },
        { label: "Project Idea Center", desc: "Resume builder project guides", href: "/explore/projects", icon: <Target className="h-5 w-5" /> },
        { label: "Student Success Guides", desc: "Navigating years & planners", href: "/explore/guides", icon: <FileText className="h-5 w-5" /> },
      ]
    },
    {
      category: "STUDENT UTILITIES",
      color: "text-amber-400",
      items: [
        { label: "GPA Calculators", desc: "CGPA, SGPA targets calculation", href: "/tools/calculators", icon: <Calculator className="h-5 w-5" /> },
        { label: "Attendance Targeter", desc: "Verify 75% target limits", href: "/tools/calculators", icon: <Clock className="h-5 w-5" /> },
      ]
    }
  ];

  return (
    <div className="min-h-screen text-theme-fg bg-slate-950">
      <StudentNavbar />

      <main className="px-6 py-10 sm:py-12">
        <div className="mx-auto max-w-5xl space-y-12">
          {/* Header */}
          <div className="border-b border-theme-border pb-6">
            <p className="text-xs font-bold uppercase tracking-wider text-theme-accent">App Launcher & Ecosystem</p>
            <h1 className="mt-2 text-4xl font-black">Explore Ecosystem</h1>
            <p className="mt-2 text-xs text-theme-muted leading-relaxed">
              Visually browse the complete LPUIANS student learning resources. Access tools, calculators, opportunities, and timelines directly.
            </p>
          </div>

          {/* Categories list */}
          <div className="space-y-12">
            {sections.map((sec) => (
              <section key={sec.category} className="space-y-4">
                <h2 className={`text-xs font-black uppercase tracking-wider ${sec.color}`}>
                  {sec.category}
                </h2>
                <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3">
                  {sec.items.map((item, i) => (
                    <Link
                      key={i}
                      href={item.href}
                      className="theme-card-interactive p-5 flex flex-col justify-between group"
                    >
                      <div className="flex items-start gap-3.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-theme-surface border border-theme-border text-theme-accent group-hover:scale-105 transition duration-300">
                          {item.icon}
                        </div>
                        <div>
                          <h3 className="text-xs font-bold text-theme-fg group-hover:text-theme-accent transition">
                            {item.label}
                          </h3>
                          <p className="text-[10px] text-theme-muted mt-1 leading-normal">
                            {item.desc}
                          </p>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
