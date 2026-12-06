/* ALL the words on the site live in this file. Edit text here, not in the components.
   Lines marked EDIT: still need Eisen's real details. */

export const site = {
  name: "Eisen Weins Vicente",
  initials: "EWV",
  // EDIT: consider a dedicated email just for this site.
  email: "zoiduuusss@gmail.com",
  status: "Open to internships",
  tagline: "Turning hard real-world problems into working hardware and software.",
  subline: "Wired from the circuit up, built to run in the real world.",
};

export const nav = [
  { href: "#about", label: "About" },
  { href: "#journey", label: "Journey" },
  { href: "#projects", label: "Work" },
  { href: "#skills", label: "Skills" },
  { href: "#wins", label: "Wins" },
  { href: "#credentials", label: "Credentials" },
];

export type SocialId = "github" | "instagram" | "x";
export const socials: { id: SocialId; label: string; handle: string; url: string }[] = [
  { id: "github", label: "GitHub", handle: "zoidabyte", url: "https://github.com/zoidabyte" },
  { id: "instagram", label: "Instagram", handle: "ei.sinnnn", url: "https://www.instagram.com/ei.sinnnn/" },
  { id: "x", label: "X", handle: "@zoid_v1", url: "https://x.com/zoid_v1" },
];

export const stats = [
  { value: "9", label: "years of honors, Grades 1 to 9" },
  { value: "2", label: "first places at DSTF" },
  { value: "9", label: "leadership roles this school year" },
];

export const about = {
  // EDIT: rewrite in Eisen’s own voice.
  paragraphs: [
    "I’m a Grade 10 student who likes figuring out how things work and then building a version that actually works. I lead research teams in robotics and intelligent machines, and I’ve competed in robot sumo, programming challenges, and disaster-resilience tech.",
    "I build on both sides of a project: the embedded hardware that senses and moves, and the web and software that makes sense of it.",
  ],
  lookingTitle: "What I’m looking for",
  // EDIT: add dates, hours per week, and whether remote or on-site works.
  looking: "An internship in robotics, embedded systems, or software, where I can build real things alongside people who care about the details.",
  bringTitle: "What I bring",
  bring: [
    { title: "I ship working hardware", text: "1st place in Sumo Bot Robotics at DSTF and a Jury Award at Robosim. Robots that had to work on competition day." },
    { title: "I lead teams", text: "Research team leader in life science and in robotics and intelligent machines, and team leader for the 7th Kibo-RPC." },
    { title: "I work across the stack", text: "From ESP32 and Raspberry Pi to React and Firebase, so I can take an idea from a circuit to a working dashboard." },
  ],
};

// EDIT: add the moments Eisen is proudest of, in his own words.
export const journey = [
  { year: "2017 to 2023", title: "Strong start", text: "With Honors every year, a class officer every year, Best in Computer Skills in 2018 and 2019, and elementary graduation as Salutatorian." },
  { year: "2024 to 25", title: "First research team", text: "Led the Life Science Research Team, earned the MathChiever Award, and placed 2nd in the ECONTRA Quiz Bee." },
  { year: "2025 to 26", title: "Into robotics", text: "Became Robotics and Intelligent Machines Research Team Leader, won 1st place in Sumo Bot at DSTF, took a Jury Award at Robosim, and observed the World Robotics Olympiad Asia Pacific Open." },
  { year: "2026", title: "FloodNav", text: "Built FloodNav, which won Promising Technology for Disaster Resilience at the 5th Robolution Manila." },
  { year: "2026 to 27", title: "Now", text: "1st place in MO.V.E.R research at DSTF, leading robotics research, and serving as technical head in Sentience and Ekklesia. Next step: an internship where I can build for real." },
];

export type ProjectResult = { label?: string; text: string };
export type ProjectLink = { label: string; url: string };
// Add `links: [{ label: "View on GitHub", url: "https://github.com/zoidabyte/..." }]` to any project to show a link.
export const projects: { title: string; description: string; tags: string; resultLabel: string; results: ProjectResult[]; links?: ProjectLink[] }[] = [
  {
    title: "FloodNav",
    description: "A disaster-resilience project. EDIT: add one or two sentences on the problem it solves and how it works.",
    tags: "Disaster resilience, sensors, web dashboard",
    resultLabel: "Result",
    results: [{ text: "Promising Technology for Disaster Resilience, 5th Robolution Manila: Robotics and Automation Competition 2026" }],
  },
  {
    title: "MO.V.E.R research",
    description: "Robotics and Intelligent Machines category research. EDIT: add the research question, what the team built, and what you found.",
    tags: "Research, robotics, intelligent machines",
    resultLabel: "Results",
    // EDIT: confirm DSTF is the division level, and add the regional placement.
    results: [{ label: "Division:", text: "1st place, DSTF" }, { label: "Regional:", text: "EDIT: add placement" }],
  },
  {
    title: "Kibo Robot Programming Challenge",
    description: "Programming a robot for the 7th Kibo-RPC. EDIT: add the challenge, your approach, and how your team did.",
    tags: "Programming, robotics, team lead",
    resultLabel: "Role",
    results: [{ text: "Team leader, 7th Kibo-RPC" }],
  },
];

