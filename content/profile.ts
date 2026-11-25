import { R2_LEGACY } from "./cdn";
import { Profile } from "./schema";

const skill = (name: string, file: string) => ({ name, icon: `${R2_LEGACY}/WinApps%3Askills%3A${file}` });
import { site } from "./site";

export const profile = Profile.parse({
  name: "Mitchell Wintrow",
  shortName: "Mitch Wintrow",
  title: "Senior Software Engineer",
  positioning:
    "I build mobile ad tech for the People app by day and ship my own products at night: Media Manipulator, a browser media toolkit and video editor, and Сумрак, a Russian-learning app built for one student.",
  bio: [
    "I'm a senior software engineer who works across mobile, web, and backend systems. At People Inc. I'm on the People mobile app's ad revenue team, where I built the prebidding integrations and led the design of the ads configuration system. Part-time, I'm also the sole engineer at Double Raven Solutions.",
    "Outside work I build products end to end. Media Manipulator is a browser media toolkit with a multi-track video editor called Darkroom, running on GPU servers I operate myself, and it is my main product focus. Сумрак (Sumrak) is a Russian-learning app I built for myself, and it is the most complete piece of software I've made. CreaTV, the creator-first video platform I founded, is on hold while I focus on Media Manipulator.",
    "I'm learning Russian seriously, with Ukrainian and Hebrew alongside it. Most of what I build outside work exists to help me learn faster.",
  ],
  email: "mitchellwintrow@gmail.com",
  location: "Colorado, USA",
  socials: site.footer.socials,
  resume: {
    pdf: "/MitchellWintrow_Resume.pdf",
    docx: "/MitchellWintrow_Resume.docx",
  },
  education: [
    {
      school: "Hack Reactor",
      credential: "Software Engineering Immersive",
      dates: { start: "2022-02", end: "2022-05" },
      note: "Voted class president.",
    },
  ],
  languages: [
    { name: "Russian", level: "B1, studying" },
    { name: "Ukrainian", level: "Studying" },
    { name: "Hebrew", level: "Studying" },
  ],
  personal: [
    "I run a home-lab GPU server that hosts my AI workloads and Winny, this site's assistant.",
  ],
  skills: [
    {
      group: "Backend",
      items: [
        skill("Java", "JavaLogo.webp"),
        skill("Python", "PythonLogo.webp"),
        skill("LightFM", "LightFM_Logo.webp"),
        skill("Go", "GoLogo.webp"),
        skill("Docker", "DockerLogo.webp"),
        skill("Kubernetes", "KubernetesLogo.webp"),
        skill("PostgreSQL", "PostgresLogo.webp"),
        skill("MySQL", "mysql_logo.webp"),
        skill("MongoDB", "MongoLeaf.webp"),
        skill("Firebase", "firebase_logo.webp"),
        skill("GraphQL", "GraphQLLogo.webp"),
        skill("Let's Encrypt", "LetsEncryptLogo.webp"),
        skill("Kotlin", "Kotlin_Icon.webp"),
        skill("Vercel", "Vercel_logo.svg"),
      ],
    },
    {
      group: "Frontend",
      items: [
        skill("TypeScript", "TypescriptLogo.webp"),
        skill("JavaScript", "JavaScriptLogo.webp"),
        skill("React", "ReactLogo.webp"),
        skill("React Query", "ReactQueryLogo.webp"),
        skill("Testing Library", "TestingLibraryLogo.webp"),
        skill("Cypress", "CypressLogo.webp"),
        skill("Svelte", "Svelte_Logo.webp"),
        skill("Webpack", "WebpackLogo.webp"),
        skill("Next.js", "NextJS_Logo.jpeg"),
        skill("Vite", "vite_Logo.svg"),
      ],
    },
    {
      group: "Mobile",
      items: [
        skill("Kotlin", "Kotlin_Icon.webp"),
        skill("Swift", "SwiftLogo.webp"),
        skill("Dart", "DartLogo.webp"),
        skill("Flutter", "FlutterLogo.webp"),
        skill("TypeScript", "TypescriptLogo.webp"),
        skill("JavaScript", "JavaScriptLogo.webp"),
        skill("React Native", "ReactLogo.webp"),
        skill("React Query", "ReactQueryLogo.webp"),
        skill("Expo", "ExpoLogoWithBackground.webp"),
      ],
    },
  ],
});
