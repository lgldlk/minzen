# Minzen

> A minimalist, zen-inspired todo list application built with Tauri v2, React, and TypeScript
>
> **Minzen** = Minimal + Zen - The perfect blend of simplicity and mindfulness in task management

![Project Status](https://img.shields.io/badge/status-in%20development-yellow)
![Tauri](https://img.shields.io/badge/Tauri-v2-blue)
![React](https://img.shields.io/badge/React-18-61dafb)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6)

## ✨ Features

### Implemented

- ✅ **Beautiful UI** - Inspired by Things 3's minimalist aesthetic
- ✅ **Smooth Animations** - Spring physics and < 300ms transitions
- ✅ **Multiple Views** - Inbox, Today, Anytime, Someday, Logbook
- ✅ **Quick Entry** - Fast task creation with keyboard shortcuts
- ✅ **Inline Editing** - Double-click to edit tasks
- ✅ **Progressive Disclosure** - Click to reveal task details
- ✅ **Task Management** - Create, complete, edit, and delete tasks
- ✅ **Smart Grouping** - Logbook groups by completion date

### Coming Soon

- 🔄 **Data Persistence** - SQLite integration via Tauri
- 🔄 **Drag & Drop** - Reorder tasks and drag-to-insert
- 🔄 **Natural Language** - "Buy milk tomorrow 5pm" → auto-scheduled
- 🔄 **Global Shortcuts** - Quick entry from anywhere
- 🔄 **Projects & Areas** - Organize tasks hierarchically
- 🔄 **Tags** - Categorize and filter tasks
- 🔄 **Search** - Find tasks quickly

## 🎨 Design Principles

### 1. Invisible Container

Minimal UI elements. Content is king. White space is functional.

### 2. Digital Tactility

Every interaction feels physical. Spring animations. Bounce effects. Haptic feedback ready.

### 3. Progressive Disclosure

Show only what's needed. Click to reveal more. Context-aware displays.

## 🚀 Getting Started

### Prerequisites

- Node.js 20.19+ or 22.12+
- Rust (for Tauri)
- npm or pnpm

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd minzen

# Install dependencies
npm install

# Run development server
npm run dev
```

The app will open at `http://localhost:1420/`

### Building for Production

```bash
# Build desktop app
npm run tauri build
```

## 📁 Project Structure

```
minzen/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── Checkbox.tsx     # Animated checkbox with spring physics
│   │   ├── DatePicker.tsx   # Custom date picker
│   │   ├── MagicButton.tsx  # Floating action button
│   │   ├── QuickEntry.tsx   # Task creation modal
│   │   ├── Sidebar.tsx      # Navigation sidebar
│   │   ├── TaskDetailModal.tsx # Task detail view
│   │   └── TaskItem.tsx     # Individual task row
│   ├── views/               # Page-level components
│   │   ├── InboxView.tsx
│   │   ├── TodayView.tsx
│   │   ├── UpcomingView.tsx
│   │   ├── AnytimeView.tsx
│   │   ├── SomedayView.tsx
│   │   └── LogbookView.tsx
│   ├── store/               # State management
│   │   └── useTaskStore.ts  # Zustand store
│   ├── types/               # TypeScript definitions
│   │   └── index.ts
│   ├── utils/               # Helper functions
│   ├── App.tsx              # Main app component
│   ├── main.tsx             # Entry point
│   └── index.css            # Design system & Tailwind
├── src-tauri/               # Rust backend
│   ├── src/
│   │   ├── lib.rs
│   │   └── main.rs
│   ├── capabilities/
│   ├── gen/
│   ├── icons/
│   └── tauri.conf.json
└── package.json
```

## 🎯 Tech Stack

| Layer           | Technology       | Purpose                      |
| --------------- | ---------------- | ---------------------------- |
| **Framework**   | Tauri v2         | Desktop app framework        |
| **Frontend**    | React 18         | UI library                   |
| **Language**    | TypeScript       | Type safety                  |
| **Styling**     | Tailwind CSS v4  | Utility-first CSS            |
| **Animations**  | Framer Motion    | Spring physics animations    |
| **State**       | Zustand          | Lightweight state management |
| **Drag & Drop** | @dnd-kit         | Accessible drag-and-drop     |
| **Dates**       | date-fns         | Date formatting & parsing    |
| **Database**    | SQLite (planned) | Local data persistence       |

## 🎨 Design System

### Colors

```css
--color-canvas: #ffffff; /* Background */
--color-text-primary: #333333; /* Main text */
--color-text-secondary: #8e8e93; /* Metadata */
--color-zen-blue: #007aff; /* Brand color */
--color-alert-red: #ff3b30; /* Overdue tasks */
```

### Typography

- **Heading**: 22px, Bold, -0.5px tracking
- **Body**: 17px, Regular
- **Metadata**: 13px, Medium

### Spacing

- **Touch targets**: Minimum 44px
- **Breathing space**: 16px padding between items

## 🧪 Development

### Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run tauri dev    # Run Tauri desktop app
npm run tauri build  # Build desktop app
```

### Code Style

- **TypeScript** for all new code
- **Functional components** with hooks
- **Tailwind classes** for styling
- **Framer Motion** for animations
- **Zustand** for state management

## 📝 License

MIT License - feel free to use this project for learning or as a base for your own todo app!

## 🙏 Acknowledgments

- **Things 3** by Cultured Code - for the design inspiration
- **Tauri Team** - for the amazing desktop framework
- **Framer** - for the beautiful animation library

## 📞 Contact

Questions or suggestions? Open an issue or reach out!

---

**Minzen** - Where minimal design meets zen productivity
