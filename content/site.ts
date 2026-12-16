import { R2 } from "./cdn";
import { experience } from "./experience";
import { SiteConfig } from "./schema";

/** One Work menu link per company, newest role first (Double Raven appears once). */
const workLinks = experience
  .filter((e, i, all) => all.findIndex((x) => x.shortName === e.shortName) === i)
  .map((e) => ({ label: e.shortName, href: `/portfolio/${e.slug}` }));

const socials = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/mitchell-wintrow/", external: true },
  { label: "GitHub", href: "https://github.com/mrrobotisreal", external: true },
  { label: "Medium", href: "https://medium.com/@90mitchwintrow", external: true },
  { label: "X", href: "https://x.com/mitchwintrow", external: true },
  { label: "YouTube", href: "https://www.youtube.com/@mitchwintrow", external: true },
  { label: "Linktree", href: "https://linktr.ee/wintrow", external: true },
];

export const site = SiteConfig.parse({
  baseUrl: "https://www.winapps.io",
  siteName: "WinApps.io",
  nav: [
    {
      label: "Projects",
      href: "/projects",
      children: [
        { label: "Media Manipulator", href: "/projects/media-manipulator" },
        { label: "Sicilia", href: "/projects/sicilia" },
        { label: "Сумрак", href: "/projects/sumrak" },
        { label: "Сумрак Hotel", href: "/projects/sumrak-hotel" },
        { label: "CreaTV", href: "/projects/creatv" },
        { label: "All projects", href: "/projects" },
      ],
    },
    {
      label: "Work",
      href: "/portfolio",
      children: [...workLinks, { label: "All", href: "/portfolio" }],
    },
    { label: "Blog", href: "/blog" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ],
  footer: {
    copyrightHolder: "WinApps",
    rightsNotice: "All rights reserved",
    email: "mitchellwintrow@gmail.com",
    socials,
  },
  copy: {
    home: {
      greeting: "Hi, I'm",
      introVideo: {
        kind: "video",
        src: `${R2}/NewestIntroVideo_720.mp4`,
        poster: "/intro-video-poster.jpg",
        alt: "WinApps intro animation: glass cubes floating over a dark circuit-board city",
        width: 1280,
        height: 720,
      },
      // Mitch's 136 s WinApps promo (HyperFrames, 16:9, 2026-10-30, the Luminous Uplift cut); the poster is its end card.
      promoFilm: {
        kind: "video",
        src: `${R2}/winapps-promo-B-final.mp4`,
        poster: "/winapps-promo-poster.webp",
        alt: "WinApps promo film: three products, one maker. Media Manipulator converts a photo, cuts out a background, strips 120 metadata tags, blurs faces and edits in Darkroom; Сумрак runs a review, the 60-second quest, the hotel lessons, a spoken bank scenario and a horror story read aloud; CreaTV plays an episode, posts a comment that arrives in Studio, and shows analytics, memberships and the creator principles; ending on the WinApps lockup and winapps.io",
        width: 1920,
        height: 1080,
      },
      ctaEmail: "Email",
      ctaResume: "Resume",
      ctaBuilding: "See what I'm building",
      buildingHeading: "My media toolkit",
      readCaseStudy: "Read the case study",
      flagshipHeading: "Flagship projects",
      workHeading: "Work history",
      moreProjectsHeading: "More projects",
      blogHeading: "Writing",
      skillsHeading: "Skills",
    },
    pages: {
      about: {
        title: "About Mitchell Wintrow",
        intro: "Senior software engineer across mobile, web and backend systems.",
        description:
          "Mitchell Wintrow is a senior software engineer at People Inc. who builds Media Manipulator and Сумрак outside work.",
      },
      contact: {
        title: "Contact",
        intro: "Email is the fastest way to reach me. My resume is below.",
        description: "Contact Mitchell Wintrow by email, find him on GitHub, LinkedIn, X, Medium and YouTube, or download his resume.",
      },
      blog: {
        title: "Blog",
        intro: "Writing about what I build, plus technical posts and tutorials published on Medium.",
        description: "Blog posts by Mitchell Wintrow: building Сумрак, his Russian-learning app, plus React, JavaScript, GitHub READMEs and HTTPS on EC2.",
      },
      portfolio: {
        title: "Work history",
        intro: "Where I've worked and what I built there.",
        description:
          "Mitchell Wintrow's work history, from People Inc., Amazon Web Services and VMware to contract and part-time roles at early-stage companies.",
      },
      projects: {
        title: "Projects",
        intro: "Play my games, watch the trailers and explore my software projects.",
        description:
          "Play Sicilia and Sumrak Hotel or watch their trailers. Explore Media Manipulator, Сумрак and other projects by Mitchell Wintrow.",
      },
      privacy: {
        title: "Privacy",
        intro: "What this site measures, what it never does, and how to opt out.",
        description:
          "How winapps.io measures visits with its own first-party analytics: what is collected, what is not, where it is kept, for how long, and how to opt out.",
      },
      home: {
        title: "Mitch Wintrow — Senior Software Engineer",
        intro: "",
        description:
          "Explore Mitch Wintrow’s projects, from Sicilia and Sumrak Hotel to Media Manipulator and Сумрак. Watch the game trailers and try both games online.",
      },
    },
    labels: {
      home: "Home",
      present: "Present",
      archived: "Archived",
      highlights: "Highlights",
      tech: "Tech",
      links: "Links",
      gallery: "Gallery",
      viewProject: "View project",
      viewRole: "View role",
      readPost: "Read the post",
      readArticle: "Read the article",
      allPosts: "All posts",
      readOnX: "view the post on X",
      projectArticle: {
        eyebrow: "The story behind it",
        body: "Why I built Сумрак, and a tour of everything inside it, in my own words.",
        cta: "Read the full article",
      },
      liveSite: "Live site",
      source: "Source",
      employment: {
        "full-time": "Full-time",
        "part-time": "Part-time",
        contract: "Contract",
        apprenticeship: "Apprenticeship",
      },
      education: "Education",
      languages: "Languages",
      personal: "Outside work",
      experience: "Experience",
      email: "Email",
      resumePdf: "Resume (PDF)",
      resumeDocx: "Resume (Word)",
      socials: "Elsewhere",
      notFoundTitle: "Page not found",
      notFoundBody: "That page doesn't exist or has moved.",
      toggleTheme: "Toggle theme",
      openMenu: "Open menu",
      menu: "Menu",
      resume: "Resume",
      sponsored: "Sponsored",
      forAgents: "For AI agents: /llms.txt",
      audioLanguage: "Language:",
      radioPlayer: {
        play: "Play {{title}}",
        pause: "Pause {{title}}",
        seek: "Seek {{title}}",
        position: "{{current}} of {{total}}",
        onAir: "On air",
      },
      soundOn: "Sound on",
      soundOff: "Sound off",
      mmJobsCompleted: "jobs completed on Media Manipulator",
      consent: {
        region: "Privacy choices",
        message: "This site counts visits. Allow analytics?",
        allow: "Allow",
        decline: "No thanks",
        privacy: "Privacy",
        choices: "Privacy choices",
      },
    },
  },
  excludeFromSitemap: [
    "/redirects/photos/albums/*",
    "/download/*",
    "/products/journey-app/contact/form",
  ],
  excludeFromLlms: [
    "/redirects/photos/albums/*",
    "/download/*",
    "/products/journey-app/contact/form",
  ],
});
