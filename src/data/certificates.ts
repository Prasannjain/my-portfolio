export type Certificate = {
  id: string
  event: string
  result: string
  details: string
  category: 'AWARD' | 'RUNNER-UP' | 'PARTICIPATION' | 'APPRECIATION'
  image: string
}

export const certificates: Certificate[] = [
  { id: 'agrivision', event: 'AgriVision 2.0 · National Level Agri-thon', result: 'Winner · 1st place', details: 'Engineers Without Borders Club, KLS Gogte Institute of Technology, with the Institution’s Innovation Council (IIC), Belagavi · 8–9 April 2026.', category: 'AWARD', image: '/certificates/agri-vision-and-hackathons-01.webp' },
  { id: 'hack4hire', event: 'Hack4Hire 2026 · 24-hour National Hackathon', result: 'Runner-up · Team Impact+', details: 'Maharaja Institute of Technology, Mysore · Team ID H4H012-03 · 30–31 October 2026.', category: 'RUNNER-UP', image: '/certificates/agri-vision-and-hackathons-02.webp' },
  { id: 'wave', event: 'WAVE 3.0 · 24-hour National Hackathon', result: 'Participation', details: 'BVV Sangha’s Basaveshwar Engineering College, Bagalkote · 13–14 March 2026.', category: 'PARTICIPATION', image: '/certificates/agri-vision-and-hackathons-03.webp' },
  { id: 'vj-hackathon', event: 'VJ Hackathon 2026', result: 'Participation', details: 'VNR Vignana Jyothi Institute of Engineering & Technology, Telangana.', category: 'PARTICIPATION', image: '/certificates/agri-vision-and-hackathons-04.webp' },
  { id: 'vj-abstract', event: 'VJ Hackathon 2026 · Abstract Review', result: 'Abstract Review round · Team Impact+', details: 'VNR Vignana Jyothi Institute of Engineering & Technology, Telangana.', category: 'PARTICIPATION', image: '/certificates/agri-vision-and-hackathons-05.webp' },
  { id: 'kdsh', event: 'Kharagpur Data Science Hackathon 2026', result: 'Participation', details: 'Indian Institute of Technology Kharagpur.', category: 'PARTICIPATION', image: '/certificates/agri-vision-and-hackathons-06.webp' },
  { id: 'the-anvil', event: 'The Anvil · Ascent', result: 'Participation', details: 'Scaler School of Technology, Bengaluru.', category: 'PARTICIPATION', image: '/certificates/agri-vision-and-hackathons-07.webp' },
  { id: 'build-bharat', event: 'Build with Bharat 4.0', result: 'Participation · Team Impact+', details: 'Organized by Codeverse.', category: 'PARTICIPATION', image: '/certificates/agri-vision-and-hackathons-08.webp' },
  { id: 'codequest-idea', event: 'Bharat Academix CodeQuest · Idea Submission', result: 'Idea Submission stage · Team Impact+', details: 'Organized by Bharat Academix.', category: 'PARTICIPATION', image: '/certificates/agri-vision-and-hackathons-09.webp' },
  { id: 'codequest-prototype', event: 'Bharat Academix CodeQuest · Prototype Development', result: 'Prototype Development stage · Team Impact+', details: 'Organized by Bharat Academix.', category: 'PARTICIPATION', image: '/certificates/agri-vision-and-hackathons-10.webp' },
  { id: 'ideathon-nmit', event: 'Ideathon 7.0', result: 'Participation', details: 'Nitte Meenakshi Institute of Technology (NMIT), Yelahanka.', category: 'PARTICIPATION', image: '/certificates/agri-vision-and-hackathons-11.webp' },
  { id: 'ideathon-uiet', event: 'Ideathon 2026', result: 'Participation · Team muragodsrajan19', details: 'University Institute of Engineering and Technology (UIET), Chandigarh.', category: 'PARTICIPATION', image: '/certificates/agri-vision-and-hackathons-12.webp' },
  { id: 'ideathon-round-one', event: 'Ideathon 2026 · Round 1', result: 'Online Idea Submission & Screening', details: 'University Institute of Engineering and Technology (UIET), Chandigarh · Team muragodsrajan19.', category: 'PARTICIPATION', image: '/certificates/agri-vision-and-hackathons-13.webp' },
  { id: 'energy-week', event: 'India Energy Week 2026', result: 'Certificate of Appreciation', details: 'Acclero Technologies Pvt. Ltd. (PowerStackers community) · For representing PowerStackers, an AI-first Microsoft Power Platform community.', category: 'APPRECIATION', image: '/certificates/agri-vision-and-hackathons-14.webp' },
]
