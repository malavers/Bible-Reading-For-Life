app/
├── core/             # Core application logic (state management, events, utils)
│   ├── index.js          # Central exports: state, events, utils, dev
│   ├── state.js
│   ├── events.js
│   ├── utils.js
│   └── dev.js              # Dev mode and CSP monitoring
├── ui/               # UI components and rendering
│   ├── index.js            # Central exports: templates, classes, events, charts
│   ├── templates.js
│   ├── classes.js
│   ├── events.js
│   ├── charts.js           # ✅ Moved here - it's UI visualization
│   └── renderer.js         # Main rendering logic
├── modules/          # Business logic modules
│   ├── index.js            # Central exports: scheduler, parser, growth
│   ├── scheduler.js
│   ├── parser.js
│   ├── growth.js
│   └── milestones.js       # ✅ Moved from data/ (it's logic, not static data)
└── data/             # Static data structures only
    ├── index.js
    ├── bibleMap.js
    ├── growthDefinitions.js
    ├── labels.js
    └── milestoneDefinitions.js    # Renamed for clarity (if needed)