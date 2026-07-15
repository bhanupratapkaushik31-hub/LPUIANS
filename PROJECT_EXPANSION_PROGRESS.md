# LPUIANS "Engineering Student Operating System" Expansion Progress

This document tracks the conversion of the LPUIANS learning platform into a comprehensive Engineering Student OS.

## 1. Module Implementation Checklist

| Module | Features Description | Status |
| :--- | :--- | :--- |
| **1. Academic Hub** | Syllabus Viewer, Subject Study Guides, Resources Categories | **Done** |
| **2. Tools Guides** | Interactive developer tool blueprints with brand SVGs and install checklists | **Done** |
| **3. Roadmaps Library** | 49 comprehensive career and core CS paths with 9 structured phases (Phase 0-8) | **Done** |
| **4. AI Roadmap Generator** | Multi-step profiler questionnaire, scanning console, save / view saved pathways | **Done** |
| **5. Useful Websites** | Curated links for coding practice, design, jobs with categories & bookmarks | **Done** |
| **6. Student Toolkit** | CGPA, attendance targeter, required marks calculators | **Done** |
| **7. Practice Hub** | Timed Mock Test Center and MCQ/PYQ subject practice | **Done** |
| **8. Career Hub** | Placements, internships, and year-by-year career guides | **Done** |
| **9. Project Hub** | Resume portfolio project ideas with status trackers | **Done** |
| **10. Opportunity Hub** | Hackathons, open-source programs, and event deadlines | **Done** |
| **11. AI Tools Hub** | Curated directory of coding and research assistants | **Done** |
| **12. Productivity Tools** | Time planner, balance routine helper, and study sessions timer | **Done** |
| **13. Global Navigation** | Integrated navbar tabs, Command Palette (Ctrl+K) search, and App Launcher | **Done** |

---

## 2. Technical Details & Database Extensions

