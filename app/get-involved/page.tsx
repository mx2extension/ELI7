'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  Users,
  Handshake,
  Heart,
  Building2,
  ShoppingBag,
  Share2,
  Copy,
  Check,
  X,
  Globe2,
  MapPin,
  HeartHandshake,
  Sprout,
  Megaphone,
  Lightbulb,
  BookOpen,
  Shirt,
  MessageCircle,
  ArrowRight,
  CheckCircle2,
  TrendingUp,
} from 'lucide-react';

type CategoryKey =
  | 'all'
  | 'education'
  | 'disability'
  | 'women'
  | 'ideas'
  | 'general';

interface PostItem {
  category: Exclude<CategoryKey, 'all'>;
  categoryLabel: string;
  platform: string;
  badgeColor: string;
  icon: React.ReactNode;
  text: string;
  shareUrl: string;
}

// --------------------------------------------------
// SOCIAL MEDIA ICONS
// --------------------------------------------------

const ICONS = {
  x: (
    <svg className="w-4 h-4 fill-current text-[#0284C7]" viewBox="0 0 24 24">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  ),

  tiktok: (
    <svg className="w-4 h-4 fill-current text-[#000000]" viewBox="0 0 24 24">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.93 2.93 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
    </svg>
  ),

  instagram: (
    <svg className="w-4 h-4 fill-current text-[#E4405F]" viewBox="0 0 24 24">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.011 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.92-1.266.057-1.646.069-4.85.069-3.204 0-3.584-.012-4.849-.069-3.26-.149-4.771-1.667-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.012-3.584.07-4.849.149-3.228 1.664-4.771 4.919-4.919 1.265-.058 1.645-.07 4.849-.07zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.667.072 4.947.2 4.354 2.617 6.78 6.98 6.98 1.281.059 1.689.073 4.948.073 3.259 0 3.667-.014 4.947-.072 4.354-.2 6.782-2.617 6.98-6.98.059-1.281.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.98-6.98-1.281-.059-1.689-.073-4.948-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
    </svg>
  ),

  linkedin: (
    <svg className="w-4 h-4 fill-current text-[#0A66C2]" viewBox="0 0 24 24">
      <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
    </svg>
  ),
};

// --------------------------------------------------
// EXISTING SOCIAL ADVOCACY POSTS
// --------------------------------------------------

