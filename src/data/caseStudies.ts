
import type { StaticImageData } from "next/image";

// ==========================================
// PROJECT IMAGE IMPORTS
// ==========================================

// BENCH
import benchMain from "../../portfolio-showcase/bench/media/Main@2x.png";
import benchBrand from "../../portfolio-showcase/bench/media/Brand@2x.png";
import benchDeskLater from "../../portfolio-showcase/bench/media/DeskLater@2x.png";
import benchTimeline from "../../portfolio-showcase/bench/media/DeskTimeline@2x.png";
import benchIgBrand from "../../portfolio-showcase/bench/media/IgBrand.png";
import benchLocker from "../../portfolio-showcase/bench/media/Locker@2x.png";
import benchRecords from "../../portfolio-showcase/bench/media/Records@2x.png";
import benchTasks from "../../portfolio-showcase/bench/media/Tasks@2x.png";

// FLOODNAV
import floodnavHero from "../../portfolio-showcase/floodnav/media/received_1140611098589943.jpeg";
import floodnavExtra from "../../portfolio-showcase/floodnav/media/IMG20261218192816.jpg";

// POCKET BUDGET
import pocketHero from "../../portfolio-showcase/pocket-budget/media/Safe to spend (4 5)@2x.png";
import pocketWallets from "../../portfolio-showcase/pocket-budget/media/Wallets (4 5)@2x.png";

// M.O.V.E.R.
import moverHero from "../../portfolio-showcase/mover/media/received_1190160857312965.jpeg";
import moverPrototype from "../../portfolio-showcase/mover/media/IMG20261212065706.jpg";
import moverDashboard from "../../portfolio-showcase/mover/media/Screenshot_2026-11-30-22-29-29-89_99c04817c0de5652397fc8b56c3b3817.jpg";
import moverRecognition from "../../portfolio-showcase/mover/media/received_1586146290205978.jpeg";
import moverCeremony from "../../portfolio-showcase/mover/media/received_2539348766555398.jpeg";

// ==========================================
// TYPES
// ==========================================

export type ProjectMedia = {
  src: string;
  alt: string;
  label: string;
};

export type CaseStudy = {
  slug: string;
  title: string;
  category: string;
  cardSummary: string;
  overview: string;
  problem: string;
  approach: string;
  demonstrates: string[];
  contribution: string;
  technologies: string[];
  repository?: string;
  note?: string;
  media?: ProjectMedia[];
};

// ==========================================
// PROJECT GALLERIES
// First image = project header
// Remaining images = carousel
// ==========================================

export const showcaseMedia = {
  bench: [
    {
      src: benchMain,
      alt: "Bench product overview and Scout rover interface.",
      label: "Overview",
    },
    {
      src: benchBrand,
      alt: "Bench brand identity.",
      label: "Brand identity",
    },
    {
      src: benchDeskLater,
      alt: "Bench build planning workspace.",
      label: "Build planning",
    },
    {
      src: benchTimeline,
      alt: "Bench project timeline.",
      label: "Timeline",
    },
    {
      src: benchIgBrand,
      alt: "Bench social branding visual.",
      label: "Social branding",
    },
    {
      src: benchLocker,
      alt: "Bench parts locker interface.",
      label: "Parts locker",
    },
    {
      src: benchRecords,
      alt: "Bench records interface.",
      label: "Records",
    },
    {
      src: benchTasks,
      alt: "Bench task management interface.",
      label: "Tasks",
    },
  ],

  floodnav: [
    {
      src: floodnavHero,
      alt: "FLOODNAV robotics prototype during water testing.",
      label: "Water testing",
    },
    {
      src: floodnavExtra,
      alt: "Additional FLOODNAV prototype photograph.",
      label: "Prototype",
    },
  ],

  pocketBudget: [
    {
      src: pocketHero,
      alt: "Pocket Budget safe-to-spend overview.",
      label: "Safe to spend",
    },
    {
      src: pocketWallets,
      alt: "Pocket Budget wallet and balance management.",
      label: "Wallets",
    },
  ],

  mover: [
    {
      src: moverHero,
      alt: "M.O.V.E.R. moisture regulation system prototype.",
      label: "System prototype",
    },
    {
      src: moverPrototype,
      alt: "Additional M.O.V.E.R. project photograph.",
      label: "Prototype setup",
    },
    {
      src: moverDashboard,
      alt: "M.O.V.E.R. monitoring dashboard.",
      label: "Monitoring dashboard",
    },
    {
      src: moverRecognition,
      alt: "M.O.V.E.R. project awards and recognition.",
      label: "Recognition",
    },
    {
      src: moverCeremony,
      alt: "Robotics competition award ceremony.",
      label: "Award ceremony",
    },
  ],
};

