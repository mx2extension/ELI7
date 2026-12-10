'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronDown, HelpCircle, Heart, Users, Handshake, ArrowUpRight } from 'lucide-react';

interface FAQItem {
  question: string;
  answer: string;
}

interface FAQCategory {
  title: string;
  icon: React.ReactNode;
  color: string;
  items: FAQItem[];
}

const faqData: FAQCategory[] = [
  {
    title: 'About ELI7 Foundation',
    icon: <HelpCircle className="w-5 h-5" />,
    color: 'bg-[#C62828] text-white',
    items: [
      {
        question: 'What is the ELI7 Foundation?',
        answer: 'Extend Love Initiative Humanitarian Foundation (ELI7 Foundation) is a women-led nonprofit organization operating across Nigeria and committed to inclusive humanitarian development, women and girls empowerment, disability inclusion, poverty reduction, education, healthcare, and sustainable opportunities for vulnerable and underserved communities.',
      },
      {
        question: 'What does "ELI7" stand for?',
        answer: 'ELI7 stands for "Extend Love Initiative." The "7" represents completeness and wholeness — reflecting our commitment to holistic community transformation across all areas of human development.',
      },
      {
        question: 'Where does ELI7 Foundation operate?',
        answer: 'We operate nationwide Starting from where we are: Bauchi State and across Nigeria, with active programs in Bauchi State and expanding reach into other regions through partner networks and field volunteers. Our digital programs also extend our impact beyond physical locations.',
      },
      {
        question: 'Who leads the ELI7 Foundation?',
        answer: 'The foundation is led by Amarachi Sunday (Executive Director), supported by a diverse board and team aligned with our organizational goals. The organization is proudly women-led at the executive level.',
      },
      {
        question: 'Is ELI7 Foundation a registered organization?',
        answer: 'Yes. The ELI7 Foundation is officially registered with the appropriate government bodies in Nigeria. We maintain full compliance with regulatory requirements and operate with transparency in all financial and programmatic activities.',
      },
      { question: "Who does ELI7 Foundation support?", answer: "Our work focuses on women and girls, persons with disabilities and underserved communities." },
      { question: "Where can I learn about your team?", answer: "Visit /team to meet our leadership and team." },
      { question: "What are your main areas of work?", answer: "Education, healthcare, economic empowerment, protection, humanitarian welfare and inclusion." },
    ],
  },
  {
    title: 'Donations & Funding',
    icon: <Heart className="w-5 h-5" />,
    color: 'bg-[#00897B] text-white',
    items: [
      {
        question: 'How can I donate to ELI7 Foundation?',
        answer: 'You can donate through our website\'s donation page, or reach out to us directly via email at eli7foundation@gmail.com. Use the payment options currently displayed on the donation page. Contact us to discuss recurring support or a designated contribution.',
      },
      {
        question: 'Is my donation tax-deductible?',
        answer: 'Donor tax benefits depend on your country of residence and local tax laws. We can provide official receipts and documentation for your records. Please consult a tax professional in your jurisdiction for specific guidance.',
      },
      {
        question: 'How is my donation used?',
        answer: 'Donations support our humanitarian mission, including education, welfare, disability inclusion, healthcare and community development. Contact us for information about the allocation of a specific contribution. ELI7 prioritises transparency and regularly reports on impact.',
      },
      {
        question: 'Can I specify what my donation funds?',
        answer: 'Yes. You can direct your donation toward a specific program area (e.g., education, welfare, healthcare, disability inclusion) when making your contribution. Simply indicate your preference during the donation process or contact us directly.',
      },
      {
        question: 'Does ELI7 accept in-kind donations?',
        answer: 'Absolutely. We welcome in-kind donations such as educational supplies, sanitary products, clothing, food items, and medical supplies. Contact us at eli7foundation@gmail.com to coordinate logistics.',
      },
      { question: "Can I donate from outside Nigeria?", answer: "Visit /donate to see the currently available payment options. Contact us if your international payment method is not supported." },
      { question: "Can I donate a small amount?", answer: "Every contribution matters. Use the available donation options and give within your means." },
      { question: "How can I confirm my donation?", answer: "Keep your payment reference and contact us through /contact if you need confirmation or documentation." },
      { question: "What if my payment fails?", answer: "Check your payment status before retrying. Contact us with the reference if you were debited but cannot confirm payment." },
      { question: "Can a business sponsor an outreach?", answer: "Yes, contact us through /partner to discuss a suitable sponsorship." },
    ],
  },
  {
    title: 'Volunteering',
    icon: <Users className="w-5 h-5" />,
    color: 'bg-[#C62828] text-white',
    items: [
      {
        question: 'How do I become a volunteer?',
        answer: 'Visit our Volunteer page and fill out the application form. We\'ll review your skills, availability, and interests, then match you with relevant programs. Our team will reach out to onboard you into our volunteer network.',
      },
      {
        question: 'What kind of volunteer opportunities are available?',
        answer: 'We offer both on-ground and remote opportunities — including field distributions, community workshops, digital literacy teaching, mentorship, social media management, content creation, grant writing, and administrative support.',
      },
      {
        question: 'Do I need prior experience to volunteer?',
        answer: 'Not at all. We welcome anyone with a genuine passion for community impact. Whether you\'re a student, professional, retiree, or simply someone who cares — your time and energy make a real difference.',
      },
      {
        question: 'Can I volunteer remotely?',
        answer: 'Yes. Many of our volunteers support us remotely through digital skills training, social media management, content development, research, and administrative tasks. Geography is not a barrier to making an impact with ELI7.',
      },
      { question: "Can I volunteer outside Bauchi?", answer: "Yes. Remote opportunities and local community participation may be available." },
      { question: "Does applying guarantee a placement?", answer: "No. Opportunities depend on current needs, suitability and availability." },
      { question: "Can I volunteer with a group?", answer: "Contact us to discuss group volunteering or community activities." },
    ],
  },
  {
    title: 'Partnerships',
    icon: <Handshake className="w-5 h-5" />,
    color: 'bg-[#00897B] text-white',
    items: [
      {
        question: 'How can my organization partner with ELI7?',
        answer: 'Visit our Partner page or contact us directly. We collaborate with corporations, NGOs, government agencies, faith-based organizations, and academic institutions. We\'ll discuss alignment, scope, and co-creation of impact frameworks.',
      },
      {
        question: 'What types of partnerships does ELI7 offer?',
        answer: 'We offer programmatic partnerships, CSR collaborations, grant-funded joint initiatives, skills-based volunteering partnerships, media and awareness partnerships, and in-kind resource sharing. Each partnership is structured around mutual goals and measurable outcomes.',
      },
      {
        question: 'Does ELI7 partner with international organizations?',
        answer: 'Yes. We are open to collaborating with international development agencies, diaspora networks, and global foundations whose missions align with ours. Our programs are designed to be scalable across cross-border frameworks.',
      },
      { question: "Can a school or university collaborate?", answer: "Yes. Contact us to discuss education, research, awareness or outreach opportunities." },
      { question: "Can media organizations support the foundation?", answer: "Yes. We welcome responsible awareness and media collaborations." },
      { question: "How do I propose a partnership?", answer: "Visit /partner or /contact with your organization details and proposed collaboration." },
    ],
  },
  {
    title: 'Programs & Projects',
    icon: <HelpCircle className="w-5 h-5" />,
    color: 'bg-[#00897B] text-white',
    items: [
      { question: "What is the difference between a program and a project?", answer: "Programs bring related activities together under a continuing theme. Projects document specific interventions and outreach activities. Explore /programs and /projects." },
      { question: "What is the menstrual health education outreach?", answer: "The initiative aims to reach 6,000 girls across 30 schools in Bauchi State through menstrual health education and support. These are targets, not completed results." },
      { question: "How can my school request an outreach?", answer: "Contact us through /contact with your school details, location and needs. Requests are subject to available resources and planning." },
      { question: "Can I suggest a new project?", answer: "Yes. Share your idea, community needs and proposed activities through our contact page." },
      { question: "Where can I see completed activities?", answer: "Explore /projects, /news and /gallery for published updates." },
      { question: "Can I support a specific project?", answer: "Contact us to discuss the project and how your contribution can help." },
    ],
  },
  {
    title: 'Global Communities',
    icon: <Users className="w-5 h-5" />,
    color: 'bg-[#00897B] text-white',
    items: [
      { question: "What are ELI7 Global Communities?", answer: "Community-led groups that bring people together to extend love and address local needs." },
      { question: "Can I start a community outside Nigeria?", answer: "Yes. The initiative welcomes people wherever they live. Visit /communities to get started." },
      { question: "Do I need permission to start a community?", answer: "You can begin organizing locally and inform the foundation through the community registration form. Registration does not authorize you to legally represent the foundation." },
      { question: "How do I register my community?", answer: "Visit /communities and provide your community, coordinator and activity details." },
      { question: "How do I join an existing community?", answer: "Visit /communities/explore and use the joining instructions or public contact details of a listed community." },
      { question: "How do I report community progress?", answer: "Visit /communities/update and use your community reference to submit an update." },
      { question: "What if I lose my community reference?", answer: "Contact the foundation for assistance. Keep your reference private and save a copy when registering." },
      { question: "Will ELI7 fund my community?", answer: "Support may include guidance, publicity or resources where available. Registration does not guarantee funding." },
      { question: "Must my community be publicly listed?", answer: "No. Public listing is optional. Only share contact information you have permission to publish." },
      { question: "What activities can communities organize?", answer: "Communities can pursue locally relevant humanitarian activities, education, inclusion, welfare and other initiatives aligned with our mission." },
    ],
  },
  {
    title: 'Make Love Contagious',
    icon: <Heart className="w-5 h-5" />,
    color: 'bg-[#00897B] text-white',
    items: [
      { question: "What is Make Love Contagious?", answer: "A movement encouraging everyday acts of kindness through visible invitations to offer practical support, compassion and connection." },
      { question: "How do I participate?", answer: "Visit /make-love-contagious, choose or personalize a message and share the movement." },
      { question: "Do I need to buy a T-shirt?", answer: "No. Participation is free and purchasing merchandise is optional." },
      { question: "Can I create my own design?", answer: "Yes. Use the design studio to personalize your message and available artwork options." },
      { question: "Can I download artwork for printing?", answer: "Yes. The campaign offers a free print pack with front artwork and an official back QR design." },
      { question: "What does the QR code do?", answer: "The campaign QR directs people to the Make Love Contagious page to learn about the movement." },
      { question: "Can I sell the downloaded artwork?", answer: "Do not use the artwork for unauthorized commercial resale. Follow the campaign guidelines." },
      { question: "How should I offer help?", answer: "Respect dignity, consent, personal boundaries and safety. Never pressure anyone to accept assistance." },
      { question: "Can I donate to the movement?", answer: "Yes. Visit /donate to support the foundation’s humanitarian work." },
    ],
  },
  {
    title: 'Outreach Calls & Public Conversations',
    icon: <HelpCircle className="w-5 h-5" />,
    color: 'bg-[#00897B] text-white',
    items: [
      { question: "What are ELI7 outreach calls?", answer: "Virtual conversations exploring humanitarian issues, organizational initiatives and community development." },
      { question: "Where are the calls hosted?", answer: "Our public conversations include X Spaces. Follow our official X profile and published program updates." },
      { question: "Can anyone participate?", answer: "Public sessions welcome interested individuals. Participation depends on the format and availability of each session." },
      { question: "Can I listen to previous calls?", answer: "Visit /programs for published session details and recording links when available." },
      { question: "Can I suggest a discussion topic?", answer: "Yes. Share your proposed topic through /contact." },
      { question: "What was the first test call about?", answer: "The first session was titled ELI7 Foundation Test Call: Our Organizational Journey." },
    ],
  },
  {
    title: 'Store & Merchandise',
    icon: <Heart className="w-5 h-5" />,
    color: 'bg-[#00897B] text-white',
    items: [
      { question: "How do I order merchandise?", answer: "Visit /store and follow the instructions for the product you select." },
      { question: "How do I check my order?", answer: "Use the Check Order option where available, or contact us with your order reference." },
      { question: "How do I order a Make Love Contagious shirt?", answer: "Visit /make-love-contagious and use the T-shirt order option." },
      { question: "Are delivery fees included?", answer: "Review the order details or contact us to confirm pricing and delivery arrangements." },
      { question: "What if I need to change or cancel an order?", answer: "Contact us promptly with your reference. Changes depend on the order status and applicable terms." },
    ],
  },
  {
    title: 'Impact & Stories',
    icon: <Users className="w-5 h-5" />,
    color: 'bg-[#00897B] text-white',
    items: [
      { question: "Where can I see your impact?", answer: "Visit /impact, /projects and /stories for published information." },
      { question: "Can I share my own story?", answer: "Use /stories/submit to submit a story for consideration." },
      { question: "Will every submitted story be published?", answer: "Publication is subject to review, relevance, consent and safeguarding considerations." },
      { question: "Can I share photos of beneficiaries?", answer: "Respect privacy and obtain appropriate consent before sharing identifiable images or personal information." },
    ],
  },
  {
    title: 'Getting Support',
    icon: <Handshake className="w-5 h-5" />,
    color: 'bg-[#00897B] text-white',
    items: [
      { question: "How can I request assistance?", answer: "Contact us through /contact with a brief description of your needs and location. Avoid sending sensitive information publicly." },
      { question: "Does submitting a request guarantee assistance?", answer: "No. Assistance depends on eligibility, available resources and current program capacity." },
      { question: "Is ELI7 an emergency service?", answer: "No. For immediate danger or urgent medical needs, contact appropriate local emergency services." },
      { question: "How can I raise a concern?", answer: "Use /contact to reach the foundation directly and explain your concern." },
    ],
  },
  {
    title: 'Website & Accessibility',
    icon: <HelpCircle className="w-5 h-5" />,
    color: 'bg-[#00897B] text-white',
    items: [
      { question: "Can I change the website language?", answer: "Use the language selector where available. Automated translations may not be exact." },
      { question: "How can I find a specific page?", answer: "Use the navigation menu or the FAQ search and category filters." },
      { question: "Can I report a website issue?", answer: "Yes. Contact us with the affected page and a description of the issue." },
      { question: "Where can I find official contact information?", answer: "Visit /contact for the foundation’s published contact channels." },
    ],
  },
];