const ALL_POSTS: PostItem[] = [
  // EDUCATION

  {
    category: 'education',
    categoryLabel: 'Education',
    platform: 'Twitter / X',
    badgeColor: 'bg-[#0284C7]/10 text-[#0284C7] border-[#0284C7]',
    icon: ICONS.x,
    text: `Every child deserves access to quality learning tools and mentorship. See how ELI7 Foundation is empowering students and schools across local communities! Join us at www.eli7foundation.org 📚✨ #ELI7 #ELI7LOVAS`,
    shareUrl: `https://twitter.com/intent/tweet?text=${encodeURIComponent(
      'Every child deserves access to quality learning tools and mentorship. See how ELI7 Foundation is empowering students and schools across local communities! Join us at www.eli7foundation.org 📚✨ #ELI7 #ELI7LOVAS'
    )}`,
  },

  {
    category: 'education',
    categoryLabel: 'Education',
    platform: 'Instagram / Facebook',
    badgeColor: 'bg-[#E4405F]/10 text-[#E4405F] border-[#E4405F]',
    icon: ICONS.instagram,
    text: `Education changes the trajectory of entire communities. 📚✨ Through learning materials, school outreach, and educational workshops, ELI7 Foundation is helping students unlock their full potential. Support our education projects at www.eli7foundation.org!\n\n#ELI7 #ELI7LOVAS`,
    shareUrl: 'https://www.instagram.com',
  },

  {
    category: 'education',
    categoryLabel: 'Education',
    platform: 'LinkedIn',
    badgeColor: 'bg-[#0A66C2]/10 text-[#0A66C2] border-[#0A66C2]',
    icon: ICONS.linkedin,
    text: `Investing in grassroots education builds stronger, self-sustaining communities. I am proud to support ELI7 Foundation in providing learning resources and workshops where they are needed most. Learn more or partner at www.eli7foundation.org! #ELI7 #ELI7LOVAS`,
    shareUrl: `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(
      'Investing in grassroots education builds stronger, self-sustaining communities. I am proud to support ELI7 Foundation in providing learning resources and workshops where they are needed most. Learn more or partner at www.eli7foundation.org! #ELI7 #ELI7LOVAS'
    )}`,
  },

  // PERSONS WITH DISABILITIES

  {
    category: 'disability',
    categoryLabel: 'Persons with Disabilities',
    platform: 'Twitter / X',
    badgeColor: 'bg-[#0284C7]/10 text-[#0284C7] border-[#0284C7]',
    icon: ICONS.x,
    text: `Inclusion is not optional—every person deserves dignity, accessibility, and equal opportunity. Stand with ELI7 Foundation in supporting persons with disabilities across our communities! Visit www.eli7foundation.org 💙♿ #ELI7 #ELI7LOVAS`,
    shareUrl: `https://twitter.com/intent/tweet?text=${encodeURIComponent(
      'Inclusion is not optional—every person deserves dignity, accessibility, and equal opportunity. Stand with ELI7 Foundation in supporting persons with disabilities across our communities! Visit www.eli7foundation.org 💙♿ #ELI7 #ELI7LOVAS'
    )}`,
  },

  {
    category: 'disability',
    categoryLabel: 'Persons with Disabilities',
    platform: 'Instagram / Facebook',
    badgeColor: 'bg-[#E4405F]/10 text-[#E4405F] border-[#E4405F]',
    icon: ICONS.instagram,
    text: `True community progress leaves no one behind. 💙 ELI7 Foundation advocates for and directly supports persons with disabilities through inclusive outreach, care resources, and empowerment programs. Be part of a more inclusive future at www.eli7foundation.org!\n\n#ELI7 #ELI7LOVAS`,
    shareUrl: 'https://www.instagram.com',
  },

  {
    category: 'disability',
    categoryLabel: 'Persons with Disabilities',
    platform: 'LinkedIn',
    badgeColor: 'bg-[#0A66C2]/10 text-[#0A66C2] border-[#0A66C2]',
    icon: ICONS.linkedin,
    text: `Building inclusive communities starts with practical action and advocacy. ELI7 Foundation is working on the ground to empower persons with disabilities and expand access to vital support. Connect or support their work at www.eli7foundation.org! #ELI7 #ELI7LOVAS`,
    shareUrl: `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(
      'Building inclusive communities starts with practical action and advocacy. ELI7 Foundation is working on the ground to empower persons with disabilities and expand access to vital support. Connect or support their work at www.eli7foundation.org! #ELI7 #ELI7LOVAS'
    )}`,
  },

  // EMPOWERING WOMEN

  {
    category: 'women',
    categoryLabel: 'Empowering Women',
    platform: 'Twitter / X',
    badgeColor: 'bg-[#0284C7]/10 text-[#0284C7] border-[#0284C7]',
    icon: ICONS.x,
    text: `When women thrive, whole families and communities rise. Back ELI7 Foundation in empowering women with opportunities, support, and leadership pathways! Learn more at www.eli7foundation.org 💪✨ #ELI7 #ELI7LOVAS`,
    shareUrl: `https://twitter.com/intent/tweet?text=${encodeURIComponent(
      'When women thrive, whole families and communities rise. Back ELI7 Foundation in empowering women with opportunities, support, and leadership pathways! Learn more at www.eli7foundation.org 💪✨ #ELI7 #ELI7LOVAS'
    )}`,
  },

  {
    category: 'women',
    categoryLabel: 'Empowering Women',
    platform: 'Instagram / Facebook',
    badgeColor: 'bg-[#E4405F]/10 text-[#E4405F] border-[#E4405F]',
    icon: ICONS.instagram,
    text: `Empowering women is one of the strongest ways to build resilient communities. ✨ ELI7 Foundation supports women with practical resources, health essentials, and growth opportunities. Join or support the mission at www.eli7foundation.org!\n\n#ELI7 #ELI7LOVAS`,
    shareUrl: 'https://www.instagram.com',
  },

  {
    category: 'women',
    categoryLabel: 'Empowering Women',
    platform: 'LinkedIn',
    badgeColor: 'bg-[#0A66C2]/10 text-[#0A66C2] border-[#0A66C2]',
    icon: ICONS.linkedin,
    text: `Supporting women's empowerment drives economic stability and stronger local communities. ELI7 Foundation works to uplift women through targeted community initiatives and support. Partner or learn more at www.eli7foundation.org! #ELI7 #ELI7LOVAS`,
    shareUrl: `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(
      "Supporting women's empowerment drives economic stability and stronger local communities. ELI7 Foundation works to uplift women through targeted community initiatives and support. Partner or learn more at www.eli7foundation.org! #ELI7 #ELI7LOVAS"
    )}`,
  },

  // SUPPORTING GOOD IDEAS

  {
    category: 'ideas',
    categoryLabel: 'Supporting Good Ideas',
    platform: 'Twitter / X',
    badgeColor: 'bg-[#0284C7]/10 text-[#0284C7] border-[#0284C7]',
    icon: ICONS.x,
    text: `Great ideas shouldn't stall for lack of backing. ELI7 Foundation believes in supporting changemakers and practical community ideas that solve real problems! See how to get involved at www.eli7foundation.org 💡🚀 #ELI7 #ELI7LOVAS`,
    shareUrl: `https://twitter.com/intent/tweet?text=${encodeURIComponent(
      "Great ideas shouldn't stall for lack of backing. ELI7 Foundation believes in supporting changemakers and practical community ideas that solve real problems! See how to get involved at www.eli7foundation.org 💡🚀 #ELI7 #ELI7LOVAS"
    )}`,
  },

  {
    category: 'ideas',
    categoryLabel: 'Supporting Good Ideas',
    platform: 'Instagram / Facebook',
    badgeColor: 'bg-[#E4405F]/10 text-[#E4405F] border-[#E4405F]',
    icon: ICONS.instagram,
    text: `Big change often starts with a good idea and someone willing to back it. 💡✨ ELI7 Foundation champions promising initiatives and people with ideas that uplift communities. Explore our work and connect at www.eli7foundation.org!\n\n#ELI7 #ELI7LOVAS`,
    shareUrl: 'https://www.instagram.com',
  },

  {
    category: 'ideas',
    categoryLabel: 'Supporting Good Ideas',
    platform: 'LinkedIn',
    badgeColor: 'bg-[#0A66C2]/10 text-[#0A66C2] border-[#0A66C2]',
    icon: ICONS.linkedin,
    text: `Backing people with practical, high-impact ideas is essential to solving community challenges. ELI7 Foundation supports promising ideas and collaborative initiatives—learn more at www.eli7foundation.org! #ELI7 #ELI7LOVAS`,
    shareUrl: `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(
      'Backing people with practical, high-impact ideas is essential to solving community challenges. ELI7 Foundation supports promising ideas and collaborative initiatives—learn more at www.eli7foundation.org! #ELI7 #ELI7LOVAS'
    )}`,
  },

  // GENERAL & COMMUNITY HEALTH

  {
    category: 'general',
    categoryLabel: 'General & Health',
    platform: 'Twitter / X',
    badgeColor: 'bg-[#0284C7]/10 text-[#0284C7] border-[#0284C7]',
    icon: ICONS.x,
    text: `Empowering communities and creating real change! Check out the incredible work ELI7 Foundation is doing across education, health, and inclusion. Join the movement at www.eli7foundation.org! 💙✨ #ELI7 #ELI7LOVAS`,
    shareUrl: `https://twitter.com/intent/tweet?text=${encodeURIComponent(
      'Empowering communities and creating real change! Check out the incredible work ELI7 Foundation is doing across education, health, and inclusion. Join the movement at www.eli7foundation.org! 💙✨ #ELI7 #ELI7LOVAS'
    )}`,
  },

  {
    category: 'general',
    categoryLabel: 'General & Health',
    platform: 'TikTok',
    badgeColor: 'bg-[#000000]/10 text-[#000000] border-[#000000]',
    icon: ICONS.tiktok,
    text: `Behind the scenes of grassroots change! 🎥✨ See how ELI7 Foundation is transforming lives through community health, sanitary drives, and education. Support our mission at www.eli7foundation.org! 🚀 #ELI7LOVAS #ELI7`,
    shareUrl: 'https://www.tiktok.com',
  },

  {
    category: 'general',
    categoryLabel: 'General & Health',
    platform: 'Instagram / Facebook',
    badgeColor: 'bg-[#E4405F]/10 text-[#E4405F] border-[#E4405F]',
    icon: ICONS.instagram,
    text: `Every action counts. ELI7 Foundation is making a tangible difference in grassroots communities by delivering essential health kits, educational tools, and inclusive support where it is needed most. Join us at www.eli7foundation.org! 🚀🔥\n\n#ELI7 #ELI7LOVAS`,
    shareUrl: 'https://www.instagram.com',
  },
];

