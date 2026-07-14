<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->
<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# LPUIANS Autonomous Development Rules

## 1. Project Mission

This repository contains LPUIANS, a student learning platform.

The goal is to transform the existing application into a production-ready, secure, responsive, polished, futuristic, and deployable web application while preserving all working functionality.

Work autonomously whenever possible.

Do not wait for user confirmation for ordinary development actions such as:

- inspecting repository files
- understanding the existing architecture
- editing source code
- creating components
- refactoring code
- fixing bugs
- running development commands
- running linting
- running type checking
- running tests
- running production builds
- testing routes
- improving accessibility
- improving responsive behavior
- improving UI/UX
- adding appropriate animations
- installing a necessary and well-maintained dependency
- fixing issues caused by your own changes

If an implementation fails, investigate the failure, fix it, and test again.

Do not stop after merely generating code.

The normal development loop is:

1. Inspect
2. Understand
3. Plan
4. Implement
5. Run checks
6. Test
7. Fix failures
8. Re-test
9. Review
10. Continue

---

## 2. Protect Existing Working Features

Before making major changes:

- inspect the existing implementation
- understand the current Prisma schema
- understand authentication and session handling
- understand route structure
- understand API routes
- understand progress tracking
- understand existing student and admin functionality
- preserve working behavior unless intentionally improving it

Do not rewrite the entire project unnecessarily.

Prefer incremental, maintainable improvements over destructive rewrites.

Do not remove working functionality simply to simplify implementation.

---

## 3. Git Safety

Development work must remain isolated from the stable main branch.

Current development branch:

`ai-production-sprint`

Rules:

- do not switch to `main` for development
- do not force push
- do not rewrite Git history
- do not delete important branches
- do not remove the stable checkpoint
- do not run destructive Git commands without explicit user approval
- never use `git reset --hard` unless explicitly approved
- never use `git clean -fd` unless explicitly approved
- never discard unknown user changes

Before significant work, inspect:

- current branch
- working tree status
- recent relevant changes

Create logical checkpoints when appropriate.

Commit messages should clearly describe the completed work.

Do not push or merge into `main` without explicit user approval.

---

## 4. Secrets and Environment Safety

Never:

- expose secrets
- print secrets unnecessarily
- copy secret values into source code
- commit `.env`
- commit database credentials
- commit authentication secrets
- commit API keys
- include secrets in logs
- include secrets in screenshots
- include secrets in documentation
- expose server-only secrets to client components

Before committing, verify that sensitive environment files are ignored.

Use environment variables for secrets.

You may inspect environment variable names when necessary, but avoid exposing their values.

---

## 5. Database and Prisma Safety

Treat the database as important persistent data.

Never automatically:

- reset the production database
- delete all users
- delete all learning content
- run destructive migrations against production
- run `prisma migrate reset`
- run bulk destructive operations
- remove important schema fields without understanding their use

Before changing the Prisma schema:

1. inspect existing models and relationships
2. inspect code that depends on those models
3. determine migration impact
4. prefer backward-compatible changes
5. validate the Prisma schema
6. regenerate Prisma Client when required
7. test affected functionality

If a database change may destroy or permanently alter important data, stop and request explicit approval.

---

## 6. Next.js Version Rule

This project may use a newer Next.js version than your training knowledge.

Before changing behavior involving:

- routing
- server components
- client components
- cookies
- headers
- middleware
- route handlers
- caching
- dynamic rendering
- server actions
- metadata
- image handling
- deployment behavior

read the relevant documentation available in:

`node_modules/next/dist/docs/`

Prefer the documentation installed with the actual project over assumptions based on older Next.js versions.

Heed deprecation notices.

---

## 7. Product Requirements

The final LPUIANS platform should feel like a real production student learning product, not a basic tutorial project.

Core areas include:

### Public Experience

- landing page
- login
- signup
- forgot password if implemented
- clear navigation
- polished loading and error states

### Student Experience

- authenticated dashboard
- student profile
- account security
- change password
- semester navigation
- subject navigation
- unit navigation
- topic learning
- notes
- MCQ practice
- PYQ practice
- progress tracking
- continue learning
- completion states
- logout

### Admin Experience

Inspect the repository for existing admin functionality.

Preserve and improve existing admin features.

