# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is Harry Zhou's personal website project, containing two separate components:

1. **Root index.html** - A retro arcade-style personal card website with a start screen featuring a red arcade button
2. **react-app/** - A React + Vite application (standard template, currently unused)

## Personal Card Website (index.html)

The main website is a single HTML file with embedded CSS and JavaScript. It features:

- **Start Screen**: Clean page with a 3D red arcade button labeled "HARRY ZHOU"
- **Main Content**: Reveals personal information after clicking the button
- **Style**: Retro arcade/pixel art aesthetic with light yellow-gray background

### Key Styling Conventions

- Colors: Light yellow-gray (`#e8dcc8`), dark brown accents (`#8b7355`), black borders
- Typography: Monospace/Courier New for retro feel
- Components use pixel-style borders with double-border technique (`.pixel-card::before`)
- Shadows are solid pixel-style (`box-shadow: 8px 8px 0 #000`)

### Content Structure

```
PLAYER SELECT
├── 基本信息 (Basic Info)
│   ├── 玩家名: Harry Zhou
│   ├── 等级: LV.15
│   ├── 出生日期: 2010.06.19
│   └── 职业: 学生
├── 技能树 / INTERESTS
│   ├── 🎮 瓦罗兰特 (game tag - red)
│   ├── 🎮 Apex英雄 (game tag - red)
│   ├── 🚣 赛艇 (sport tag - teal)
│   └── 🤿 深潜 (sport tag - teal)
└── 任务日志 / MORE INFO (placeholder)
```

## React App (react-app/)

Standard React + Vite template. Not currently used for the personal website.

### Available Commands

```bash
cd react-app
npm run dev    # Start dev server (http://localhost:5173)
npm run build  # Build for production
npm run lint   # Run ESLint
npm run preview # Preview production build
```

## Development Notes

- The index.html is self-contained with no external dependencies
- All animations use CSS steps() for pixel-art style motion
- The start screen transition uses opacity + transform scale effect
- No build process required for the personal card (just open index.html in browser)