const SECTIONS: { key: CategoryKey; label: string }[] = [
  { key: 'all', label: 'All Sections' },
  { key: 'education', label: 'Education (3)' },
  { key: 'disability', label: 'Persons with Disabilities (3)' },
  { key: 'women', label: 'Empowering Women (3)' },
  { key: 'ideas', label: 'Supporting Good Ideas (3)' },
  { key: 'general', label: 'General & Health (3)' },
];

// --------------------------------------------------
// GLOBAL COMMUNITY STEPS
// --------------------------------------------------

const COMMUNITY_STEPS = [
  {
    number: '01',
    icon: Users,
    color: '#00897B',
    title: 'Start With People',
    description:
      'Bring together friends, neighbours, students, colleagues or anyone who believes in extending love. You can also begin alone and grow naturally over time.',
  },
  {
    number: '02',
    icon: MapPin,
    color: '#C62828',
    title: 'Understand Local Needs',
    description:
      'Identify the challenges within your community. Listen to people, understand their experiences and discover meaningful ways to support them.',
  },
  {
    number: '03',
    icon: Globe2,
    color: '#0284C7',
    title: 'Tell Us About Your Community',
    description:
      'Introduce your community to ELI7 Foundation. Share your location, objectives, membership, aspirations and the activities you intend to undertake.',
  },
  {
    number: '04',
    icon: HeartHandshake,
    color: '#7C3AED',
    title: 'Extend Love Through Action',
    description:
      'Start meaningful initiatives using the resources available to you. You do not need a large budget, an office or hundreds of members to make a difference.',
  },
  {
    number: '05',
    icon: Megaphone,
    color: '#D97706',
    title: 'Build Your Community Identity',
    description:
      'Create a local community identity and social media presence. Share your activities, invite others to participate and inspire more people to extend love.',
  },
  {
    number: '06',
    icon: TrendingUp,
    color: '#293241',
    title: 'Keep Us Updated',
    description:
      'Tell us about your growth, achievements, challenges and upcoming activities. We want to follow your journey and support your community wherever possible.',
  },
];

// --------------------------------------------------
// COMMUNITY SUPPORT AREAS
// --------------------------------------------------

const COMMUNITY_SUPPORT = [
  {
    icon: Megaphone,
    title: 'Publicity & Visibility',
    description:
      'Where possible, we will amplify your activities through our website, social media platforms and communication channels to help your community reach more people.',
  },
  {
    icon: Lightbulb,
    title: 'Mentorship & Guidance',
    description:
      'We will endeavour to share knowledge, practical advice and experience to help you develop meaningful, inclusive and sustainable community initiatives.',
  },
  {
    icon: Building2,
    title: 'Funding Opportunities',
    description:
      'Where resources and opportunities permit, we will explore ways to connect your community with funding, grants, donors and other forms of material support.',
  },
  {
    icon: Handshake,
    title: 'Partnership Connections',
    description:
      'We will work towards connecting communities with individuals, institutions and organizations that share their objectives and can help strengthen their work.',
  },
  {
    icon: Heart,
    title: 'Encouragement & Solidarity',
    description:
      'Every meaningful effort deserves encouragement. We want you to know that you are part of a wider movement of people committed to extending love.',
  },
  {
    icon: BookOpen,
    title: 'Knowledge & Shared Learning',
    description:
      'As our communities grow, we hope to create opportunities for sharing ideas, experiences, successful approaches and lessons from different parts of the world.',
  },
];

// --------------------------------------------------
// COMMUNITY FOCUS AREAS
// --------------------------------------------------

const COMMUNITY_FOCUS = [
  'Education and digital literacy',
  'Women and girls empowerment',
  'Disability inclusion and accessibility',
  'Community health and wellbeing',
  'Economic empowerment',
  'Humanitarian welfare and protection',
  'Supporting good ideas and innovation',
  'Make Love Contagious',
  'Other meaningful local initiatives',
];

// --------------------------------------------------
// OTHER WAYS TO GET INVOLVED
// --------------------------------------------------

