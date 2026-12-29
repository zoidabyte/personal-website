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
};

export const caseStudies: CaseStudy[] = [
  {
    slug: "pocket-budget",
    title: "Pocket Budget",
    category: "Mobile application",
    cardSummary: "A local-first budgeting app for tracking spending and managing a personal budget.",
    overview: "An Android budgeting application built around making everyday expense tracking available without a constant network connection.",
    problem: "Budgeting tools are less useful when recording an expense depends on connectivity or personal financial entries must be sent to a remote service.",
    approach: "A web-based interface is packaged for Android with Capacitor. The project is designed around local data handling and backup support.",
    demonstrates: ["Mobile application packaging", "Local-first data handling", "Interface and form design", "Backup and device-level access considerations"],
    contribution: "Add the exact modules personally implemented and distinguish individual work from any collaboration.",
    technologies: ["HTML", "CSS", "JavaScript", "Capacitor 6"],
    repository: "https://github.com/zoidabyte/Budgetting-App-p",
    note: "Verify the current implementation of backups, authentication/locking, and other features against the repository.",
  },
  {
    slug: "floodnav",
    title: "FLOODNAV 2.0",
    category: "Robotics / disaster resilience",
    cardSummary: "A robotics project combining a control interface with sensing and situational data.",
    overview: "A disaster-resilience robotics project with a software dashboard for interacting with the platform and viewing system information.",
    problem: "Disaster-response environments can be difficult to assess directly. A remotely operated platform can help keep an operator connected to the device and available sensor information.",
    approach: "The project repository includes a Python/Flask dashboard and control, camera, GPS, and sensor-telemetry components. Exact capabilities depend on the tested hardware configuration.",
    demonstrates: ["Hardware/software integration", "Remote control interface development", "Sensor and telemetry integration", "Robotics system engineering"],
    contribution: "Add exact subsystems and tasks personally completed. Do not claim autonomous navigation or field-validated rescue performance without evidence.",
    technologies: ["Python", "Flask", "Camera streaming", "GPS", "Sensor telemetry"],
    repository: "https://github.com/zoidabyte/floodnav2.0",
    note: "Verify award wording and field-test claims against official documentation.",
  },
  {
    slug: "computer-lab",
    title: "Computer Laboratory Inventory System",
    category: "Web application",
    cardSummary: "A laboratory equipment workflow for inventory visibility and equipment handling.",
    overview: "A web application project focused on computer-laboratory equipment and related workflows.",
    problem: "Manual tracking can make equipment availability, reservations, and accountability harder to coordinate.",
    approach: "The repository uses a React/Vite frontend. QR identification and equipment holding/reservation are part of the documented project direction; confirm which flows are implemented in the current build.",
    demonstrates: ["Role-oriented interface design", "Inventory workflow modelling", "Frontend application structure", "Administrative workflow digitization"],
    contribution: "Add the precise modules, interfaces, and integrations personally implemented after reviewing the repository and screens.",
    technologies: ["React", "Vite", "TypeScript", "Tailwind CSS", "Vercel Functions"],
    repository: "https://github.com/zoidabyte/PASCIAN-COMP-LAB",
    note: "Confirm QR scanning, reservation, and serverless workflow status before presenting them as production-ready.",
  },
  {
    slug: "science-labs",
    title: "Science Laboratories Administration Website",
    category: "Web application",
    cardSummary: "A web platform for organizing science-laboratory operations and records.",
    overview: "A laboratory administration website intended to support coordination of science-laboratory information and activities.",
    problem: "Schedules, apparatus information, and administrative records can become fragmented across disconnected processes.",
    approach: "The repository uses a React/Vite frontend and Firebase-related services. The project direction includes scheduling, apparatus information, and an administrative dashboard.",
    demonstrates: ["Web application development", "Cloud-backed application integration", "Information architecture", "Administrative workflow design"],
    contribution: "Confirm exact screens, Firebase services, data model, and personal implementation scope.",
    technologies: ["React", "Vite", "Firebase"],
    repository: "https://github.com/zoidabyte/scilabs",
    note: "Verify which scheduling, apparatus, and admin features are currently implemented.",
  },
  {
    slug: "bench",
    title: "Bench",
    category: "Workshop / build-readiness concept",
    cardSummary: "A workshop workspace concept for inventory, build planning, and maintenance.",
    overview: "A workspace concept connecting parts inventory with build planning and maintenance context.",
    problem: "A build can stall when parts, substitutions, maintenance history, and task status are tracked separately.",
    approach: "Supplied concept visuals show inventory, parts readiness, a bill of materials, maintenance logs, task status, and a project timeline.",
    demonstrates: ["Product and workflow design", "Inventory and bill-of-materials modelling", "Build-readiness thinking", "Interface design for a multi-step process"],
    contribution: "Document prototype status and distinguish implemented functionality from proposed screens. Add exact design, research, and implementation tasks completed.",
    technologies: ["Concept and interface design", "Inventory workflow", "Build planning", "Maintenance tracking"],
    note: "The supplied Bench images are concept/prototype visuals, not proof of a production deployment.",
  },
];