// ==========================================
// CASE STUDIES
// ==========================================

export const caseStudies: CaseStudy[] = [
  {
    slug: "mover",
    title: "M.O.V.E.R.",
    category: "Embedded Systems / Environmental Automation",

    cardSummary:
      "An automated four-zone moisture regulation system designed for vermicomposting environments.",

    overview:
      "M.O.V.E.R. (MOisture Vermicompost Environment Regulator) is an Arduino-based automated moisture regulation system developed to maintain optimal moisture conditions in vermicomposting environments.",

    problem:
      "Manual moisture monitoring can lead to inconsistent watering and uneven moisture distribution, potentially affecting earthworm survival and composting efficiency.",

    approach:
      "Developed a four-zone automated irrigation system using capacitive moisture sensors, Arduino Uno, ESP32, relay modules, and solenoid valves. The system monitors moisture levels and automatically regulates water distribution based on predefined thresholds, with Wi-Fi monitoring capabilities.",

    demonstrates: [
      "Embedded systems engineering",
      "Arduino and ESP32 integration",
      "Four-zone automated irrigation",
      "Capacitive moisture sensing",
      "IoT and Wi-Fi monitoring",
      "Hardware and software integration",
      "Experimental research and data analysis",
    ],

    contribution:
      "Lead Developer & Systems Engineer — responsible for approximately 98% of the project's development, including system architecture, hardware integration, embedded programming, experimentation, data analysis, and research documentation.",

    technologies: [
      "Arduino IDE",
      "Arduino Uno",
      "ESP32",
      "Embedded C/C++",
      "Capacitive moisture sensors",
      "Relay modules",
      "Solenoid valves",
      "IoT",
      "Environmental monitoring",
    ],

    repository: undefined,

    note:
      "Recorded results: 100% earthworm survival in the automated treatment compared with 85.9% under manual care. Recognition includes 1st Place — DSTF Research, 3rd Place Overall — 5th Robolution, and DOST-TAPI Choice Award.",

    media: showcaseMedia.mover,
  },

  {
    slug: "pocket-budget",
    title: "Pocket Budget",
    category: "Mobile Application",

    cardSummary:
      "A local-first budgeting app for tracking spending and managing a personal budget.",

    overview:
      "An Android budgeting application built around making everyday expense tracking available without a constant network connection.",

    problem:
      "Budgeting tools are less useful when recording an expense depends on connectivity or personal financial entries must be sent to a remote service.",

    approach:
      "A web-based interface is packaged for Android with Capacitor. The project is designed around local data handling and backup support.",

    demonstrates: [
      "Mobile application packaging",
      "Local-first data handling",
      "Interface and form design",
      "Backup and device-level access considerations",
    ],

    contribution:
      "Add the exact modules personally implemented and distinguish individual work from any collaboration.",

    technologies: [
      "HTML",
      "CSS",
      "JavaScript",
      "Capacitor 6",
    ],

    repository: "https://github.com/zoidabyte/Budgetting-App-p",

    note:
      "Verify the current implementation of backups, authentication/locking, and other features against the repository.",

    media: showcaseMedia.pocketBudget,
  },

  {
    slug: "floodnav",
    title: "FLOODNAV 2.0",
    category: "Robotics / Disaster Resilience",

    cardSummary:
      "A robotics project combining a control interface with sensing and situational data.",

    overview:
      "A disaster-resilience robotics project with a software dashboard for interacting with the platform and viewing system information.",

    problem:
      "Disaster-response environments can be difficult to assess directly. A remotely operated platform can help keep an operator connected to the device and available sensor information.",

    approach:
      "The project repository includes a Python/Flask dashboard and control, camera, GPS, and sensor-telemetry components. Exact capabilities depend on the tested hardware configuration.",

    demonstrates: [
      "Hardware/software integration",
      "Remote control interface development",
      "Sensor and telemetry integration",
      "Robotics system engineering",
    ],

    contribution:
      "Add exact subsystems and tasks personally completed. Do not claim autonomous navigation or field-validated rescue performance without evidence.",

    technologies: [
      "Python",
      "Flask",
      "Camera streaming",
      "GPS",
      "Sensor telemetry",
    ],

    repository: "https://github.com/zoidabyte/floodnav2.0",

    note:
      "Verify award wording and field-test claims against official documentation.",

    media: showcaseMedia.floodnav,
  },

  {
    slug: "computer-lab",
    title: "Computer Laboratory Inventory System",
    category: "Web Application",

    cardSummary:
      "A laboratory equipment workflow for inventory visibility and equipment handling.",

    overview:
      "A web application project focused on computer-laboratory equipment and related workflows.",

    problem:
      "Manual tracking can make equipment availability, reservations, and accountability harder to coordinate.",

    approach:
      "The repository uses a React/Vite frontend. QR identification and equipment holding/reservation are part of the documented project direction; confirm which flows are implemented in the current build.",

    demonstrates: [
      "Role-oriented interface design",
      "Inventory workflow modelling",
      "Frontend application structure",
      "Administrative workflow digitization",
    ],

    contribution:
      "Add the precise modules, interfaces, and integrations personally implemented after reviewing the repository and screens.",

    technologies: [
      "React",
      "Vite",
      "TypeScript",
      "Tailwind CSS",
      "Vercel Functions",
    ],

    repository: "https://github.com/zoidabyte/PASCIAN-COMP-LAB",

    note:
      "Confirm QR scanning, reservation, and serverless workflow status before presenting them as production-ready.",
  },

  {
    slug: "science-labs",
    title: "Science Laboratories Administration Website",
    category: "Web Application",

    cardSummary:
      "A web platform for organizing science-laboratory operations and records.",

    overview:
      "A laboratory administration website intended to support coordination of science-laboratory information and activities.",

    problem:
      "Schedules, apparatus information, and administrative records can become fragmented across disconnected processes.",

    approach:
      "The repository uses a React/Vite frontend and Firebase-related services. The project direction includes scheduling, apparatus information, and an administrative dashboard.",

    demonstrates: [
      "Web application development",
      "Cloud-backed application integration",
      "Information architecture",
      "Administrative workflow design",
    ],

    contribution:
      "Confirm exact screens, Firebase services, data model, and personal implementation scope.",

    technologies: [
      "React",
      "Vite",
      "Firebase",
    ],

    repository: "https://github.com/zoidabyte/scilabs",

    note:
      "Verify which scheduling, apparatus, and admin features are currently implemented.",
  },

  {
    slug: "bench",
    title: "Bench",
    category: "Workshop / Build-readiness Concept",

    cardSummary:
      "A workshop workspace concept for inventory, build planning, and maintenance.",

    overview:
      "A workspace concept connecting parts inventory with build planning and maintenance context.",

    problem:
      "A build can stall when parts, substitutions, maintenance history, and task status are tracked separately.",

    approach:
      "Supplied concept visuals show inventory, parts readiness, a bill of materials, maintenance logs, task status, and a project timeline.",

    demonstrates: [
      "Product and workflow design",
      "Inventory and bill-of-materials modelling",
      "Build-readiness thinking",
      "Interface design for a multi-step process",
    ],

    contribution:
      "Document prototype status and distinguish implemented functionality from proposed screens. Add exact design, research, and implementation tasks completed.",

    technologies: [
      "Concept and interface design",
      "Inventory workflow",
      "Build planning",
      "Maintenance tracking",
    ],

    note:
      "The supplied Bench images are concept/prototype visuals, not proof of a production deployment.",

    media: showcaseMedia.bench,
  },
];
