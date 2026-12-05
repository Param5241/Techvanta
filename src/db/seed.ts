import { count, eq } from 'drizzle-orm';
import { db } from './index.ts';
import {
  roles,
  services,
  technologies,
  websiteContent,
  websiteSettings,
} from './schema.ts';

let seedPromise: Promise<void> | null = null;

async function runSeed() {
  // 1. Ensure roles exist
  const existingRoles = await db.select().from(roles);
  if (existingRoles.length === 0) {
    await db
      .insert(roles)
      .values([
        {
          name: 'admin',
          description: 'Full access to website management, enquiries, users, and system settings.',
          permissions: [
            'content:manage',
            'services:manage',
            'technologies:manage',
            'enquiries:manage',
            'users:manage',
            'settings:manage',
            'media:upload',
          ],
        },
        {
          name: 'user',
          description: 'Standard authenticated client account with profile access only.',
          permissions: ['profile:read', 'profile:update'],
        },
      ])
      .onConflictDoNothing();
  }

  // 2. Ensure website settings exist
  const [settingsCount] = await db.select({ value: count() }).from(websiteSettings);
  if (!settingsCount || Number(settingsCount.value) === 0) {
    await db.insert(websiteSettings).values({
      companyName: 'Techvanta Solutions',
      tagline: 'Innovate. Develop. Transform.',
      logoUrl: '/assets/aistudio/Logo_2d6dc28f.png',
      contactEmail: 'techvantasolutions1@gmail.com',
      contactPhone: '',
      address: 'SG Highway, Prahlad Nagar, Ahmedabad, Gujarat 380015, India',
      linkedinUrl: 'https://www.linkedin.com/company/techvanta-solutions',
      githubUrl: '',
      twitterUrl: '',
      footerCopyright: '© 2026 Techvanta Solutions. All rights reserved.',
      footerSummary:
        'Enterprise software engineering, web & mobile platforms, cloud DevOps, QA automation, and network systems from Ahmedabad, Gujarat.',
      seoTitle: 'Techvanta Solutions | Innovate. Develop. Transform.',
      seoDescription:
        'Techvanta Solutions is an IT services and technology company in Ahmedabad, Gujarat, India delivering custom software, web & mobile applications, cloud DevOps, QA, and network automation.',
    });
  }

  // 3. Ensure website content sections exist
  const defaultSections = [
    {
      sectionKey: 'hero',
      title: 'Innovating Technology. Building Digital Solutions.',
      subtitle: 'IT Services & Software Engineering · Ahmedabad, Gujarat, India',
      body: 'Techvanta Solutions designs, builds, and automates resilient software, cloud infrastructure, and enterprise networks for ambitious organisations.',
      ctaLabel: 'Contact Us',
      ctaLink: '/contact',
      imageUrl: '',
      extraData: {
        secondaryCtaLabel: 'Explore Services',
        secondaryCtaLink: '/services',
        highlights: [
          { label: 'Core Engineering', value: 'Full-Stack & Python' },
          { label: 'Quality Discipline', value: 'Automated QA Pipelines' },
          { label: 'Cloud & Network', value: 'AWS, Azure & Cisco' },
          { label: 'Headquarters', value: 'Ahmedabad, India' },
        ],
      },
    },
    {
      sectionKey: 'why_us',
      title: 'Why Organisations Partner With Techvanta Solutions',
      subtitle: 'Engineering depth paired with transparent delivery milestones.',
      body: 'Every system we ship is architected for maintainability, automated test coverage, and predictable operational cost.',
      ctaLabel: 'Start a Project',
      ctaLink: '/contact',
      imageUrl: '',
      extraData: {
        reasons: [
          {
            title: '01. End-to-End Technical Ownership',
            description:
              'From UI/UX architecture and backend APIs to automated QA and cloud deployment, one cohesive engineering team owns every layer.',
          },
          {
            title: '02. Automation-First Engineering',
            description:
              'We eliminate manual bottlenecks using Python automation, Pytest/Selenium verification suites, and reproducible CI/CD workflows.',
          },
          {
            title: '03. Infrastructure & Network Fluency',
            description:
              'Unlike pure app agencies, our team bridges application code with Cisco networking, Wireshark diagnostics, and cloud security.',
          },
          {
            title: '04. Transparent Delivery From Ahmedabad',
            description:
              'Direct engineer-to-stakeholder communication, documented architecture decisions, and measurable sprint deliverables.',
          },
        ],
      },
    },
    {
      sectionKey: 'tech_showcase',
      title: 'Production Architecture & Infrastructure Control',
      subtitle: 'Built for uptime, observability, and zero-downtime iteration.',
      body: 'Our engineers combine modern application frameworks with disciplined network automation and cloud operations to keep mission-critical systems fast and secure.',
      ctaLabel: 'View Technology Stack',
      ctaLink: '/technologies',
      imageUrl: '',
      extraData: {},
    },
    {
      sectionKey: 'about',
      title: 'Engineering Reliable Digital Foundations From Ahmedabad',
      subtitle: 'About Techvanta Solutions',
      body: 'Founded in Ahmedabad, Gujarat, Techvanta Solutions is a technology services company focused on solving complex business and infrastructure problems with clean, durable engineering.',
      ctaLabel: 'Speak With Our Team',
      ctaLink: '/contact',
      imageUrl: '',
      extraData: {
        mission:
          'To deliver dependable, cleanly engineered software, automation, and cloud infrastructure that gives businesses measurable operational clarity and speed.',
        vision:
          'To be a trusted global engineering partner originating from Gujarat—recognised for technical rigour, transparent execution, and long-term system reliability.',
        approach:
          'We start with architecture and failure-mode analysis before writing production code. Every release is backed by automated testing, versioned infrastructure, and clear documentation.',
        commitment:
          'We treat client systems as long-lived assets: secure by default, clean to maintain, free of unnecessary complexity, and supported post-launch.',
      },
    },
  ];

  for (const section of defaultSections) {
    const existing = await db
      .select({ id: websiteContent.id })
      .from(websiteContent)
      .where(eq(websiteContent.sectionKey, section.sectionKey));
    if (existing.length === 0) {
      await db.insert(websiteContent).values(section);
    }
  }

  // 4. Ensure 10 core services exist
  const [serviceCount] = await db.select({ value: count() }).from(services);
  if (!serviceCount || Number(serviceCount.value) === 0) {
    await db.insert(services).values([
      {
        slug: 'custom-software-development',
        title: 'Custom Software Development',
        icon: 'Code2',
        shortDescription:
          'Bespoke enterprise platforms, internal tools, and domain-specific software engineered for long-term scalability.',
        fullDescription:
          'We architect and build tailored software systems aligned directly with your operational workflows, compliance requirements, and integration landscape.',
        deliverables: [
          'System architecture & relational data modelling',
          'Modular backend services & REST/GraphQL APIs',
          'Role-based access control & audit trails',
          'Technical documentation & handover training',
        ],
        sortOrder: 1,
        isVisible: true,
      },
      {
        slug: 'website-development',
        title: 'Website Development',
        icon: 'Globe',
        shortDescription:
          'Fast, responsive, SEO-ready corporate and commercial websites built with modern web standards.',
        fullDescription:
          'High-converting business websites engineered for crisp typography, rapid Core Web Vitals performance, accessibility, and effortless content updates.',
        deliverables: [
          'Responsive desktop, tablet & mobile layouts',
          'Technical SEO metadata & structured markup',
          'CMS integration & lead-capture pipelines',
          'Performance optimisation & SSL deployment',
        ],
        sortOrder: 2,
        isVisible: true,
      },
      {
        slug: 'web-application-development',
        title: 'Web Application Development',
        icon: 'LayoutDashboard',
        shortDescription:
          'Interactive SaaS portals, client dashboards, and multi-tenant web applications using React, Node.js, and Django.',
        fullDescription:
          'Full-stack web applications designed for high-density workflows, real-time state synchronisation, and secure multi-user collaboration.',
        deliverables: [
          'React & TypeScript frontend engineering',
          'Node.js or Django API backends',
          'PostgreSQL, MySQL, or MongoDB persistence',
          'Authentication, billing & admin portals',
        ],
        sortOrder: 3,
        isVisible: true,
      },
      {
        slug: 'mobile-application-development',
        title: 'Mobile Application Development',
        icon: 'Smartphone',
        shortDescription:
          'Reliable cross-platform and native-grade mobile apps built for smooth performance on iOS and Android.',
        fullDescription:
          'Customer and workforce mobile applications featuring offline resilience, push notifications, and seamless synchronisation with your cloud backend.',
        deliverables: [
          'iOS & Android application engineering',
          'Offline-capable local caching & sync',
          'Secure token authentication & biometrics',
          'App Store & Play Store release support',
        ],
        sortOrder: 4,
        isVisible: true,
      },
      {
        slug: 'python-development-and-automation',
        title: 'Python Development and Automation',
        icon: 'Terminal',
        shortDescription:
          'Data pipelines, workflow automation scripts, Django backends, and intelligent process tooling in Python.',
        fullDescription:
          'Eliminate repetitive manual tasks and unify fragmented data sources with clean, tested Python services and scheduled automation pipelines.',
        deliverables: [
          'Django & FastAPI backend services',
          'Automated reporting & ETL data pipelines',
          'API integrations & browser/task automation',
          'Scheduled background workers & alerting',
        ],
        sortOrder: 5,
        isVisible: true,
      },
      {
        slug: 'software-testing-and-quality-assurance',
        title: 'Software Testing and Quality Assurance',
        icon: 'ShieldCheck',
        shortDescription:
          'Comprehensive manual and automated QA suites using Selenium, Pytest, and Postman to prevent regressions.',
        fullDescription:
          'Embed quality into every release cycle with deterministic test suites covering UI journeys, API contracts, security boundaries, and load behaviour.',
        deliverables: [
          'End-to-end Selenium browser test suites',
          'Pytest unit & integration test automation',
          'Postman API contract & regression suites',
          'CI pipeline test gating & defect reporting',
        ],
        sortOrder: 6,
        isVisible: true,
      },
      {
        slug: 'networking-and-network-automation',
        title: 'Networking and Network Automation',
        icon: 'Network',
        shortDescription:
          'Enterprise network architecture, Cisco CLI configuration, packet analysis, and Python-driven network automation.',
        fullDescription:
          'Design, troubleshoot, and automate campus and cloud networks with disciplined routing, VLAN segmentation, Wireshark diagnostics, and repeatable configuration scripts.',
        deliverables: [
          'Cisco CLI switching & routing configuration',
          'Python Netmiko/NAPALM config automation',
          'Wireshark packet inspection & bottleneck audits',
          'Topology documentation & failover testing',
        ],
        sortOrder: 7,
        isVisible: true,
      },
      {
        slug: 'cloud-computing-and-devops',
        title: 'Cloud Computing and DevOps',
        icon: 'CloudCog',
        shortDescription:
          'AWS and Azure architecture, Docker containerisation, CI/CD pipelines, and resilient cloud operations.',
        fullDescription:
          'Modernise deployments and infrastructure reliability with containerised workloads, automated pipelines, and cost-aware cloud governance across AWS and Azure.',
        deliverables: [
          'AWS & Microsoft Azure cloud architecture',
          'Docker containerisation & orchestration',
          'Git-driven CI/CD release automation',
          'Monitoring, backups & security hardening',
        ],
        sortOrder: 8,
        isVisible: true,
      },
      {
        slug: 'ui-ux-design',
        title: 'UI/UX Design',
        icon: 'PenTool',
        shortDescription:
          'Research-backed interface systems, wireframes, and accessible design foundations built for clarity.',
        fullDescription:
          'Translate complex technical workflows into calm, intuitive interfaces with clear visual hierarchy, component systems, and WCAG-compliant contrast.',
        deliverables: [
          'Information architecture & user flows',
          'Interactive prototypes & design systems',
          'Responsive component specifications',
          'Usability & accessibility audits',
        ],
        sortOrder: 9,
        isVisible: true,
      },
      {
        slug: 'it-consulting-and-technical-support',
        title: 'IT Consulting and Technical Support',
        icon: 'Headset',
        shortDescription:
          'Strategic architecture guidance, system audits, technology roadmaps, and responsive L2/L3 support.',
        fullDescription:
          'Partner with experienced engineers for architecture reviews, legacy modernisation plans, vendor selection, and reliable ongoing system maintenance.',
        deliverables: [
          'Technology stack & security audits',
          'Cloud cost & performance optimisation',
          'Dedicated SLA maintenance & incident response',
          'Ongoing team enablement & advisory',
        ],
        sortOrder: 10,
        isVisible: true,
      },
    ]);
  }

  // 5. Ensure technologies exist
  const [techCount] = await db.select({ value: count() }).from(technologies);
  if (!techCount || Number(techCount.value) === 0) {
    const defaultTechs = [
      { category: 'Programming', name: 'Python', description: 'Backend services, automation & scripting', sortOrder: 1 },
      { category: 'Programming', name: 'JavaScript', description: 'Full-stack web & TypeScript ecosystems', sortOrder: 2 },
      { category: 'Programming', name: 'Java', description: 'Enterprise backend & Android foundations', sortOrder: 3 },
      { category: 'Frontend', name: 'HTML', description: 'Semantic, accessible web markup', sortOrder: 1 },
      { category: 'Frontend', name: 'CSS', description: 'Modern responsive grid & Tailwind styling', sortOrder: 2 },
      { category: 'Frontend', name: 'React', description: 'Component-driven interactive web UIs', sortOrder: 3 },
      { category: 'Backend', name: 'Node.js', description: 'High-concurrency APIs & server tooling', sortOrder: 1 },
      { category: 'Backend', name: 'Django', description: 'Structured Python web platforms', sortOrder: 2 },
      { category: 'Database', name: 'MySQL', description: 'Reliable relational transactional data', sortOrder: 1 },
      { category: 'Database', name: 'PostgreSQL', description: 'Advanced enterprise SQL & JSONB', sortOrder: 2 },
      { category: 'Database', name: 'MongoDB', description: 'Flexible document-oriented storage', sortOrder: 3 },
      { category: 'Testing', name: 'Selenium', description: 'Automated cross-browser UI testing', sortOrder: 1 },
      { category: 'Testing', name: 'Pytest', description: 'Fast Python unit & integration suites', sortOrder: 2 },
      { category: 'Testing', name: 'Postman', description: 'API validation & contract automation', sortOrder: 3 },
      { category: 'Networking', name: 'Cisco CLI', description: 'Enterprise switch & router configuration', sortOrder: 1 },
      { category: 'Networking', name: 'Wireshark', description: 'Deep packet & protocol diagnostics', sortOrder: 2 },
      { category: 'Networking', name: 'Python Automation', description: 'Programmable network provisioning', sortOrder: 3 },
      { category: 'Cloud and DevOps', name: 'AWS', description: 'Scalable cloud compute, RDS & networking', sortOrder: 1 },
      { category: 'Cloud and DevOps', name: 'Azure', description: 'Enterprise Microsoft cloud workloads', sortOrder: 2 },
      { category: 'Cloud and DevOps', name: 'Docker', description: 'Portable containerised deployments', sortOrder: 3 },
      { category: 'Cloud and DevOps', name: 'Git', description: 'Version control & CI/CD workflows', sortOrder: 4 },
    ];
    await db.insert(technologies).values(defaultTechs);
  }
}

export function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = runSeed().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  return seedPromise;
}
