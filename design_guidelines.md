# Equalsphere Hub Design Guidelines

## Design Approach
**Custom Trauma-Informed Approach** inspired by mental health platforms (BetterHelp, Crisis Text Line) combined with thread-based social patterns (Threads, Twitter). Prioritizes safety, clarity, and calm over visual flair.

**Core Principle**: Create a sanctuary - every design decision should reinforce trust, safety, and ease of use for vulnerable users.

---

## Typography System

**Font Families** (via Google Fonts):
- Primary: 'Inter' (400, 500, 600) - clean, highly legible for UI and body text
- Secondary: 'Literata' (400, 600) - warm, approachable for longer content

**Type Scale**:
- Headings: text-3xl (page titles), text-2xl (section headers), text-xl (card titles)
- Body: text-base (standard content), text-sm (metadata, timestamps)
- Captions: text-xs (helper text, labels)
- Weight hierarchy: font-semibold for emphasis, font-medium for navigation, font-normal for body

---

## Layout System

**Spacing Primitives** (Tailwind units): Use 4, 6, 8, 12, 16 exclusively
- Component padding: p-6 to p-8
- Section spacing: space-y-8 or gap-8
- Card margins: m-4 or m-6
- Button padding: px-6 py-3

**Grid Structure**:
- Main container: max-w-6xl mx-auto
- Thread feed: max-w-3xl (optimal reading width)
- Sidebar panels: w-80 (fixed width for resources)
- Form inputs: max-w-2xl

**Responsive Breakpoints**:
- Mobile-first: stack everything vertically
- Tablet (md:): 2-column layout (feed + sidebar)
- Desktop (lg:): 3-column (sidebar + feed + resources/chat)

---

## Core Components

### Navigation & Header
- Fixed top navigation bar with minimal height (h-16)
- Logo left-aligned, anonymous user indicator right-aligned
- Primary actions: "New Post" (prominent), "Resources", "My Threads"
- No user profile pictures - use anonymous avatars or initials

### Thread Feed (Primary Interface)
- Card-based design with generous whitespace
- Each thread card includes:
  - Anonymous identifier (e.g., "Anonymous User #A7B2")
  - Timestamp (relative: "2 hours ago")
  - Category badge (small pill: "Harassment", "Discrimination", etc.)
  - Thread preview text (3-line truncation)
  - Engagement indicators: Reply count, support reactions
- Card spacing: space-y-6 between threads
- Hover state: subtle elevation lift

### AI Chat Interface
- Side panel or modal overlay
- Chat bubbles with clear visual distinction (user vs AI)
- AI responses use calm, empathetic tone visually (rounded corners, soft edges)
- Typing indicators during AI processing
- Quick action chips below AI responses: "Find Legal Help", "Mental Health Resources", "Continue Talking"

### Resource Directory Panel
- Categorized accordion sections: Legal, Mental Health, Crisis Support, Community
- Each resource card shows:
  - Organization name (text-lg font-semibold)
  - Brief description (text-sm)
  - Contact method (phone/web icon + link)
  - 24/7 indicator if applicable
- Emergency resources pinned at top with visual priority

### Secure Upload Component
- Drag-and-drop zone with clear boundaries
- File type indicators (image, PDF, document icons)
- Upload status: progress bar with percentage
- Privacy reminder: "Files stored securely and encrypted"
- Thumbnail previews with delete option

### Post Creation Modal
- Full-screen overlay on mobile, centered modal on desktop
- Multi-step form:
  1. Category selection (icon grid)
  2. Content input (textarea with character count)
  3. Evidence upload (optional but encouraged)
  4. Privacy confirmation
- Large, accessible textarea (min-h-48)
- Character counter (text-xs, right-aligned)
- Submit button: "Share Safely" (positive framing)

---

## Interaction Patterns

**Anonymity Indicators**:
- Persistent badge showing "Anonymous Mode Active"
- No real names, emails, or identifying info visible anywhere
- Generated user IDs rotate per thread for additional privacy

**Safety Signals**:
- Encryption badge near upload areas
- "Your data is secure" microcopy throughout
- Trust indicators: "Used by 10,000+ people" in footer

**Resource Access**:
- One-click contact buttons (no multi-step navigation)
- External links open with warning modal: "You're leaving Equalsphere"
- Emergency button always visible (fixed bottom-right on mobile)

**AI Conversation Flow**:
- Auto-suggestions based on content: "Would you like to explore legal options?"
- Conversation history preserved per session
- Clear "End Conversation" option

---

## Accessibility & Trauma-Informed Design

- Focus indicators: 3px offset ring on all interactive elements
- Skip navigation links for keyboard users
- High contrast text (ensure WCAG AAA where possible)
- No sudden animations or auto-playing content
- Consistent, predictable navigation patterns
- Warning before displaying potentially triggering content
- Exit button prominently placed (trauma-informed: quick escape)

---

## Images

**Hero Section**: None - this is not a marketing site. Launch directly into the feed/dashboard.

**Throughout App**:
- Category icons: Use Heroicons (outline style) for category badges, resource types, actions
- Empty states: Calming illustration (abstract shapes, not people) for "No threads yet"
- Resource directory: Small organizational logos where available (16x16 or 24x24)
- No decorative imagery - every visual serves a functional purpose

**User-Uploaded Evidence**:
- Thumbnails displayed with blur option (sensitive content protection)
- Full-size view in lightbox modal with content warning

---

## Component States

**Buttons**:
- Primary: Rounded (rounded-lg), medium size (px-6 py-3)
- Secondary: Outlined variant for less critical actions
- Danger: Used only for delete/remove actions
- Disabled: Reduced opacity with cursor-not-allowed

**Form Inputs**:
- Border style: 2px solid with focus state ring
- Error states: Red border with helper text below
- Success states: Green checkmark icon inline
- Placeholder text: Helpful, non-judgmental

**Cards**:
- Default: Subtle border, no shadow
- Hover: Slight elevation (shadow-md)
- Active/Selected: Border highlight

---

**Critical Constraint**: Every design decision must pass the "safety test" - would a vulnerable user feel protected and supported by this interface?