const INVOLVEMENT_CARDS = [
  {
    title: 'Spread the Word',
    icon: Share2,
    color: '#7C3AED',
    background: '#FAF7F2',
    description: '',
    button: 'Get Pre-written Posts',
    href: '',
    modal: true,
  },
  {
    title: 'Volunteer',
    icon: Users,
    color: '#C62828',
    background: '#FFFFFE',
    description:
      'Lend your skills, time, and passion on the ground during community health drives and educational workshops.',
    button: 'Become a Volunteer',
    href: '/volunteer',
  },
  {
    title: 'Partner With Us',
    icon: Handshake,
    color: '#00897B',
    background: '#FFFFFE',
    description:
      'Collaborate with us as an organization, corporate body, or institution to scale our impact frameworks.',
    button: 'Explore Partnerships',
    href: '/partner',
  },
  {
    title: 'Refer Funders',
    icon: Building2,
    color: '#D97706',
    background: '#FFFFFE',
    description:
      'Connect us with grant-making foundations or organizations offering financial backing and project grants.',
    button: 'Submit a Referral',
    href: '/contact?subject=Grant%20Referral',
  },
  {
    title: 'Shop Store',
    icon: ShoppingBag,
    color: '#0284C7',
    background: '#FFFFFE',
    description:
      'Wear your values. Buy our fashion sweatshirts, t-shirts, and caps—100% of proceeds fund our projects.',
    button: 'Visit the Store',
    href: '/store',
  },
  {
    title: 'Donate',
    icon: Heart,
    color: '#293241',
    background: '#FFFFFE',
    description:
      'Fund sanitary kits, educational resources, and direct community interventions across Bauchi State.',
    button: 'Support Financially',
    href: '/donate',
  },
  {
    title: 'Make Love Contagious',
    icon: Shirt,
    color: '#BE185D',
    background: '#FFFFFE',
    description:
      'Turn everyday kindness into a visible movement. Create your personalized campaign artwork, wear your commitment to love and inspire others to give freely.',
    button: 'Join the Movement',
    href: '/make-love-contagious',
  },
  {
    title: 'Start a Community',
    icon: Globe2,
    color: '#15803D',
    background: '#FFFFFE',
    description:
      'Become the beginning of ELI7 in your city, campus, neighbourhood or country. Bring people together, extend love and keep us connected to your journey.',
    button: 'Tell Us About Your Community',
    href: '/communities',
  },
  {
    title: 'Share Your Story',
    icon: BookOpen,
    color: '#4338CA',
    background: '#FFFFFE',
    description:
      'Your experience can inspire meaningful change. Share your story of kindness, resilience, inclusion or community transformation with the ELI7 movement.',
    button: 'Submit Your Story',
    href: '/stories/submit',
  },
];

// --------------------------------------------------
// PAGE COMPONENT
// --------------------------------------------------

