# Design Guidelines: Solo Gartic Phone Guessing Game

## Design Approach
**Reference-Based: Gartic Phone + Casual Gaming Aesthetic**

Taking inspiration from Gartic Phone's playful, accessible design combined with modern casual gaming interfaces like Skribbl.io and Jackbox Games. The design emphasizes fun, immediate clarity, and low cognitive load for quick gaming sessions.

## Core Design Principles
- **Playful Energy**: Vibrant colors, rounded corners, and friendly typography create an inviting atmosphere
- **Instant Clarity**: Game state, score, and actions are immediately obvious
- **Mobile-First**: Works seamlessly on phones and tablets where quick games thrive
- **Zero Learning Curve**: Interface explains itself through visual hierarchy

## Typography
- **Primary Font**: Poppins or Nunito (Google Fonts) - rounded, friendly sans-serif
- **Headings**: Bold weights (700-800), 2xl to 4xl sizes for game prompts
- **Body Text**: Regular (400) and Medium (600) weights, lg to xl sizes
- **UI Elements**: Semibold (600), base to lg sizes for buttons and labels

## Layout System
**Spacing**: Tailwind units of 2, 4, 6, and 8 for consistent rhythm
- Small gaps: 2-4 (p-2, gap-4)
- Component padding: 6-8 (p-6, py-8)
- Section spacing: 8-12 (mt-8, space-y-12)

**Container Structure**:
- Game area: max-w-4xl centered
- Mobile padding: px-4
- Desktop padding: px-8

## Component Library

### Hero/Header
- Compact game header with logo/title, current score, and round counter
- Sticky positioning for persistent game state visibility
- Height: auto with py-4 to py-6 padding

### Drawing Display Area
- Large, centered canvas/image container (primary focus)
- White or light background with subtle shadow (shadow-lg)
- Aspect ratio: square (1:1) or 4:3 for drawings
- Rounded corners (rounded-2xl)
- Max width: 600px on desktop, full width minus padding on mobile

### Guess Input Zone
- Large, friendly text input with placeholder "Type your guess..."
- Rounded input field (rounded-full or rounded-xl)
- Generous padding (px-6 py-4)
- Submit button adjacent or integrated

### Score Display
- Persistent score counter in header
- Visual feedback for correct/incorrect guesses (checkmark/X animations)
- Round progress indicator (e.g., "Round 3/10")

### Feedback States
- **Correct Guess**: Green celebration state with confetti-like elements
- **Incorrect**: Red highlight with shake animation, reveal correct answer
- **Between Rounds**: Smooth transition with "Next Drawing" button

### Navigation
- Minimal top bar with game title
- "New Game" and "How to Play" links
- End-game screen with score summary and "Play Again" button

## Images
**Drawing Images**:
- Pre-built drawing images stored as SVG or PNG files
- Square format (500x500px minimum)
- Clean white background for consistency
- Organized in numbered sets for easy progression

**No Hero Image Required**: Game interface is content-focused, drawings themselves are the visual hero

## Animations
- **Minimal and Purposeful**: 
  - Input feedback on submit (subtle scale)
  - Correct/incorrect answer reveals (fade + scale)
  - Round transitions (slide or fade)
- Duration: 200-300ms for snappy feel
- No loading spinners - instant drawing display

## Game Flow Layout
1. **Start Screen**: Welcome message, difficulty selection, "Start Game" CTA
2. **Game Screen**: Drawing display → Input field → Submit button → Score header
3. **Result Screen**: Final score, statistics, social share buttons, "Play Again"

## Responsive Behavior
- **Mobile (< 768px)**: Single column, full-width drawing, stacked input
- **Tablet/Desktop**: Centered layout, larger drawing display, inline input+button

This design creates an engaging, immediately playable experience that captures Gartic Phone's accessible fun while streamlining for solo play.