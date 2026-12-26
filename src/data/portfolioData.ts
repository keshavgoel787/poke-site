export type RosterTab = 'experience' | 'projects' | 'interests';

export type ProfessionalMove = { name: string; skill: string };

export type CareerEntry = {
  id: string;
  dexNumber?: number;
  creatureName: string;
  organization: string;
  role: string;
  category: 'Experience' | 'Project' | 'Interest';
  cardMetadata: string;
  dates?: string;
  location?: string;
  highlight: string;
  result?: string;
  award?: 'gold' | 'silver';
  context?: string;
  media?: { src: string; alt: string };
  walkthrough?: [string, string, string];
  professionalType: string;
  moves: ProfessionalMove[];
  spriteId: string;
  link?: { label: string; href: string };
};

export type Roster = {
  id: RosterTab;
  label: string;
  entries: CareerEntry[];
};

export type ProfessionalLink = { label: string; href: string };

export type TrainerProfile = {
  name: string;
  school: string;
  graduation: string;
  major: string;
  hometown: string;
  links: ProfessionalLink[];
};

const moves = (...skills: string[]): ProfessionalMove[] =>
  skills.map((skill) => ({ name: skill, skill }));

export const rosterTabs: Roster[] = [
  {
    id: 'experience',
    label: 'Experience',
    entries: [
      {
        id: 'amazon',
        dexNumber: 1,
        creatureName: 'AWS',
        organization: 'Amazon Web Services (AWS)',
        role: 'Software Development Engineer Intern',
        category: 'Experience',
        cardMetadata: 'Aug 2026 - Oct 2026',
        dates: 'Aug 2026 - Oct 2026',
        location: 'Seattle, WA',
        highlight:
          'Built a Python service automating Entra app scoping and auth flows, cutting security review from 4 weeks to 2 hours per ticket.',
        professionalType: 'Cloud Engineering',
        moves: moves(
          'Python',
          'AWS Lambda',
          'MCP / AgentCore Gateway',
          'TypeScript CDK',
          'IAM / CloudWatch',
        ),
        context: 'Security reviewers needed to check access scopes and sign-in flows for Microsoft Entra applications.',
        result: 'Cut security review from 4 weeks to 2 hours per ticket.',
        spriteId: 'amazon',
      },
      {
        id: 'draftkings',
        dexNumber: 2,
        creatureName: 'DraftKings',
        organization: 'DraftKings',
        role: 'Software Engineering Intern',
        category: 'Experience',
        cardMetadata: 'Jun 2026 - Aug 2026',
        dates: 'Jun 2026 - Aug 2026',
        location: 'Boston, MA',
        highlight:
          'Built a LangGraph agent querying Snowflake across 3 verticals, cutting cloud-cost analysis by 20 hours per week.',
        professionalType: 'Software Engineering',
        moves: moves(
          'LangGraph',
          'Snowflake',
          'TypeScript StateGraph',
          'Kubernetes / Flux',
          'Terraform / Datadog',
        ),
        context: 'Teams needed a faster way to investigate cloud spending across three business areas.',
        result: 'Saved 20 hours a week on cloud cost analysis.',
        spriteId: 'draftkings',
      },
      {
        id: 'gerstein-lab',
        dexNumber: 9,
        creatureName: 'Yale Gerstein Lab',
        organization: 'Yale Gerstein Lab',
        role: 'Computer Science Research Assistant',
        category: 'Experience',
        cardMetadata: 'Oct 2026 - Present',
        dates: 'Oct 2026 - Present',
        highlight: 'My kinship algorithm classified all 206,609 pairs the same way as PLINK 2.',
        professionalType: 'Computational Genomics',
        moves: moves('Python', 'NumPy', 'PLINK 2', 'Circom'),
        context: 'I analyze DNA to estimate how closely two people are related. I also built a prototype that verifies a family relationship without revealing either person’s genetic data.',
        result: 'Matched PLINK 2 on all 206,609 pairs tested.',
        link: { label: 'View Research', href: 'https://github.com/keshavgoel787/gerstein-lab-research' },
        spriteId: 'gerstein-lab',
      },
      {
        id: 'procuremateai',
        dexNumber: 3,
        creatureName: 'ProcureMate AI',
        organization: 'ProcureMate AI',
        role: 'Software Engineering Intern',
        category: 'Experience',
        cardMetadata: 'Jan 2026 - May 2026',
        dates: 'Jan 2026 - May 2026',
        location: 'Boston, MA',
        highlight:
          'Built a computer vision system across 20+ dental offices, eliminating 15+ hours per week of manual work per office.',
        professionalType: 'Computer Vision',
        moves: moves('Node.js', 'S3', 'Vercel', 'Roboflow', 'Claude API'),
        context: 'Dental offices needed a faster way to check inventory without counting supplies by hand.',
        result: 'Automated inventory at 20+ dental offices.',
        spriteId: 'procuremateai',
      },
      {
        id: 'johnson-johnson',
        dexNumber: 4,
        creatureName: 'Johnson & Johnson',
        organization: 'Johnson & Johnson',
        role: 'Software Engineering Co-op',
        category: 'Experience',
        cardMetadata: 'Jun 2025 - Dec 2025',
        dates: 'Jun 2025 - Dec 2025',
        location: 'Raritan, NJ',
        highlight:
          'Built Node.js Slack microservices delivering trial data on demand, eliminating 15 hours per week of manual exports.',
        professionalType: 'AI/ML Engineering',
        moves: moves('Node.js', 'Microsoft Graph', 'SharePoint', 'Kubernetes', 'AWS Athena', 'S3'),
        context: 'I connected Slack to SharePoint for 350 researchers across 30 clinical trials.',
        result: 'Saved 15 hours a week on clinical trial data exports.',
        spriteId: 'johnson-johnson',
      },
      {
        id: 'wps-data-lab',
        dexNumber: 5,
        creatureName: 'WPS Data Lab',
        organization: 'WPS Data Lab',
        role: 'Data Science Research Assistant',
        category: 'Experience',
        cardMetadata: 'Oct 2024 - Oct 2026',
        dates: 'Oct 2024 - Oct 2026',
        location: 'Boston, MA',
        highlight:
          'Built a 539-observation state-year panel and hierarchical REML models explaining 77% of enforcement variation.',
        professionalType: 'Data Science Research',
        moves: moves('Python', 'statsmodels', 'Hierarchical REML', 'Panel Data'),
        context: 'I co-authored a paper published in the American Journal of Industrial Medicine. I combined EPA records with injury and staffing data to study how states enforce agricultural worker protections.',
        result: 'Co-authored a paper in the American Journal of Industrial Medicine.',
        link: { label: 'View Research', href: 'https://github.com/keshavgoel787/WPS-Data-Lab' },
        spriteId: 'wps-data-lab',
      },
    ],
  },
  {
    id: 'projects',
    label: 'Projects',
    entries: [
      {
        id: 'remetra',
        dexNumber: 6,
        creatureName: 'Remetra',
        organization: 'Remetra',
        role: 'Autoimmune symptom-tracking application',
        category: 'Project',
        cardMetadata: 'React Native · FastAPI · PostgreSQL',
        highlight:
          'Shipped a cross-platform iOS and Android symptom-tracking app used by 250 users logging 10K+ entries.',
        professionalType: 'Health Technology',
        moves: moves('React Native', 'FastAPI', 'PostgreSQL / pgvector', 'Gemini', 'Docker'),
        context: 'Remetra helps people with autoimmune conditions compare meals with symptoms to spot possible food triggers. I used six clinical guides to tag foods and ranked possible triggers for each person.',
        result: '250 users logged 10K+ entries.',
        walkthrough: ['Log a meal', 'Log symptoms', 'View insights'],
        link: { label: 'View on GitHub', href: 'https://github.com/GenerateNU/remetra' },
        spriteId: 'remetra',
      },
      {
        id: 'forgetmenot',
        dexNumber: 7,
        creatureName: 'ForgetMeNot',
        organization: 'ForgetMeNot',
        role: 'AI dementia-care platform',
        category: 'Project',
        cardMetadata: 'FastAPI · Snowflake · Gemini',
        highlight: 'Built an AI dementia-care platform that placed 2nd at HackRU among 300 teams.',
        professionalType: 'AI Application',
        moves: moves(
          'FastAPI',
          'Snowflake Cortex',
          'Gemini',
          'ElevenLabs',
          'GCS',
          'Next.js',
          'React',
          'OpenCV',
        ),
        context: 'ForgetMeNot turns family photos and familiar voices into narrated memories for people living with dementia. I indexed faces in Snowflake so the app could find matching photos and their stories.',
        result: '2nd at HackRU among 300 teams',
        award: 'silver',
        media: { src: '/projects/forgetmenot.png', alt: 'ForgetMeNot portal with selectable memory topics around a blue flower' },
        link: { label: 'View on GitHub', href: 'https://github.com/keshavgoel787/ForgetMeNot' },
        spriteId: 'forget-me-not',
      },
      {
        id: 'breathe-easy',
        dexNumber: 8,
        creatureName: 'BreatheEasy',
        organization: 'BreatheEasy',
        role: 'Lower-pollution navigation application',
        category: 'Project',
        cardMetadata: 'Flutter · Dart · Google Maps',
        highlight:
          'Placed 1st at CSBase Hacks among 250 teams with a lower-pollution navigation app.',
        professionalType: 'Mobile Engineering',
        moves: moves('Flutter', 'Dart', 'Google Maps API', 'Shelf', 'Docker'),
        context: 'BreatheEasy ranks walking routes by air quality so pedestrians can choose a route with less pollution. I built the Dart backend to balance air quality, distance and travel time.',
        result: '1st at CSBase Hacks among 250 teams',
        award: 'gold',
        media: { src: '/projects/breathe-easy.png', alt: 'BreatheEasy showing a walking route with travel time, distance and air quality' },
        link: { label: 'View on GitHub', href: 'https://github.com/Joeweh/BreatheEasy' },
        spriteId: 'breathe-easy',
      },
    ],
  },
  {
    id: 'interests',
    label: 'Interests',
    entries: [
      { id: 'bhangra', creatureName: 'Bhangra', organization: 'Bhangra', role: 'Captain', category: 'Interest', cardMetadata: 'Dance · Performance', highlight: '', professionalType: 'Interest', moves: [], spriteId: 'bhangra' },
      { id: 'sigma-beta-rho', creatureName: 'Sigma Beta Rho', organization: 'Sigma Beta Rho', role: 'Fundraising & Academic Lead', category: 'Interest', cardMetadata: 'Leadership · Community', highlight: '', professionalType: 'Interest', moves: [], spriteId: 'sigma-beta-rho' },
      { id: 'games-collecting', creatureName: 'Games & Collecting', organization: 'Games & Collecting', role: 'Pokémon · Destiny\u00a02 · League · Elden\u00a0Ring', category: 'Interest', cardMetadata: 'Cards · Games', highlight: '', professionalType: 'Interest', moves: [], spriteId: 'games-collecting' },
      { id: 'reading', creatureName: 'Entertainment', organization: 'Entertainment', role: 'Books, movies & shows', category: 'Interest', cardMetadata: 'Favorites', highlight: '', professionalType: 'Interest', moves: [], spriteId: 'reading' },
      { id: 'music', creatureName: 'Music', organization: 'Music', role: 'House & R&B', category: 'Interest', cardMetadata: 'Listen · Discover', highlight: '', professionalType: 'Interest', moves: [], spriteId: 'music' },
      { id: 'food-explorer', creatureName: 'Food', organization: 'Food', role: 'Trying new restaurants', category: 'Interest', cardMetadata: 'Taste · Explore', highlight: '', professionalType: 'Interest', moves: [], spriteId: 'food-explorer' },
      { id: 'memories', creatureName: 'Memories', organization: 'Memories', role: 'Life in photos', category: 'Interest', cardMetadata: 'Photo album', highlight: '', professionalType: 'Interest', moves: [], spriteId: 'memories' },
      { id: 'fitness', creatureName: 'Fitness', organization: 'Fitness', role: 'Gym & hiking', category: 'Interest', cardMetadata: 'Gym · Hiking', highlight: '', professionalType: 'Interest', moves: [], spriteId: 'gym' },
    ],
  },
];

export function portfolioTitle(entry?: CareerEntry) {
  return entry?.category === 'Project'
    ? entry.creatureName + ' | Keshav Goel'
    : 'Keshav Goel | Software Engineering & Data Science';
}

export const publishedRosterTabs = rosterTabs.filter((roster) => roster.id !== 'interests');

export const trainerProfile: TrainerProfile = {
  name: 'Keshav Goel',
  school: 'Northeastern University',
  graduation: 'May 2028',
  major: 'Data Science',
  hometown: 'Boston, MA',
  links: [
    { label: 'Résumé', href: '/resume.pdf' },
    { label: 'GitHub', href: 'https://github.com/keshavgoel787' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/goel-keshav' },
    { label: 'Email', href: 'mailto:kgoel9657@gmail.com' },
  ],
};

export const getRoster = (tab: RosterTab) => rosterTabs.find((roster) => roster.id === tab);

export const getRosterEntry = (tab: RosterTab, entryId: string) =>
  getRoster(tab)?.entries.find((entry) => entry.id === entryId);
