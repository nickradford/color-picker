# AGENTS.md

Guidelines for AI coding assistants working in this repository.

## Build Commands

```bash
# Development server (Vite + Bun)
bun run dev

# Build for production (TypeScript + Vite)
bun run build

# Run ESLint
bun run lint

# Preview production build
bun run preview
```

**Note:** No test framework is currently configured. To run tests, you'll need to install a test runner like Vitest or Playwright first.

## Tech Stack

- **React 19** with TypeScript (strict mode)
- **Vite 7** for build tooling
- **Tailwind CSS v4** with `@theme` syntax
- **Motion** (Framer Motion successor) for animations
- **Bun** as package manager
- **ESLint** with flat config

## Code Style Guidelines

### Imports
- Use ES modules with double quotes: `import { useState } from "react"`
- Group React imports first, then third-party, then local
- Use explicit `.tsx` extensions for relative imports: `./components/color-picker.tsx`

### Naming Conventions
- **Components**: PascalCase (`ColorPicker`, `Swatch`)
- **Functions/Variables**: camelCase (`generateArcPath`, `selectedHue`)
- **Types/Interfaces**: PascalCase (`SwatchProps`)
- **Files**: kebab-case for components (`color-picker.tsx`), PascalCase for main (`App.tsx`)
- **CSS Classes**: Use Tailwind utilities with semantic naming (`bg-muted`, `text-foreground`)

### TypeScript Requirements
- Strict mode is enabled - no `any` types
- Always type function parameters and return types
- Use type aliases over interfaces for props: `type SwatchProps = {...}`
- No unused locals or parameters allowed

### Component Patterns
- Use functional components with hooks
- Destructure props in function parameters
- Export components as named exports: `export function ColorPicker()`
- Export pages as default exports: `export default App`
- Use `react-jsx` transform (no need to import React)

### Styling
- Use Tailwind CSS utility classes
- Theme colors defined in `src/index.css` using `@theme` block
- Use semantic color names: `--color-background`, `--color-muted`, `--color-primary`
- OKLCH color format for theme variables
- Dynamic styles via inline `style` prop for HSL values

### Animation
- Use Motion library (`motion/react`) for animations
- Use `AnimatePresence` for enter/exit animations
- Spring physics preferred: `transition={{ type: "spring", stiffness: 280, damping: 30 }}`

## ESLint Configuration

Flat config in `eslint.config.js`:
- `@eslint/js` recommended rules
- `typescript-eslint` recommended rules
- `eslint-plugin-react-hooks` recommended
- `eslint-plugin-react-refresh` for Vite HMR

To disable a rule for a specific line:
```typescript
// eslint-disable-next-line
const triggerRect = triggerRef?.current?.getBoundingClientRect();
```

## File Structure

```
src/
├── components/       # Reusable components (kebab-case files)
├── App.tsx          # Main application component
├── main.tsx         # React entry point
└── index.css        # Global styles + Tailwind theme
```

## Common Tasks

### Adding a new component
1. Create file in `src/components/my-component.tsx`
2. Use named export: `export function MyComponent() {...}`
3. Add TypeScript types for props
4. Use Tailwind classes for styling

### Adding theme colors
1. Edit `src/index.css` in the `@theme` block
2. Use OKLCH format: `--color-my-color: oklch(0.5 0.1 180);`
3. Reference in components: `className="bg-my-color"`