export default function GetInvolvedPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [activeSection, setActiveSection] =
    useState<CategoryKey>('all');

  const [copiedIndex, setCopiedIndex] =
    useState<number | null>(null);

  const [copyError, setCopyError] = useState('');

  const visiblePosts =
    activeSection === 'all'
      ? ALL_POSTS
      : ALL_POSTS.filter(
          (post) => post.category === activeSection
        );

  const handleCopy = async (
    text: string,
    index: number
  ) => {
    try {
      setCopyError('');

      await navigator.clipboard.writeText(text);

      setCopiedIndex(index);

      setTimeout(() => setCopiedIndex(null), 2000);
    } catch {
      setCopyError(
        'Unable to copy automatically. Please select and copy the post manually.'
      );
    }
  };

  const handleSmartPost = (
    text: string,
    url: string | null,
    index: number
  ) => {
    void handleCopy(text, index);

    if (url) {
      window.open(
        url,
        '_blank',
        'noopener,noreferrer'
      );
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setCopiedIndex(null);
    setCopyError('');
  };

  const cardClass =
    'border-2 border-[#0A0A0A] shadow-[8px_8px_0px_#0A0A0A]';

  const headingClass =
    "font-extrabold text-[#293241] font-['Bricolage_Grotesque']";

  return (
    <div className="min-h-screen py-16 px-6 max-w-7xl mx-auto">

      {/* ============================================
          PAGE INTRODUCTION
      ============================================ */}

      <div className="text-center mb-12 md:mb-16">

        <span className="text-[#C62828] font-bold text-sm tracking-widest uppercase">
          Join Our Mission
        </span>

        <h1 className={`${headingClass} text-4xl md:text-6xl mt-2`}>
          Get Involved with ELI7
        </h1>

        <p className="text-lg text-[#0A0A0A]/80 mt-4 max-w-3xl mx-auto leading-relaxed">
          Whether you want to amplify our voice on social
          media, give your time, connect us with funding
          opportunities, shop our merchandise or build a
          community of your own, your contribution moves
          our shared mission forward.
        </p>

      </div>

      {/* ============================================
          GLOBAL COMMUNITY MOVEMENT
      ============================================ */}

      <section
        id="global-communities"
        className="mb-16 md:mb-20 scroll-mt-24"
      >

        <div className={`${cardClass} bg-[#FFFFFE]`}>

          {/* SECTION HEADER */}

          <div className="bg-[#293241] text-white p-6 sm:p-10 md:p-12 border-b-2 border-[#0A0A0A]">

            <div className="grid grid-cols-1 lg:grid-cols-[1fr_220px] gap-8 items-center">

              <div>

                <div className="inline-flex items-center gap-2 bg-[#00897B] text-white border-2 border-[#0A0A0A] px-3 py-2 text-[10px] sm:text-xs font-bold uppercase tracking-wider shadow-[3px_3px_0px_#0A0A0A] mb-6">

                  <Globe2 className="w-4 h-4" />

                  ELI7 Global Communities

                </div>

                <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold font-['Bricolage_Grotesque'] leading-[1.08]">

                  Born in Nigeria.

                  <span className="block text-[#F4F1EA]">
                    Built for Humanity.
                  </span>

                </h2>

                <p className="text-sm sm:text-base md:text-lg text-white/85 leading-relaxed mt-5 max-w-3xl">
                  One Foundation. One Vision. A World of
                  Communities. Wherever you are, you can
                  become the beginning of something
                  beautiful.
                </p>

              </div>

              <div className="hidden lg:flex items-center justify-center">

                <div className="relative w-48 h-48 flex items-center justify-center border-2 border-white/25">

                  <Globe2
                    className="w-36 h-36 text-[#F4F1EA]"
                    strokeWidth={1}
                  />

                  <div className="absolute -bottom-3 -right-3 w-16 h-16 bg-[#C62828] border-2 border-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] flex items-center justify-center">

                    <Heart className="w-8 h-8 text-white fill-current" />

                  </div>

                </div>

              </div>

            </div>

          </div>

          {/* GLOBAL COMMUNITY INTRODUCTION */}

          <div className="p-6 sm:p-8 md:p-12">

            <div className="max-w-4xl">

              <span className="text-xs font-extrabold text-[#00897B] uppercase tracking-widest">
                A Movement Without Borders
              </span>

              <h3 className={`${headingClass} text-2xl sm:text-3xl md:text-4xl mt-3 mb-6`}>
                Nobody Needs Permission to Extend Love.
              </h3>

              <div className="space-y-4 text-sm sm:text-base text-[#0A0A0A]/80 leading-relaxed">

                <p>
                  ELI7 Foundation is registered in Nigeria,
                  but the vision that drives us is not
                  confined to Nigeria. Love, dignity,
                  inclusion and equal opportunities are
                  universal values that belong to humanity,
                  regardless of nationality, language,
                  background or geographical location.
                </p>

                <p>
                  We welcome individuals, families,
                  students, professionals, existing
                  community groups and passionate
                  changemakers across the world to build
                  communities inspired by the objectives
                  of ELI7 Foundation.
                </p>

                <p>
                  You do not have to wait for ELI7
                  Foundation to establish an office in
                  your country. You do not need a large
                  budget, a formal organization or a
                  substantial number of members before
                  you begin.
                </p>

                <p>
                  You can start with a few friends. You
                  can start within your university,
                  workplace, neighbourhood or city. You
                  can even begin alone, with the simple
                  intention of making life better for
                  another person.
                </p>

                <p>
                  We encourage you to bring people
                  together, identify the needs within
                  your community and develop meaningful
                  initiatives that reflect our shared
                  commitment to extending love and
                  making inclusion real.
                </p>

                <p>
                  You do not need to apply for permission
                  to begin. We simply ask that you tell
                  us about your community, share your
                  aspirations and keep us informed about
                  your activities as you grow.
                </p>

              </div>

            </div>

            {/* PRINCIPAL MESSAGE */}

            <div className="mt-8 bg-[#F4F1EA] border-l-4 border-[#00897B] p-5 md:p-7">

              <p className={`${headingClass} text-xl md:text-2xl leading-snug`}>
                You do not need to wait for ELI7 to come
                to your country. You can be the beginning
                of ELI7 in your community.
              </p>

            </div>

            {/* COMMUNITY ACTION BUTTONS */}

            <div className="flex flex-col sm:flex-row flex-wrap gap-4 mt-8">

              <Link
                href="/communities"
                className="inline-flex items-center justify-center gap-2 bg-[#00897B] text-white px-5 py-3.5 font-bold text-sm border-2 border-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] hover:bg-[#293241] hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all"
              >

                <Globe2 className="w-5 h-5 shrink-0" />

                Tell Us About Your Community

                <ArrowUpRight className="w-4 h-4 shrink-0" />

              </Link>

              <Link
                href="/communities/update"
                className="inline-flex items-center justify-center gap-2 bg-[#FFFFFE] text-[#293241] px-5 py-3.5 font-bold text-sm border-2 border-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] hover:bg-[#F4F1EA] hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all"
              >

                <TrendingUp className="w-5 h-5 shrink-0" />

                Share a Community Update

                <ArrowUpRight className="w-4 h-4 shrink-0" />

              </Link>

            </div>

            <p className="text-xs text-[#293241]/65 mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">

              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#00897B]" />
                No accounts
              </span>

              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#00897B]" />
                No registration fees
              </span>

              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#00897B]" />
                No permission required to begin
              </span>

            </p>

          </div>

        </div>

      </section>

      {/* ============================================
          HOW TO START A COMMUNITY
      ============================================ */}

      <section className="mb-16 md:mb-20">

        <div className="mb-8">

          <span className="text-[#C62828] font-bold text-xs tracking-widest uppercase">
            Start Where You Are
          </span>

          <h2 className={`${headingClass} text-3xl md:text-4xl mt-2`}>
            From Local Action to Global Impact
          </h2>

          <p className="text-sm sm:text-base text-[#0A0A0A]/80 mt-3 max-w-3xl leading-relaxed">
            There is no single way to build a community.
            Every location has its own culture, challenges,
            opportunities and resources. Begin with what
            makes sense for the people around you.
          </p>

        </div>

        <div className={`${cardClass} bg-[#FFFFFE] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-0`}>

          {COMMUNITY_STEPS.map((step, index) => {
            const Icon = step.icon;

            return (
              <div
                key={step.number}
                className={`p-6 md:p-8 border-[#0A0A0A]
                  ${index < 5 ? 'border-b-2' : ''}
                  ${index < 4 ? 'md:border-b-2' : 'md:border-b-0'}
                  ${index < 3 ? 'lg:border-b-2' : 'lg:border-b-0'}
                  ${index % 2 === 0 ? 'md:border-r-2' : 'md:border-r-0'}
                  ${index % 3 !== 2 ? 'lg:border-r-2' : 'lg:border-r-0'}
                `}
              >

                <div className="flex items-center justify-between mb-5">

                  <div
                    style={{ backgroundColor: step.color }}
                    className="w-11 h-11 text-white border-2 border-[#0A0A0A] flex items-center justify-center shadow-[3px_3px_0px_#0A0A0A]"
                  >

                    <Icon className="w-5 h-5" />

                  </div>

                  <span className="text-3xl font-extrabold text-[#293241]/15 font-['Bricolage_Grotesque']">
                    {step.number}
                  </span>

                </div>

                <h3 className={`${headingClass} text-xl mb-3`}>
                  {step.title}
                </h3>

                <p className="text-sm text-[#0A0A0A]/80 leading-relaxed">
                  {step.description}
                </p>

              </div>
            );
          })}

        </div>

      </section>

      {/* ============================================
          COMMUNITY OBJECTIVES AND LOCAL IDENTITY
      ============================================ */}

      <section className="mb-16 md:mb-20">

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

          {/* FOCUS AREAS */}

          <div className={`${cardClass} bg-[#FFFFFE] p-6 md:p-8`}>

            <div className="w-12 h-12 bg-[#00897B] text-white border-2 border-[#0A0A0A] shadow-[3px_3px_0px_#0A0A0A] flex items-center justify-center mb-5">

              <Sprout className="w-6 h-6" />

            </div>

            <h2 className={`${headingClass} text-2xl md:text-3xl mb-4`}>
              Let Your Community Reflect Our Values.
            </h2>

            <p className="text-sm text-[#0A0A0A]/80 leading-relaxed mb-6">
              Your community does not need to undertake
              every aspect of our work. Choose the areas
              that resonate with your members and respond
              to the realities of your local environment.
            </p>

            <div className="space-y-3">

              {COMMUNITY_FOCUS.map((focus) => (

                <div
                  key={focus}
                  className="flex items-start gap-3"
                >

                  <CheckCircle2 className="w-4 h-4 text-[#00897B] shrink-0 mt-0.5" />

                  <span className="text-sm font-medium text-[#293241]">
                    {focus}
                  </span>

                </div>

              ))}

            </div>

            <Link
              href="/programs"
              className="inline-flex items-center gap-2 mt-7 font-bold text-sm text-[#00897B] hover:text-[#C62828] transition-colors"
            >

              Explore Our Programs

              <ArrowUpRight className="w-4 h-4" />

            </Link>

          </div>

          {/* COMMUNITY IDENTITY */}

          <div className={`${cardClass} bg-[#F4F1EA] p-6 md:p-8`}>

            <div className="w-12 h-12 bg-[#C62828] text-white border-2 border-[#0A0A0A] shadow-[3px_3px_0px_#0A0A0A] flex items-center justify-center mb-5">

              <Globe2 className="w-6 h-6" />

            </div>

            <h2 className={`${headingClass} text-2xl md:text-3xl mb-4`}>
              Build a Local Identity.
              Be Part of a Global Vision.
            </h2>

            <p className="text-sm text-[#0A0A0A]/80 leading-relaxed mb-5">
              We encourage communities to develop a
              recognizable local identity that reflects
              their location and connection to the ELI7
              movement.
            </p>

            <p className="text-xs font-bold text-[#293241] uppercase tracking-wider mb-3">
              Examples of community names
            </p>

            <div className="flex flex-wrap gap-2 mb-6">

              {[
                'ELI7 United Kingdom Community',
                'ELI7 United States Community',
                'ELI7 Ghana Community',
                'ELI7 Kenya Community',
                'ELI7 Canada Community',
                'ELI7 Lagos Community',
                'ELI7 Campus Community',
              ].map((name) => (

                <span
                  key={name}
                  className="bg-[#FFFFFE] border border-[#0A0A0A] px-3 py-2 text-xs font-bold text-[#293241]"
                >
                  {name}
                </span>

              ))}

            </div>

            <p className="text-sm text-[#0A0A0A]/80 leading-relaxed mb-4">
              You may create community social media
              pages, share your local activities, build
              relationships and invite others to become
              part of the movement.
            </p>

            <p className="text-sm text-[#0A0A0A]/80 leading-relaxed">
              Be transparent about your identity as a
              locally led community inspired by ELI7.
              Community participation does not
              automatically establish a legally registered
              branch or authorize fundraising or financial
              commitments on behalf of the Foundation.
            </p>

            <p className="text-xs text-[#293241]/65 mt-4">
              The names above are illustrative examples,
              not a directory of existing international
              branches.
            </p>

          </div>

        </div>

      </section>

      {/* ============================================
          OUR COMMITMENT TO GLOBAL COMMUNITIES
      ============================================ */}

      <section className="mb-16 md:mb-20">

        <div className={`${cardClass} bg-[#FFFFFE]`}>

          <div className="bg-[#00897B] text-white p-6 md:p-10 border-b-2 border-[#0A0A0A]">

            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest mb-4">

              <HeartHandshake className="w-5 h-5" />

              Growing Together

            </div>

            <h2 className="text-3xl md:text-4xl font-extrabold font-['Bricolage_Grotesque'] mb-4">
              Our Commitment to Your Community
            </h2>

            <p className="text-sm md:text-base text-white/90 leading-relaxed max-w-4xl">
              You bring your understanding of your local
              community. We bring our shared vision,
              experience and commitment to extending
              love. As you grow, ELI7 Foundation will
              endeavour to support your journey in every
              meaningful way that our capacity,
              partnerships and available resources allow.
            </p>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-0">

            {COMMUNITY_SUPPORT.map((support, index) => {
              const Icon = support.icon;

              return (

                <div
                  key={support.title}
                  className={`p-6 md:p-8 border-[#0A0A0A]
                    ${index < 5 ? 'border-b-2' : ''}
                    ${index < 4 ? 'md:border-b-2' : 'md:border-b-0'}
                    ${index < 3 ? 'lg:border-b-2' : 'lg:border-b-0'}
                    ${index % 2 === 0 ? 'md:border-r-2' : 'md:border-r-0'}
                    ${index % 3 !== 2 ? 'lg:border-r-2' : 'lg:border-r-0'}
                  `}
                >

                  <Icon
                    className="w-7 h-7 text-[#00897B] mb-4"
                    strokeWidth={2}
                  />

                  <h3 className={`${headingClass} text-lg mb-3`}>
                    {support.title}
                  </h3>

                  <p className="text-sm text-[#0A0A0A]/80 leading-relaxed">
                    {support.description}
                  </p>

                </div>

              );
            })}

          </div>

          <div className="border-t-2 border-[#0A0A0A] bg-[#F4F1EA] p-5 md:p-7">

            <p className="text-sm text-[#293241] leading-relaxed">
              <strong>Our shared commitment:</strong>{' '}
              We believe in responsible community-led
              action, transparency, inclusion, safeguarding
              and respect for the dignity of every person.
              Financial assistance is not guaranteed, but
              we will always endeavour to identify
              meaningful ways to encourage and support
              your work.
            </p>

          </div>

        </div>

      </section>

      {/* ============================================
          COMMUNITY GROWTH AND PROGRESS UPDATES
      ============================================ */}

      <section className="mb-16 md:mb-20">

        <div className={`${cardClass} bg-[#FFFFFE] p-6 md:p-10`}>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-8 items-center">

            <div>

              <div className="inline-flex items-center gap-2 text-[#C62828] font-bold text-xs uppercase tracking-widest mb-3">

                <TrendingUp className="w-4 h-4" />

                Already Building a Community?

              </div>

              <h2 className={`${headingClass} text-2xl md:text-3xl mb-4`}>
                We Want to Grow With You.
              </h2>

              <p className="text-sm sm:text-base text-[#0A0A0A]/80 leading-relaxed max-w-3xl">
                Whether your community has grown from
                one person to ten, from ten to a hundred,
                or you have completed your first meaningful
                activity, we want to hear about it.
                Keep us informed about your membership,
                projects, achievements, challenges,
                social media presence and future plans.
              </p>

              <p className="text-sm text-[#0A0A0A]/80 leading-relaxed mt-3">
                You do not need to create an account or
                sign in. Simply share a community update
                using your community reference whenever
                you have something new to tell us.
              </p>

            </div>

            <Link
              href="/communities/update"
              className="inline-flex items-center justify-center gap-2 bg-[#293241] text-white px-5 py-4 text-sm font-bold border-2 border-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] hover:bg-[#00897B] hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all"
            >

              Share a Community Update

              <ArrowUpRight className="w-4 h-4 shrink-0" />

            </Link>

          </div>

        </div>

      </section>

      {/* ============================================
          OTHER WAYS TO GET INVOLVED
      ============================================ */}

      <section className="mb-16 md:mb-20">

        <div className="text-center mb-10">

          <span className="text-[#C62828] font-bold text-xs tracking-widest uppercase">
            Every Contribution Matters
          </span>

          <h2 className={`${headingClass} text-3xl md:text-4xl mt-2`}>
            Other Ways to Get Involved
          </h2>

          <p className="text-sm sm:text-base text-[#0A0A0A]/80 mt-3 max-w-2xl mx-auto leading-relaxed">
            Building a community is one way to be part of
            ELI7. There are many other meaningful ways to
            extend love, support our mission and contribute
            to a more inclusive world.
          </p>

        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">

          {INVOLVEMENT_CARDS.map((card) => {
            const Icon = card.icon;

            const buttonClass =
              'w-full inline-flex items-center gap-2 font-bold text-sm text-white px-4 py-3 border-2 border-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] justify-center hover:brightness-90 hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all';

            return (

              <div
                key={card.title}
                style={{
                  backgroundColor: card.background,
                }}
                className={`${cardClass} p-8 flex flex-col justify-between`}
              >

                <div>

                  <div
                    style={{
                      backgroundColor: card.color,
                    }}
                    className="w-12 h-12 text-white border-2 border-[#0A0A0A] flex items-center justify-center mb-6 shadow-[3px_3px_0px_#0A0A0A]"
                  >

                    <Icon className="w-6 h-6" />

                  </div>

                  <h3 className="text-2xl font-bold text-[#293241] font-['Bricolage_Grotesque'] mb-3">
                    {card.title}
                  </h3>

                  {card.modal ? (

                    <p className="text-sm text-[#0A0A0A]/80 leading-relaxed mb-6">

                      Amplify our work online! Post about
                      us using{' '}

                      <span className="font-bold text-[#293241]">
                        #ELI7
                      </span>

                      {' '}or{' '}

                      <span className="font-bold text-[#293241]">
                        #ELI7LOVAS
                      </span>

                      {' '}to advocate for our mission.

                    </p>

                  ) : (

                    <p className="text-sm text-[#0A0A0A]/80 leading-relaxed mb-6">
                      {card.description}
                    </p>

                  )}

                </div>

                {card.modal ? (

                  <button
                    type="button"
                    onClick={() => {
                      setIsModalOpen(true);
                      setCopyError('');
                    }}
                    style={{
                      backgroundColor: card.color,
                    }}
                    className={buttonClass}
                  >

                    {card.button}

                    <ArrowUpRight className="w-4 h-4 shrink-0" />

                  </button>

                ) : (

                  <Link
                    href={card.href}
                    style={{
                      backgroundColor: card.color,
                    }}
                    className={buttonClass}
                  >

                    {card.button}

                    <ArrowUpRight className="w-4 h-4 shrink-0" />

                  </Link>

                )}

              </div>

            );
          })}

        </div>

      </section>

      {/* ============================================
          FINAL GLOBAL MOVEMENT CTA
      ============================================ */}

      <section>

        <div className={`${cardClass} bg-[#293241] text-white p-7 sm:p-10 md:p-12 text-center`}>

          <div className="w-14 h-14 bg-[#C62828] border-2 border-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] flex items-center justify-center mx-auto mb-6">

            <Heart className="w-7 h-7 fill-current" />

          </div>

          <span className="text-xs font-bold tracking-widest uppercase text-[#F4F1EA]">
            One Vision. A World of Communities.
          </span>

          <h2 className="text-3xl md:text-5xl font-extrabold font-['Bricolage_Grotesque'] mt-3 mb-5 leading-tight">

            Start Where You Are.

            <span className="block">
              Extend Love Wherever You Go.
            </span>

          </h2>

          <p className="text-sm md:text-base text-white/85 leading-relaxed max-w-3xl mx-auto">
            Imagine a world where communities everywhere
            are intentionally extending love, standing
            against exclusion and creating opportunities
            for people to thrive. That world begins with
            ordinary people choosing to do something
            extraordinary for others.
          </p>

          <p className="text-sm md:text-base text-white/85 leading-relaxed max-w-3xl mx-auto mt-4">
            You do not have to wait for someone else to
            begin. You can be that person.
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-4 mt-8">

            <Link
              href="/communities"
              className="inline-flex items-center justify-center gap-2 bg-[#00897B] text-white px-6 py-3.5 text-sm font-bold border-2 border-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] hover:bg-[#00796B] hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all"
            >

              Start a Community

              <ArrowRight className="w-4 h-4" />

            </Link>

            <Link
              href="/contact"
              className="inline-flex items-center justify-center gap-2 bg-[#FFFFFE] text-[#293241] px-6 py-3.5 text-sm font-bold border-2 border-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] hover:bg-[#F4F1EA] hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all"
            >

              <MessageCircle className="w-4 h-4" />

              Connect With Us

            </Link>

          </div>

          <p className="mt-8 pt-6 border-t border-white/20 text-sm font-bold text-[#F4F1EA]">
            Together, We Make Inclusion Real.
          </p>

        </div>

      </section>

      {/* ============================================
          EXISTING SOCIAL ADVOCACY MODAL
      ============================================ */}

      {isModalOpen && (

        <div
          role="dialog"
          aria-modal="true"
          aria-label="Share and advocate"
          className="fixed inset-0 z-[100] bg-[#0A0A0A]/60 backdrop-blur-sm flex items-center justify-center p-4"
        >

          <div className="bg-[#FFFFFE] border-2 border-[#0A0A0A] shadow-[12px_12px_0px_#0A0A0A] max-w-2xl w-full p-6 md:p-8 max-h-[90vh] overflow-y-auto relative">

            {/* MODAL HEADER */}

            <div className="flex items-center justify-between pb-4 border-b-2 border-[#0A0A0A] mb-5 gap-3">

              <div>

                <h3 className="text-2xl font-extrabold text-[#293241] font-['Bricolage_Grotesque']">
                  Share & Advocate
                </h3>

                <p className="text-xs text-[#0A0A0A]/70 mt-1">
                  Choose a section or scroll through the
                  posts below. Clicking &ldquo;Post
                  Now&rdquo; copies the text and opens
                  the platform.
                </p>

              </div>

              <button
                type="button"
                onClick={closeModal}
                aria-label="Close advocacy modal"
                className="shrink-0 p-1 border-2 border-[#0A0A0A] bg-[#FFFFFE] hover:bg-[#C62828] hover:text-white shadow-[2px_2px_0px_#0A0A0A] transition-all"
              >

                <X className="w-5 h-5" />

              </button>

            </div>

            {/* SECTION FILTER BAR */}

            <div className="flex flex-wrap gap-2 mb-6">

              {SECTIONS.map((sec) => {
                const isActive =
                  activeSection === sec.key;

                return (

                  <button
                    key={sec.key}
                    type="button"
                    onClick={() => {
                      setActiveSection(sec.key);
                      setCopiedIndex(null);
                      setCopyError('');
                    }}
                    className={`text-xs font-extrabold px-3 py-1.5 border-2 border-[#0A0A0A] transition-all ${
                      isActive
                        ? 'bg-[#7C3AED] text-white shadow-[2px_2px_0px_#0A0A0A]'
                        : 'bg-[#FAF7F2] text-[#293241] hover:bg-[#293241] hover:text-white'
                    }`}
                  >

                    {sec.label}

                  </button>

                );
              })}

            </div>

            {/* COPY ERROR */}

            {copyError && (

              <div
                role="alert"
                className="mb-4 p-3 border border-[#C62828] bg-[#C62828]/5 text-xs text-[#C62828]"
              >

                {copyError}

              </div>

            )}

            {/* EXISTING POST LIST */}

            <div className="space-y-6">

              {visiblePosts.map((post, idx) => (

                <div
                  key={`${post.category}-${idx}`}
                  className="border-2 border-[#0A0A0A] p-4 bg-[#F8F9FA] shadow-[4px_4px_0px_#0A0A0A]"
                >

                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">

                    <div className="flex flex-wrap items-center gap-2">

                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-extrabold border-2 ${post.badgeColor} shadow-[2px_2px_0px_#0A0A0A]`}
                      >

                        {post.icon}

                        {post.platform}

                      </span>

                      <span className="text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-1 bg-[#FAF7F2] text-[#293241] border border-[#0A0A0A]">

                        {post.categoryLabel}

                      </span>

                    </div>

                    <div className="flex items-center gap-2">

                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(post.text, idx)
                        }
                        className="inline-flex items-center gap-1 text-xs font-bold bg-[#FFFFFE] text-[#0A0A0A] px-3 py-1.5 border-2 border-[#0A0A0A] shadow-[2px_2px_0px_#0A0A0A] hover:bg-[#293241] hover:text-white transition-all"
                      >

                        {copiedIndex === idx ? (

                          <>

                            <Check className="w-3.5 h-3.5 text-green-600" />

                            Copied!

                          </>

                        ) : (

                          <>

                            <Copy className="w-3.5 h-3.5" />

                            Copy Text

                          </>

                        )}

                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleSmartPost(
                            post.text,
                            post.shareUrl,
                            idx
                          )
                        }
                        className="inline-flex items-center gap-1 text-xs font-bold bg-[#293241] text-white px-3 py-1.5 border-2 border-[#0A0A0A] shadow-[2px_2px_0px_#0A0A0A] hover:bg-[#C62828] transition-all"
                      >

                        Post Now

                        <ArrowUpRight className="w-3.5 h-3.5" />

                      </button>

                    </div>

                  </div>

                  <p className="text-xs md:text-sm text-[#0A0A0A]/90 bg-white p-3 border border-[#0A0A0A]/20 rounded-none whitespace-pre-line font-mono break-words">

                    {post.text}

                  </p>

                </div>

              ))}

            </div>

            {/* MODAL FOOTER */}

            <div className="mt-6 pt-4 border-t-2 border-[#0A0A0A] text-right">

              <button
                type="button"
                onClick={closeModal}
                className="font-bold text-xs bg-[#0A0A0A] text-white px-5 py-2 border-2 border-[#0A0A0A] hover:bg-[#C62828] transition-all"
              >

                Close

              </button>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}