function AccordionItem({ item, isOpen, onToggle }: { item: FAQItem; isOpen: boolean; onToggle: () => void }) {
  return (
    <div className="border-2 border-[#0A0A0A] overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-5 text-left bg-[#FFFFFE] hover:bg-[#F4F1EA] transition-colors"
        aria-expanded={isOpen}
      >
        <span className="font-bold text-sm md:text-base text-[#293241] pr-4">{item.question}</span>
        <ChevronDown
          className={`w-5 h-5 text-[#C62828] flex-shrink-0 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>
      <div
        className={`overflow-hidden transition-all duration-300 ${isOpen ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'}`}
      >
        <div className="p-5 pt-0 text-sm text-[#0A0A0A]/80 leading-relaxed border-t border-[#0A0A0A]/10">
          <p className="pt-4">{item.answer.split(/(\/(?:communities\/explore|communities\/update|stories\/submit|make-love-contagious|communities|programs|projects|contact|partner|donate|team|news|gallery|store|impact|stories)\b)/g).map((part, index) => part.startsWith('/') ? <Link key={index} href={part} className="font-bold text-[#008066] underline break-words">{part}</Link> : part)}</p>
        </div>
      </div>
    </div>
  );
}

export default function FAQPage() {
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [openItems, setOpenItems] = useState<Record<string, number>>({});

  const toggleItem = (categoryIndex: number, itemIndex: number) => {
    const key = `${categoryIndex}-${itemIndex}`;
    setOpenItems((prev) => {
      const next = { ...prev };
      if (next[key] !== undefined) {
        delete next[key];
      } else {
        next[key] = itemIndex;
      }
      return next;
    });
  };

  const isOpen = (categoryIndex: number, itemIndex: number) => {
    return openItems[`${categoryIndex}-${itemIndex}`] !== undefined;
  };

  const totalQuestions = faqData.reduce((sum, cat) => sum + cat.items.length, 0);

  const term = query.trim().toLowerCase();
  const visibleCategories = faqData.map((category, catIndex) => ({ ...category, catIndex, items: category.items.map((item, itemIndex) => ({ ...item, itemIndex })).filter(item => !term || `${category.title} ${item.question} ${item.answer}`.toLowerCase().includes(term)) })).filter(category => (categoryFilter === 'all' || category.title === categoryFilter) && category.items.length > 0);
  const resultCount = visibleCategories.reduce((sum, category) => sum + category.items.length, 0);

  return (
    <div className="min-h-screen py-16 px-6 max-w-4xl mx-auto space-y-16">

      {/* Header */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 bg-[#C62828] text-white font-bold text-xs uppercase px-3.5 py-1.5 border-2 border-[#0A0A0A] shadow-[3px_3px_0px_#0A0A0A]">
          <HelpCircle className="w-4 h-4" /> Frequently Asked Questions
        </div>
        <h1 className="text-4xl md:text-6xl font-extrabold text-[#293241] font-['Bricolage_Grotesque'] tracking-tight leading-tight">
          Got Questions?
        </h1>
        <p className="text-lg text-[#0A0A0A]/80 max-w-2xl mx-auto leading-relaxed">
          Find answers to the most common questions about our foundation, donations, programs, global communities, campaigns and ways to get involved. Can&apos;t find what you&apos;re looking for? Reach out directly.
        </p>
        <div className="inline-flex items-center gap-2 bg-[#F4F1EA] border-2 border-[#0A0A0A] px-4 py-2 text-sm font-bold text-[#293241]">
          {totalQuestions} questions across {faqData.length} categories
        </div>
      </div>

      <div className="space-y-3">
        <label htmlFor="faq-search" className="block font-bold text-[#293241]">Search frequently asked questions</label>
        <input id="faq-search" type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search donations, communities, projects..." className="w-full bg-[#FFFFFE] border-2 border-[#0A0A0A] p-3 text-sm focus:outline-offset-2" />
        <label htmlFor="faq-category" className="block text-sm font-bold text-[#293241]">Filter by category</label>
        <select id="faq-category" value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)} className="w-full bg-[#FFFFFE] border-2 border-[#0A0A0A] p-3 text-sm">
          <option value="all">All categories</option>
          {faqData.map(category => <option key={category.title} value={category.title}>{category.title}</option>)}
        </select>
        <p role="status" className="text-sm text-[#293241]">{resultCount} questions found</p>
        {resultCount === 0 && <button type="button" onClick={() => { setQuery(''); setCategoryFilter('all'); }} className="underline font-bold text-[#008066]">No matching questions. Clear filters</button>}
      </div>

      {/* FAQ Categories */}
      <div className="space-y-12">
        {visibleCategories.map((category) => (
          <section key={category.catIndex} className="space-y-4">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 ${category.color} border-2 border-[#0A0A0A] flex items-center justify-center shadow-[2px_2px_0px_#0A0A0A]`}>
                {category.icon}
              </div>
              <h2 className="text-2xl font-extrabold text-[#293241] font-['Bricolage_Grotesque']">
                {category.title}
              </h2>
            </div>

            <div className="space-y-2">
              {category.items.map((item) => (
                <AccordionItem
                  key={item.itemIndex}
                  item={item}
                  isOpen={isOpen(category.catIndex, item.itemIndex)}
                  onToggle={() => toggleItem(category.catIndex, item.itemIndex)}
                />
              ))}
            </div>
          </section>
        ))}
      </div>

      {/* CTA Bottom */}
      <div className="bg-[#FFFFFE] border-2 border-[#0A0A0A] shadow-[10px_10px_0px_#0A0A0A] p-8 md:p-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="space-y-3">
            <h3 className="text-2xl font-extrabold text-[#293241] font-['Bricolage_Grotesque']">
              Still have questions?
            </h3>
            <p className="text-sm text-[#0A0A0A]/80 leading-relaxed">
              We&apos;re always happy to hear from you. Whether it&apos;s a question about our programs, a partnership inquiry, or just a hello — don&apos;t hesitate to reach out.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 md:justify-end">
            <Link
              href="/contact"
              className="inline-flex items-center justify-center gap-2 bg-[#C62828] text-white font-bold text-sm uppercase px-6 py-3.5 border-2 border-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] hover:bg-[#293241] hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all"
            >
              Contact Us <ArrowUpRight className="w-4 h-4" />
            </Link>
            <Link
              href="/donate"
              className="inline-flex items-center justify-center gap-2 bg-[#00897B] text-white font-bold text-sm uppercase px-6 py-3.5 border-2 border-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] hover:bg-[#293241] hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all"
            >
              <Heart className="w-4 h-4 fill-current" /> Donate
            </Link>
          </div>
        </div>
      </div>

    </div>
  );
}