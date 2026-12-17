import { Code, Palette, Zap, Users } from 'lucide-react';
import { useScrollReveal } from '@/hooks/useScrollReveal';

const highlights = [
  {
    icon: Code,
    title: 'Strong Fundamentals',
    description: 'Solid foundations in data structures, algorithms, and core programming concepts',
  },
  {
    icon: Zap,
    title: 'Model Training at Scale',
    description: 'Fine-tuning LLMs, vision-language and speech models, from LoRA to full fine-tuning and RL, on multi-GPU clusters',
  },
  {
    icon: Palette,
    title: 'Data to Deployment',
    description: 'Building datasets, training pipelines and rigorous evaluations, then serving models in containers',
  },
  {
    icon: Users,
    title: 'Competitions & Teamwork',
    description: 'Inter IIT Tech Meet 15.0, hackathons and competitive programming',
  },
];


export const About = () => {
  const { ref, isVisible } = useScrollReveal();

  return (
    <section id="about" className="py-20 md:py-32">
      <div className="container mx-auto px-6">
        <div ref={ref} className={`transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
          <div className="text-center mb-16">
            <h2 className="section-heading">
              About <span className="gradient-text">Me</span>
            </h2>
            <p className="section-subheading mx-auto">
              An ML engineer in training who builds models end to end, from data to deployment
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* About Text */}
            <div className="space-y-6">
              <p className="text-lg text-muted-foreground leading-relaxed">
                I’m a B.Tech student at IIT (ISM) Dhanbad who builds machine learning systems end to end: data pipelines, model training, evaluation and deployment. At Inter IIT Tech Meet 15.0 (High Prep, Sarvam AI) I worked on SarvaVaani, a real-time Hindi-to-English speech-to-speech translator, from a 200-hour Hindi dataset to a 3.1B-parameter streaming model fine-tuned with SFT and GRPO reinforcement learning. I care about reproducibility, honest evaluation and measurable impact.
              </p>
              <ul className="text-lg text-muted-foreground leading-relaxed list-disc pl-6 space-y-1">
                <li>Fine-tuning LLMs, vision-language and speech models (LoRA, full fine-tuning, RL)</li>
                <li>Training on multi-GPU clusters with PyTorch DDP and Slurm</li>
                <li>Shipping models as APIs and streaming services with Docker</li>
                <li>Strong foundations in DSA and competitive programming</li>
              </ul>

              <div className="flex flex-wrap gap-4 pt-4">
                <div className="glass-card px-4 py-2 rounded-full">
                  <span className="text-primary font-medium">2nd</span>
                  <span className="text-muted-foreground ml-2">Year Student</span>
                </div>
                <div className="glass-card px-4 py-2 rounded-full">
                  <span className="text-primary font-medium">10+</span>
                  <span className="text-muted-foreground ml-2">Projects Completed</span>
                </div>
                <div className="glass-card px-4 py-2 rounded-full">
                  <span className="text-primary font-medium">1200+</span>
                  <span className="text-muted-foreground ml-2">Codeforces Rating</span>
                </div>
              </div>
            </div>

            {/* Highlights Grid */}
            <div className="grid sm:grid-cols-2 gap-6">
              {highlights.map((item, index) => (
                <div
                  key={item.title}
                  className={`skill-card transition-all duration-500 ${
                    isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
                  }`}
                  style={{ transitionDelay: `${index * 100}ms` }}
                >
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                    <item.icon className="text-primary" size={24} />
                  </div>
                  <h3 className="font-display font-semibold text-lg mb-2">{item.title}</h3>
                  <p className="text-muted-foreground text-sm">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
