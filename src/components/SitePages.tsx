import React from 'react';
import { Mail, MapPin, ArrowLeft } from 'lucide-react';

const PageLayout: React.FC<{ title: string, onBack?: () => void, children: React.ReactNode }> = ({ title, onBack, children }) => (
  <div className="min-h-screen bg-black text-white relative overflow-hidden flex flex-col px-6 md:px-12 py-8 pt-24">
    <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-hidden z-0">
      <img
        src="/f1car.jpg"
        alt="Background"
        className="w-full h-full object-cover opacity-20 select-none"
        draggable={false}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-transparent" />
      <div className="absolute inset-0 bg-black/60" />
    </div>
    <div className="absolute inset-0 pointer-events-none opacity-[0.03] z-0"
      style={{
        backgroundImage: 'linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)',
        backgroundSize: '80px 80px',
      }}
    />
    <div className="relative z-10 w-full max-w-4xl mx-auto flex flex-col h-full mt-12">
      {onBack && (
        <button 
          onClick={onBack}
          className="self-start flex items-center gap-2 text-white/50 hover:text-lime-400 transition-colors font-mono text-xs uppercase tracking-widest mb-12 border border-white/10 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </button>
      )}
      <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tighter mb-12 text-white border-b border-white/10 pb-8">
        {title}
      </h1>
      <div className="font-mono text-white/70">
        {children}
      </div>
    </div>
  </div>
);

interface ContactPageProps {
  onBack: () => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({ onBack }) => {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const team = formData.get('team') as string;
    const email = formData.get('email') as string;
    const details = formData.get('details') as string;
    
    const subject = encodeURIComponent(`Inquiry from ${team || 'Web Form'}`);
    const body = encodeURIComponent(`Team: ${team}\nEmail: ${email}\n\nDetails:\n${details}`);
    
    window.location.href = `mailto:silentcodriver@gmail.com?subject=${subject}&body=${body}`;
  };

  return (
    <PageLayout title="Contact" onBack={onBack}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <div className="bg-black/40 backdrop-blur-md border border-white/10 p-8 rounded-xl">
          <p className="text-sm leading-relaxed text-white/80 mb-8">
            Ready to equip your pit wall with the ultimate tactical advantage? Reach out to our deployment team for a private consultation.
          </p>
          <div className="space-y-4 text-xs">
            <a href="mailto:silentcodriver@gmail.com" className="flex items-center gap-4 text-white/60 hover:text-lime-400 transition-colors">
              <Mail className="w-4 h-4 text-lime-400" />
              <span>silentcodriver@gmail.com</span>
            </a>
            <div className="flex items-center gap-4 text-white/60">
              <MapPin className="w-4 h-4 text-lime-400" />
              <span>Silverstone Innovation Center, UK</span>
            </div>
          </div>
        </div>
        <form className="space-y-4 bg-black/40 backdrop-blur-md border border-white/10 p-8 rounded-xl flex flex-col" onSubmit={handleSubmit}>
          <input name="team" type="text" required placeholder="Team Name" className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-xs focus:outline-none focus:border-lime-400 transition-colors" />
          <input name="email" type="email" required placeholder="Official Email" className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-xs focus:outline-none focus:border-lime-400 transition-colors" />
          <textarea name="details" required placeholder="Inquiry Details" rows={4} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-xs focus:outline-none focus:border-lime-400 transition-colors custom-scrollbar" />
          <button type="submit" className="mt-auto bg-lime-500 hover:bg-lime-400 text-black font-bold uppercase tracking-widest text-xs px-6 py-3 rounded-lg w-full transition-colors">
            Send Inquiry
          </button>
        </form>
      </div>
    </PageLayout>
  );
};