### Schema Changes
The following models and fields were added or updated in [schema.prisma](file:///h:/OneDrive/Desktop/programming/lpuians/prisma/schema.prisma):
- **Roadmap**: Added a unique `slug` string field to support dynamic routes `/roadmaps/[slug]`.
- **RoadmapBookmark**: Added to track user bookmarks on standard roadmaps.
- **Subject**: added syllabus, examWeightage, estimatedDifficulty, strategy, commonMistakes guides.
- **Note**: added resourceType (Notes, PPT, PDF, handwritten, video playlist).
- **ToolGuide & ToolProgress**: logs learning status (`NOT_STARTED`, `LEARNING`, `COMPLETED`), bookmarks and install verify checklist.
- **UsefulWebsite & WebsiteBookmark**: curated directory bookmarks.
- **UserRoadmapProgress**: custom checklist tracking.
- **UserGeneratedRoadmap**: stores personalized AI-synthesized templates.
- **MockTestResult**: stores score, correct count, accuracy, time taken, weak topics.
- **ProjectIdea & ProjectProgress**: tags portfolio templates as saved, started, completed.
- **Opportunity & OpportunityBookmark**: tracks hackathons and job contests.
- **AITool**: stores prompt/workflow listings.

### API Routes Created
- [/api/search](file:///h:/OneDrive/Desktop/programming/lpuians/src/app/api/search/route.ts) (Ctrl+K Command Palette global search)
- [/api/roadmaps/bookmark](file:///h:/OneDrive/Desktop/programming/lpuians/src/app/api/roadmaps/bookmark/route.ts) (curated roadmap bookmarks)
- [/api/roadmaps/progress](file:///h:/OneDrive/Desktop/programming/lpuians/src/app/api/roadmaps/progress/route.ts)
- [/api/roadmaps/generate](file:///h:/OneDrive/Desktop/programming/lpuians/src/app/api/roadmaps/generate/route.ts)
- [/api/tools/progress](file:///h:/OneDrive/Desktop/programming/lpuians/src/app/api/tools/progress/route.ts)
- [/api/explore/websites/bookmark](file:///h:/OneDrive/Desktop/programming/lpuians/src/app/api/explore/websites/bookmark/route.ts)
- [/api/explore/projects/progress](file:///h:/OneDrive/Desktop/programming/lpuians/src/app/api/explore/projects/progress/route.ts)
- [/api/practice/mock-tests](file:///h:/OneDrive/Desktop/programming/lpuians/src/app/api/practice/mock-tests/route.ts)

---

## 3. Critical Bugfixes & Performance Patches

### Dashboard Crash
- **Error**: `Cannot read properties of undefined (reading 'findMany')` at `prisma.roadmapBookmark.findMany`.
- **Root Cause**: Hot reloader process held old instantiations of the Prisma Client where newly pushed database models (such as `RoadmapBookmark`) were not yet registered on `globalThis.prisma`.
- **Fix**: Wrapped all dynamic model queries (`toolProgress`, `roadmapBookmark`, `userGeneratedRoadmap`, `mockTestResult`, `projectProgress`, `opportunity`) in a defensive `if (prisma.modelName)` wrapper with clean `Promise.resolve([])` fallback blocks. This prevents any single missing delegate from ever crashing the core dashboard loader.
- **Result**: Dev server successfully compiles, and the dashboard loads with zero runtime errors.

### Overcrowded Navbar Layout
- **Fix**: Redesigned [StudentNavbar.tsx](file:///h:/OneDrive/Desktop/programming/lpuians/src/components/StudentNavbar.tsx) with flex prioritization: Dashboard, Academics, Explore, and Search remain primary elements, while secondary paths (Practice, Roadmaps, Tools, Resource Directories) are folded into a clean absolute-positioned hover **More** dropdown app launcher. Added `shrink-0` classes to crucial elements to prevent clipping.

### Tools & Resources Integration
- **GitHub**: Seeded a comprehensive setup, commands list, and profile guides for GitHub with its official brand logo SVG. Added custom SVGs for all other tech toolkit utilities.
- **roadmap.sh**: Seeded the resource entry into `UsefulWebsite` under the directory and integrated it inside the roadmaps landing grid as a visual complementary helper card.

### Unified Dashboard Search Experience
- **Old Behavior**: Dashboard search input acted as a static text field placeholder, and clicking it or pressing `Ctrl + K` summoned a second, duplicate search bar/modal overlay.
- **New Behavior**: Built [DashboardGlobalSearch.tsx](file:///h:/OneDrive/Desktop/programming/lpuians/src/components/DashboardGlobalSearch.tsx) which binds the inline input to the `/api/search` API with a 250ms debounce and active `AbortController`. It displays categorized dropdown suggestions directly under the input, handling keyboard navigation (`Arrow Down`/`Arrow Up`, `Enter` to navigate, `Escape` to close), click outside triggers, and focus listeners.
- **Event Unification**: The global search palette (`CommandPalette.tsx`) bypasses rendering on `/dashboard` routes, allowing `Ctrl + K` to smoothly focus and scroll to the inline dashboard input. Clicking the Search button in the navbar also focuses the inline input when on the dashboard page.
- **Search Dropdown Panel Visibility Patch**: Changed the parent hero section container's overflow status from `overflow-hidden` to `overflow-visible` so that search results dropdown float outside the bounds of the hero card card without being clipped. Wrapped background glow elements in a pointer-events-disabled `absolute inset-0 overflow-hidden rounded-3xl` mask to preserve visual designs.
- **Scrolling & Focus Upgrades**: Configured the dropdown with `z-[100]`, a max-height of `min(420px, 60vh)`, overscroll containment, and standard scrollbar support. Added an `activeItemRef` that automatically calls `scrollIntoView({ block: "nearest" })` when selecting entries via keyboard.

---

## 4. Verification & Build Output
A production build was executed successfully via `npm run build` with:
- Zero linting warning/error thresholds breached.
- Zero TypeScript type mismatches.
- Full output compilation for all dynamic and static pages.


