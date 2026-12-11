import hkLogoImg from '../assets/hk-logo.png';

export type JobRoleId = 'client-relations-officer';

export interface JobRole {
  id: JobRoleId;
  indexLabel: string;
  title: string;
  eligibilityNote: string;
  salary: string;
  salaryDetail: string;
  jobType: string;
  location: string;
  summary: string;
  responsibilities: string[];
  preferredExperience: string[];
  qualificationLabel: string;
  qualificationOptions: string[];
  summaryPlaceholder: string;
}

export const COMPANY_INFO = {
  name: 'HK Construction & Builders',
  shortLocation: 'Al-Kabir Town Phase II, Lahore',
  fullAddress: 'C Block, Al-Kabir Town Phase II, Raiwind Road, Lahore',
  phoneDisplay: '0300 8540222',
  whatsappDigits: '923255733130',
  officeHours: 'Monday – Saturday · 9:00 AM – 6:00 PM',
  logoPath: hkLogoImg,
};

export const JOB_ROLES: JobRole[] = [
  {
    id: 'client-relations-officer',
    indexLabel: '01.',
    title: 'Female Client Relations Officer',
    eligibilityNote: 'Female Candidates Only',
    salary: 'Rs. 30,000 – 40,000',
    salaryDetail: '+ Performance Commission',
    jobType: 'Full-Time · Office-Based',
    location: 'C Block, Al-Kabir Town Phase II, Raiwind Road, Lahore',
    summary:
      'Represent HK Construction & Builders as the welcoming voice of our Raiwind Road office—managing incoming client calls, social media inquiries, and scheduled physical consultations.',
    responsibilities: [
      'Attend incoming client calls and messages promptly with courtesy and clarity.',
      'Handle inquiries received through social media advertisements and maintain timely follow-ups.',
      'Communicate professionally with prospective residential and commercial clients.',
      'Arrange and coordinate physical client meetings with management at our office.',
    ],
    preferredExperience: [
      'Female candidates with 1+ year of experience in client relations, front-office coordination, or real estate/construction sales.',
      'Confident, well-spoken communication in Urdu and working proficiency in English.',
      'Organized follow-up discipline for tracking social media leads and confirming office appointments.',
    ],
    qualificationLabel: 'Primary Strength',
    qualificationOptions: [
      'Social Media Leads & Client Follow-Up',
      'Client Calls & Office Meeting Coordination',
      'Real Estate / Construction Client Advisory',
    ],
    summaryPlaceholder:
      'Briefly share your experience handling client calls, social media ad inquiries, or office meetings...',
  },
];