export const skills = {
  languagesTitle: "Programming languages",
  languages: [
    { label: "Web and UI", items: "TypeScript, JavaScript, HTML, CSS" },
    { label: "Logic, AI, automation, and edge", items: "Python" },
    { label: "Microcontrollers and systems", items: "C, C++" },
    // EDIT: the original note was cut off at "Jav". Confirm this is Java.
    { label: "General and app logic", items: "Java" },
    { label: "Game dev", items: "Lua, Unity" },
  ],
  stackTitle: "Software stack",
  stack: [
    { label: "Web and cloud", items: "React, TypeScript, Vite, Tailwind CSS, Firebase and Cloud Firestore (plus hybrid local storage), Resend, Vercel" },
    { label: "Embedded and robotics", items: "Arduino IDE, ESP-NOW with ESP32 and Arduino toolchains, Raspberry Pi OS, OpenCV, Flask" },
    { label: "Desktop and automation", items: "Python (PyQt5, PyAudio, SpeechRecognition, yt-dlp), trading and market analysis scripts" },
    { label: "Game dev and 3D/CAD", items: "Unity Engine, Roblox Studio, Blender, Tinkercad, Canva" },
    { label: "Dev environments", items: "VS Code, GitHub Codespaces" },
  ],
};

export const wins = [
  { year: "2026", text: "FloodNav won Promising Technology for Disaster Resilience at the 5th Robolution Manila: Robotics and Automation Competition" },
  { year: "2026", text: "2nd place, E-Robot Quiz Bee, 5th Robolution Manila" },
  { year: "2026-27", text: "1st place in Research (MO.V.E.R), Robotics and Intelligent Machines category, DSTF" },
  { year: "2025-26", text: "1st place, Sumo Bot Robotics (JHS category), DSTF" },
  { year: "2025-26", text: "Jury Award and 3rd place at Robosim (Junior High School Group Category)" },
  { year: "2025-26", text: "5th place, E-Robo Quiz Bee, 4th Regional Robolution" },
  { year: "Earlier", text: "Silver awardee, 2nd National Scientific Challenge, and 2nd International Kangaroo Mathematics Competition" },
];

export const credentials: { title: string; open?: boolean; sections: { heading?: string; items: string[] }[] }[] = [
  {
    title: "Leadership",
    open: true,
    sections: [
      {
        heading: "This school year (SY 2026-2027)",
        items: [
          "Robotics and Intelligent Machines Research Team Leader",
          "Sentience Technical Co-Head",
          "Ekklesia Technical Head",
          "IRYS Junior Tech Advisor",
          "Treasurer, Lunduyan and Red Cross Youth",
          "Auditor, BOOKLAT and YRG",
          "Class Peace Officer, 10-Pascal",
        ],
      },
      {
        heading: "Earlier",
        items: [
          "Life Science Research Team Leader (SY 2024-2025)",
          "Team leader, 7th Kibo Robot Programming Challenge",
          "Class officer every year since Grade 1, including Class President of 5-Grace",
          "IRYS Junior Tech Advisor and Peer Facilitator (SY 2025-2026)",
        ],
      },
    ],
  },
  {
    title: "Academics",
    sections: [{
      items: [
        "With Honors every year from Grade 1 to Grade 9, with High Honors in Grades 1 to 3",
        "Graduated elementary as Salutatorian",
        "Many Best in Math, Science, Computer Skills, and English awards",
        "MathChiever Award, Third Quarter SY 2024-2025",
        "2nd place, ECONTRA Quiz Bee (school-based), and 1st place, B.E.R.T. Quiz Bee",
      ],
    }],
  },
  {
    title: "Events and experience",
    sections: [{
      items: [
        "Observer, World Robotics Olympiad Asia Pacific Open Championship 2025",
        "Participant, Circuit: Robotics Roadshow, and Young Inventors Competition workshop",
        "Participant, Mobile Controlled E-Robot V1 and E-Robot V1, 4th Regional Robolution",
        "Attended RCY CPR Caravan",
        "Boy Scout of the Philippines (SY 2015-2016)",
        "Loyalty Awardee (SY 2022-2023) and Behavioral Award (SY 2021-2022)",
      ],
    }],
  },
];
