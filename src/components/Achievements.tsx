import { Medal } from 'lucide-react';
import { SplitText } from './SplitText';

const lead = {
  title: 'Inter IIT Tech Meet 15.0',
  result: 'Silver medal, 2nd of 23 IITs',
  organization: 'High Prep – Sarvam AI',
  description:
    'Represented IIT (ISM) Dhanbad in the High Prep problem statement, building a real-time Hindi-to-English speech-to-speech translation system.',
};

const achievements = [
  {
    title: 'Hackathon Participant',
    organization: 'AI Hackathons & Hackfest',
    description:
      'Competed in Hackfest 2025, GSIH and the Gemma 3n Impact Challenge, working on real-world problem statements under time constraints.',
  },
  {
    title: 'Machine Learning Specialization',
    organization: 'Coursera',
    description:
      'Completed a comprehensive ML specialization covering supervised learning, unsupervised learning, and model evaluation.',
  },
  {
    title: 'AI Engineer Certification',
    organization: 'Simplilearn',
    description:
      'Certified AI Engineer with hands-on exposure to machine learning workflows, model building, and deployment concepts.',
  },
  {
    title: 'Deep Learning Certificate',
    organization: 'Coursera',
    description:
      'Completed deep learning coursework covering neural networks, optimization, and practical model training concepts.',
  },
  {
    title: 'Competitive Programming',
    organization: 'Codeforces & LeetCode',
    description: 'Pupil on Codeforces (peak rating 1222), with 300+ problems solved across LeetCode and Codeforces.',
  },
  {
    title: 'Project-Based Learning',
    organization: 'Personal & Academic Projects',
    description:
      'Built multiple end-to-end ML and web projects including placement prediction, spam classification, and automation tools.',
  },
];

export const Achievements = () => (
  <section id="achievements" className="py-20 md:py-28">
    <div className="wrap">
      <h2 className="text-3xl font-semibold tracking-tight md:text-4xl" data-words>
        <SplitText>Achievements & Certifications</SplitText>
      </h2>
      <p className="lead mt-3 max-w-[48ch]" data-reveal>
        Certifications, competitions, and milestones from my learning journey
      </p>

      <div className="mt-14 md:mt-24">
        <h3 className="display text-[clamp(3rem,11vw,10.5rem)] !leading-[0.9]" data-words>
          <SplitText>{lead.title}</SplitText>
        </h3>
        <p className="mt-6 flex items-center gap-3 text-[clamp(1.5rem,3.6vw,3.25rem)] font-semibold leading-tight tracking-tight md:mt-8 md:gap-5" data-reveal>
          <Medal aria-hidden="true" className="h-[1.1em] w-[1.1em] shrink-0 text-accent" strokeWidth={1.75} />
          {lead.result}
        </p>
        <div className="mt-8 grid gap-3 md:grid-cols-12 md:gap-8" data-reveal>
          <p className="text-xl font-medium text-primary md:col-span-4 md:text-2xl">{lead.organization}</p>
          <p className="lead md:col-span-7">{lead.description}</p>
        </div>
      </div>

      <ul className="mt-20 md:mt-32">
        {achievements.map((item) => (
          <li
            key={item.title}
            className="group grid gap-x-8 gap-y-2 border-t py-8 last:border-b md:grid-cols-12 md:items-baseline"
            data-reveal
          >
            <h3 className="stretchy text-2xl font-semibold tracking-tight md:col-span-5 md:text-[1.75rem]">{item.title}</h3>
            <p className="text-lg font-medium text-muted-foreground md:col-span-3">{item.organization}</p>
            <p className="text-muted-foreground md:col-span-4">{item.description}</p>
          </li>
        ))}
      </ul>
    </div>
  </section>
);
