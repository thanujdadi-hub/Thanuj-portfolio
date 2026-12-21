import React from 'react';
import bunnyDiaryDashboard from '../assets/projects_image/bunny_diary_dashboard.webp';

export interface SocialLink {
  label: string;
  url: string;
  username: string;
}

export interface ProfileData {
  personalInfo: {
    name: string;
    shortName: string;
    nickname: string;
    title: string;
    description: string;
    email: string;
    resumeDownloadName?: string;
    resumeUrl?: string;
  };
  socialLinks: {
    github: SocialLink;
    linkedin: SocialLink;
    instagram: SocialLink;
    discord: {
      label: string;
      username: string;
    };
  };
}

export const profile: ProfileData = {
  personalInfo: {
    name: 'Dadi Thanuj Kumar',
    shortName: 'Thanuj',
    nickname: 'Thanuj',
    title: 'Full Stack Developer',
    description:
      'B.Tech CSE student passionate about building modern software applications and exploring ideas through code.',
    email: 'thanujdadi@gmail.com',
  },
  socialLinks: {
    github: {
      label: 'GitHub / thanujdadi-hub',
      url: 'https://github.com/thanujdadi-hub',
      username: 'thanujdadi-hub',
    },
    linkedin: {
      label: 'LinkedIn / Dadi Thanuj',
      url: 'https://www.linkedin.com/in/dadi-thanuj-70b86a3b7/',
      username: 'Dadi Thanuj',
    },
    instagram: {
      label: 'Instagram / thanuj_dadi',
      url: 'https://www.instagram.com/thanuj_dadi/',
      username: 'thanuj-dadi',
    },
    discord: {
      label: 'Discord: thanuj_dadi',
      username: 'thanuj_dadi',
    },
  },
};

export const sampleBookPages = [
  {
    pageNumber: 1,
    title: 'The Spark',
    content: (
      <div className="space-y-3 pt-1 text-neutral-800 font-serif leading-relaxed text-xs sm:text-sm select-none">
        <p>
          My journey into the world of computers began with curiosity about the digital world. I was interested in how technology works and how ideas can become useful things people can interact with.
        </p>
        <p>
          That curiosity gradually turned into an interest in programming. I wanted to do more than use software — I wanted to understand how it was made and learn how to build my own.
        </p>
      </div>
    ),
    backContent: (
      <div className="space-y-3 pt-1 text-neutral-800 font-serif leading-relaxed text-xs sm:text-sm select-none">
        <h3 className="text-lg font-medium text-center mb-4 text-neutral-900 tracking-tight font-serif">
          My First Steps
        </h3>
        <p>
          C was my first programming language. It introduced me to the fundamentals of writing instructions, thinking logically, and solving problems one step at a time.
        </p>
        <p>
          One of my first projects was an Online Course Registration application. It gave me a practical reason to connect programming concepts with a problem that a simple software solution could help address.
        </p>
      </div>
    ),
  },
  {
    pageNumber: 2,
    title: 'Learning Through Challenges',
    content: (
      <div className="space-y-3 pt-1 text-neutral-800 font-serif leading-relaxed text-xs sm:text-sm select-none">
        <p>
          Learning programming has its challenges, and Data Structures and Algorithms have been among the concepts that make me think the hardest. I keep working through them at my own pace and motivate myself to continue learning.
        </p>
        <p>
          Today, I am exploring C, Python, Java, HTML, and CSS, while also building with tools such as React, Flask, Django, and Git.
        </p>
      </div>
    ),
    backContent: (
      <div className="space-y-3 pt-1 text-neutral-800 font-serif leading-relaxed text-xs sm:text-sm select-none">
        <h3 className="text-lg font-medium text-center mb-4 text-neutral-900 tracking-tight font-serif">
          What's Next?
        </h3>
        <p>
          I enjoy knowledge-rich applications — interactive explainers, educational tools, and reference systems that make useful information easier to understand.
        </p>
        <p>
          I am especially interested in natural language understanding and reasoning: turning everyday language into clear, structured tasks. My goal is to grow into a software developer who builds thoughtful, practical applications. I am currently researching ideas for my next work.
        </p>
      </div>
    ),
  },
];

export interface ProjectItem {
  id: string;
  numberLabel: string;
  title: string;
  subtitle: string;
  techStack: string[];
  bullets: string[];
  placeholderBg: string;
  placeholderTextColor: string;
  imageSrc?: string;
  githubUrl?: string;
  liveUrl?: string;
}