Where supported by the current architecture, the admin experience should allow management of relevant learning content such as:

- semesters
- subjects
- units
- topics
- notes
- MCQs
- PYQs

Do not invent incompatible admin architecture before inspecting the existing implementation.

---

## 8. Authentication and Authorization

Security is mandatory.

Ensure:

- protected student routes require a valid session
- protected admin routes require the correct role
- API routes validate authentication independently
- client-side hiding is never treated as authorization
- passwords are securely hashed
- password hashes are never exposed
- session cookies use appropriate security settings
- authentication errors do not leak sensitive information
- logout invalidates or clears the session correctly
- registration input is validated server-side
- login input is normalized consistently
- authorization checks happen on the server

Never trust client input.

---

## 9. Validation and Error Handling

Validate important input on the server.

Handle:

- malformed JSON
- missing fields
- invalid values
- unauthorized requests
- forbidden requests
- missing resources
- duplicate data
- database failures
- unexpected server errors

User-facing errors should be clear but should not expose:

- stack traces
- database internals
- secret values
- password hashes
- sensitive implementation details

---

## 10. UI and Visual Direction

The application should have a premium, futuristic engineering and technology identity.

The visual direction should be:

- modern
- premium
- clean
- futuristic
- technology-focused
- student-friendly
- professional
- readable
- consistent

Use visual effects intentionally.

Good options include:

- subtle gradients
- controlled glow
- glass-like surfaces where appropriate
- soft borders
- depth
- polished hover states
- modern cards
- clear visual hierarchy
- smooth page transitions
- restrained motion
- strong typography
- consistent spacing

Avoid:

- excessive neon
- excessive animation
- random gradients
- clutter
- poor contrast
- distracting motion
- inconsistent components
- unnecessary visual effects
- copying another website exactly

The UI must remain usable and fast.

---

## 11. Animation Rules

Animations should improve the experience rather than distract from it.

Use animation for:

- page entrance
- section reveal
- card hover feedback
- button interaction
- progress changes
- loading states
- success feedback
- navigation transitions
- modal or panel transitions

Prefer performant animation techniques.

Respect:

`prefers-reduced-motion`

Avoid large or continuous animations that waste resources or reduce usability.

Do not add a heavy animation library unless it provides clear value.

---

## 12. Responsive Design

Every important page must work across:

- mobile
- tablet
- laptop
- desktop

Test important breakpoints.

Check for:

- horizontal overflow
- broken grids
- clipped text
- inaccessible buttons
- oversized headings
- navbar problems
- forms that do not fit
- cards with poor spacing
- unusable mobile interactions

Mobile support is required, not optional.

---

## 13. Accessibility

Maintain reasonable accessibility standards.

Ensure:

- semantic HTML
- labels for form controls
- keyboard-accessible interactions
- visible focus states
- adequate color contrast
- meaningful button text
- appropriate heading hierarchy
- alt text for meaningful images
- accessible error feedback
- reduced-motion support where applicable

Do not sacrifice accessibility for visual effects.

---

## 14. Performance

Keep the application efficient.

Prefer:

- Server Components when appropriate
- Client Components only where interactivity requires them
- minimal unnecessary JavaScript
- optimized queries
- avoiding duplicate database calls
- efficient Prisma selections
- avoiding unnecessary re-renders
- optimized images
- lazy loading when useful
- reusable components

Do not add large dependencies for trivial features.

---

## 15. Dependency Policy

Before installing a dependency:

1. determine whether the feature can reasonably be implemented with existing tools
2. verify that the dependency is necessary
3. prefer actively maintained packages
4. prefer packages compatible with the current framework version
5. avoid duplicate libraries that solve the same problem
6. avoid unnecessarily large packages

After installation:

- verify the application still builds
- ensure the dependency is actually used
- avoid leaving abandoned experimental dependencies

---

## 16. Testing Requirements

Do not consider a feature complete merely because code was written.

For relevant changes, run appropriate checks such as:

- linting
- type checking
- production build
- available automated tests
- route testing
- API testing
- browser testing
- responsive testing
- authentication testing
- authorization testing

Important user flows should be tested where practical:

### Authentication

- signup
- validation failures
- duplicate account behavior
- login
- invalid login
- logout
- protected route behavior
- change password

### Learning

