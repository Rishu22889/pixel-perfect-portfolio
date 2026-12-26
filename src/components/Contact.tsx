import { useState } from 'react';
import { Mail, MapPin, Phone, Send, Github, Linkedin } from 'lucide-react';
import { Magnetic } from './Magnetic';
import { SplitText } from './SplitText';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const contactInfo = [
  {
    icon: Mail,
    label: 'Email',
    value: 'rk1258106@gmail.com',
    href: 'mailto:rk1258106@gmail.com',
  },
  {
    icon: MapPin,
    label: 'Location',
    value: 'Dhanbad, Jharkhand, India',
    href: 'https://www.google.com/maps/place/Dhanbad,+Jharkhand,+India',
  },
  {
    icon: Phone,
    label: 'Phone',
    value: 'Available on request',
  },
];

const socialLinks = [
  {
    icon: Github,
    label: 'GitHub',
    href: 'https://github.com/Rishu22889',
  },
  {
    icon: Linkedin,
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/risuraj/',
  },
];

const BARS = 72;

/** The visitor's message as a signal: one bar per character, newest on the right. */
const MessageWave = ({ text }: { text: string }) => {
  const tail = text.slice(-BARS).padStart(BARS, ' ');
  return (
    <div aria-hidden="true" className="mt-5 flex h-10 items-center gap-[3px]">
      {[...tail].slice(0, BARS).map((char, i) => (
        <span
          key={i}
          className="h-full flex-1 rounded-full bg-primary transition-transform duration-200"
          style={{ transform: `scaleY(${char.trim() ? 0.2 + ((char.charCodeAt(0) * 37) % 80) / 100 : 0.05})` }}
        />
      ))}
    </div>
  );
};

export const Contact = () => {
  const { toast } = useToast();
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    } else if (formData.name.length > 100) {
      newErrors.name = 'Name must be less than 100 characters';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!formData.message.trim()) {
      newErrors.message = 'Message is required';
    } else if (formData.message.length > 1000) {
      newErrors.message = 'Message must be less than 1000 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      const { default: emailjs } = await import('@emailjs/browser');
      await emailjs.send(
        'service_swh1fcd',
        'template_6xgff0s',
        {
          from_name: formData.name,
          reply_to: formData.email,
          message: formData.message,
        },
        'wJHOl68yG7DoO2wM0'
      );

      toast({
        title: 'Message sent!',
        description: "Thanks for reaching out. I'll get back to you soon.",
      });

      setFormData({ name: '', email: '', message: '' });
    } catch {
      toast({
        title: 'Failed to send message',
        description: 'Please try again later or email me directly.',
        variant: 'destructive',
      });
    }

    setIsSubmitting(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const field = (name: keyof typeof formData) => ({
    id: name,
    name,
    value: formData[name],
    onChange: handleChange,
    'aria-invalid': !!errors[name],
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
    className: cn(
      'w-full border-b bg-transparent py-3 text-xl outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-primary focus-visible:outline-none focus:shadow-[0_1px_0_0_hsl(var(--primary))]',
      errors[name] ? 'border-destructive' : 'border-input'
    ),
  });

  const fieldError = (name: string) =>
    errors[name] && (
      <p id={`${name}-error`} role="alert" className="mt-2 text-destructive">
        {errors[name]}
      </p>
    );

  return (
    <section id="contact" className="py-20 md:py-28">
      <div className="wrap">
        <h2 className="display text-[clamp(3.4rem,13vw,12.5rem)] !leading-[0.88]" data-words>
          <SplitText>Get In Touch</SplitText>
        </h2>

        <div className="mt-14 grid gap-16 md:mt-24 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="max-w-[24ch] text-[clamp(1.5rem,2.6vw,2.2rem)] font-medium leading-[1.2] tracking-tight" data-reveal>
              Interested in internships, collaborations, or ML projects? Let’s connect.
            </p>

            <h3 className="sr-only">Contact Information</h3>
            <dl className="mt-12 space-y-6" data-reveal>
              {contactInfo.map((info) => (
                <div key={info.label} className="flex items-start gap-4">
                  <info.icon className="mt-1 shrink-0 text-primary" size={20} aria-hidden="true" />
                  <div>
                    <dt className="text-muted-foreground">{info.label}</dt>
                    <dd className="text-xl font-medium">
                      {info.href ? (
                        <a
                          href={info.href}
                          className="link !min-h-0 py-1"
                          {...(info.href.startsWith('http') && { target: '_blank', rel: 'noopener noreferrer' })}
                        >
                          {info.value}
                        </a>
                      ) : (
                        info.value
                      )}
                    </dd>
                  </div>
                </div>
              ))}
            </dl>

            <div className="mt-10" data-reveal>
              <h3 className="text-muted-foreground">Follow Me</h3>
              <div className="flex gap-8 text-xl">
                {socialLinks.map((social) => (
                  <a key={social.label} href={social.href} target="_blank" rel="noopener noreferrer" className="link">
                    <social.icon size={20} aria-hidden="true" />
                    {social.label}
                  </a>
                ))}
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-8 lg:col-span-6 lg:col-start-7" data-reveal>
            <h3 className="text-2xl font-semibold tracking-tight">Send a Message</h3>

            <div>
              <label htmlFor="name" className="font-medium">
                Your Name
              </label>
              <input type="text" autoComplete="name" placeholder="John Doe" {...field('name')} />
              {fieldError('name')}
            </div>

            <div>
              <label htmlFor="email" className="font-medium">
                Your Email
              </label>
              <input type="email" autoComplete="email" placeholder="john@example.com" {...field('email')} />
              {fieldError('email')}
            </div>

            <div>
              <label htmlFor="message" className="font-medium">
                Message
              </label>
              <textarea rows={4} placeholder="Tell me about your project..." {...field('message')} />
              {fieldError('message')}
              <MessageWave text={formData.message} />
            </div>

            <Magnetic className="sm:w-fit">
              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-50 sm:px-10"
              >
                <span>{isSubmitting ? 'Sending...' : 'Send Message'}</span>
                <Send size={18} aria-hidden="true" />
              </button>
            </Magnetic>
          </form>
        </div>
      </div>
    </section>
  );
};