export const projectsData: ProjectItem[] = [
  {
    id: 'project-1',
    numberLabel: 'Project 1',
    title: 'Online Course Registration',
    subtitle: 'Course selection & registration portal',
    techStack: ['Python', 'Flask', 'SQLite', 'SQLAlchemy', 'HTML', 'CSS'],
    bullets: [
      'Built a Flask application with student registration, login, and an authenticated dashboard.',
      'Allows students to browse available courses and register while available seat counts are checked and updated.',
    ],
    placeholderBg: 'bg-[#e9e8e5]',
    placeholderTextColor: 'text-slate-800',
    githubUrl: 'https://github.com/thanujdadi-hub/online-course-registration',
  },
  {
    id: 'project-2',
    numberLabel: 'Project 2',
    title: 'Bunny Diary',
    subtitle: 'A personal digital diary with mood tracking',
    techStack: ['React', 'Vite', 'Express', 'Node.js', 'JWT', 'Tailwind CSS'],
    bullets: [
      'Created a diary app for writing, editing, deleting, pinning, favoriting, archiving, and exporting entries as TXT or PDF.',
      'Includes account authentication, autosave, mood tracking, keyword search, a calendar, and dashboard statistics.',
    ],
    placeholderBg: 'bg-[#dce8ee]',
    placeholderTextColor: 'text-slate-800',
    imageSrc: bunnyDiaryDashboard,
    githubUrl: 'https://github.com/thanujdadi-hub/bunnies-diary',
    liveUrl: 'https://bunnies-diary.vercel.app/login',
  },
  {
    id: 'project-3',
    numberLabel: 'Project 3',
    title: 'Smart Cafeteria',
    subtitle: 'Launch Pad Hack Fest • NSRIT • 2026',
    techStack: [],
    bullets: [
      "Worked on a Smart Cafeteria project for NSRIT's Launch Pad Hack Fest on 30 April 2026.",
      'Project participation is listed here; no award, placing, or public repository was provided.',
    ],
    placeholderBg: 'bg-[#e8e8ef]',
    placeholderTextColor: 'text-slate-800',
  },
];

export interface FaqItemData {
  question: string;
  answer: React.ReactNode;
}

export const faqItemsData: FaqItemData[] = [
  {
    question: 'Education & Qualifications',
    answer: (
      <div className="space-y-1.5 font-sans">
        <h4 className="font-bold text-slate-900 text-base sm:text-lg">
          B.Tech — Computer Science and Engineering
        </h4>
        <p className="text-slate-600 text-sm">NSRIT</p>
        <div className="text-xs font-mono text-slate-500 mt-1">2025 – 2029</div>
        <p className="text-slate-700 text-sm">Current CGPA: 8.36</p>
        <p className="text-slate-700 text-sm">
          Additional qualifications: Cybersecurity and AWS Cloud certifications.
        </p>
      </div>
    ),
  },
  {
    question: 'Independent Development',
    answer: (
      <div className="space-y-2 font-sans text-sm sm:text-base leading-relaxed text-slate-700">
        <div className="text-xs font-mono text-slate-500 mb-2">Personal & Academic Projects</div>
        <p>
          Currently focused on building and improving independent software projects alongside my B.Tech studies. My listed work includes an Online Course Registration application and Bunny Diary.
        </p>
        <p>No formal internship experience is listed at this time.</p>
      </div>
    ),
  },
  {
    question: 'Technical Interests & Learning',
    answer: (
      <div className="space-y-2 font-sans text-sm sm:text-base leading-relaxed text-slate-700">
        <p>
          Interested in full-stack development, knowledge-rich applications, and natural language understanding and reasoning.
        </p>
        <p>
          Currently learning and working with C, Python, Java, HTML, CSS, React, Flask, Django, Git, MySQL, AWS, and Linux.
        </p>
      </div>
    ),
  },
  {
    question: 'Hackathons & Activities',
    answer: (
      <div className="space-y-2 font-sans text-sm sm:text-base leading-relaxed text-slate-700">
        <h4 className="font-bold text-slate-900">Launch Pad Hack Fest</h4>
        <p className="text-xs font-mono text-slate-500">NSRIT • 30 April 2026</p>
        <ul className="space-y-1.5 list-disc pl-4">
          <li>Project: Smart Cafeteria.</li>
          <li>Participation recorded; no award or placement was reported.</li>
        </ul>
      </div>
    ),
  },
  {
    question: 'Certifications & Specializations',
    answer: (
      <div className="space-y-2.5 font-sans text-sm sm:text-base leading-relaxed text-slate-700">
        <div className="text-xs font-mono text-slate-500 mb-2">2026</div>
        <ul className="space-y-2 list-none p-0">
          <li className="border-b border-slate-200/60 pb-1.5">
            <span className="font-medium text-slate-900">Prompt Engineering</span>
            <span className="block text-xs text-slate-500">Udemy • 2026</span>
          </li>
          <li className="border-b border-slate-200/60 pb-1.5">
            <span className="font-medium text-slate-900">Using Gen AI & AI Agent in Software Automation Testing</span>
            <span className="block text-xs text-slate-500">Udemy • 2026</span>
          </li>
          <li className="border-b border-slate-200/60 pb-1.5 flex items-center justify-between gap-2">
            <span>
              <span className="font-medium text-slate-900">AI Agents and Agentic AI for ALL</span>
              <span className="block text-xs text-slate-500">Infosys • 2026</span>
            </span>
            <a href="https://verify.onwingspan.com" target="_blank" rel="noopener noreferrer" className="text-xs font-mono text-indigo-600 hover:text-indigo-800 underline flex-shrink-0">Verify ↗</a>
          </li>
          <li className="flex items-center justify-between gap-2">
            <span>
              <span className="font-medium text-slate-900">Introduction to Artificial Intelligence</span>
              <span className="block text-xs text-slate-500">Infosys • 2026</span>
            </span>
            <a href="https://verify.onwingspan.com" target="_blank" rel="noopener noreferrer" className="text-xs font-mono text-indigo-600 hover:text-indigo-800 underline flex-shrink-0">Verify ↗</a>
          </li>
        </ul>
      </div>
    ),
  },
];