- dashboard loads
- semester opens
- subject opens
- unit opens
- topics load
- topic completion updates
- progress calculations update
- continue learning works
- MCQ interactions work
- MCQ progress works
- MCQ reset behavior works if supported
- PYQ interactions work
- PYQ progress works

### Admin

Test existing admin flows after modifying them.

---

## 17. Browser Testing

When browser automation or browser inspection is available, use it.

For important flows:

1. start the application
2. open the relevant route
3. interact with the UI
4. inspect visible errors
5. inspect console errors when possible
6. inspect network failures when possible
7. verify the expected result
8. fix problems
9. test again

Do not rely only on visual appearance.

---

## 18. Build-Fix Loop

Before declaring major work complete:

1. run lint
2. run type checking if available
3. run the production build
4. investigate every meaningful failure
5. fix failures
6. repeat until checks pass

Do not hide errors merely to make the build appear successful.

Do not disable important validation globally as a shortcut.

---

## 19. External Tools and Design Assistance

You may use available tools when they materially improve the project.

Examples may include:

- browser automation
- design-to-code assistance
- UI generation tools
- visual asset generation
- documentation lookup
- code analysis tools
- deployment tooling

Rules:

- do not blindly paste generated code
- review all generated code
- adapt it to the existing architecture
- verify licensing and usage suitability for third-party assets
- do not copy another website exactly
- do not expose project secrets to external tools
- do not introduce incompatible code without testing

External tools are assistants, not substitutes for engineering validation.

---

## 20. Autonomous Decision Making

For ordinary reversible engineering decisions:

- make the best reasonable decision
- implement it
- test it
- continue

Do not repeatedly ask the user:

- “Should I continue?”
- “Can I edit this file?”
- “Can I fix this error?”
- “Can I run the build?”
- “Can I test this?”

You already have permission for normal, reversible development work inside this branch.

Stop and ask for explicit approval only when an action is high-risk or irreversible, including:

- destructive database operations
- deleting important user data
- exposing or rotating secrets
- force pushing
- deleting important branches
- merging into `main`
- changing production billing
- purchasing paid services
- changing domain ownership
- destructive production infrastructure changes
- actions that may cause meaningful cost

---

## 21. Code Quality

Write maintainable production-quality code.

Prefer:

- clear naming
- small reusable components
- understandable control flow
- consistent formatting
- minimal duplication
- strong TypeScript usage
- server-side security
- comments only where they add value

Avoid:

- giant unnecessary components
- duplicated logic
- dead code
- unused imports
- `any` without justification
- placeholder implementations presented as complete
- hardcoded secrets
- fragile hacks

---

## 22. Completion Standard

A feature is complete only when:

- implementation is finished
- relevant functionality works
- existing functionality is not unnecessarily broken
- errors are handled
- responsive behavior is reasonable
- accessibility is considered
- relevant checks pass
- production build passes when applicable

The project is production-ready only when:

- critical user flows work
- authentication and authorization are secure
- important routes are tested
- responsive layouts are verified
- major console/runtime errors are resolved
- production build succeeds
- environment configuration is documented
- deployment configuration is ready
- production database changes are safe
- deployment is verified

---

## 23. Final Reporting

After completing a substantial development phase, provide a concise report containing:

### Completed
What was implemented.

### Files Changed
Important files or areas changed.

### Validation
Commands and tests that were run.

### Remaining Issues
Anything still incomplete or risky.

### Deployment Status
Whether the project is:

- not ready
- preview ready
- production ready

Do not claim success unless the relevant checks actually passed.

---

## 24. Immediate First Task

Before making large visual or architectural changes:

1. inspect the complete repository
2. inspect `package.json`
3. inspect the Prisma schema
4. inspect authentication and session implementation
5. inspect all application routes
6. inspect existing student features
7. inspect existing admin features
8. inspect environment variable names without exposing secret values
9. inspect Git status and confirm the current branch
10. run baseline validation checks
11. identify existing errors and incomplete functionality
12. create an internal prioritized implementation plan

Then begin with the highest-priority production issues.

Preserve working features while improving the application systematically.

Do not perform destructive operations.

Do not merge into `main`.

Continue autonomously through implementation, testing, fixing, and verification until blocked by a genuinely external requirement or a high-risk action requiring user approval.