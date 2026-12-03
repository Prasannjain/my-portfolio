export type AlbumItem = { id:string; title:string; organization:string; date?:string; description?:string; image:string }

export const eventAlbum:AlbumItem[] = [
  { id:'agri-vision-team', title:'AgriVision 2.0 · First Place', organization:'KLS Gogte Institute of Technology, Belagavi', date:'April 2026', description:'Celebrating the team and mentors after the national level Agri-thon.', image:'/images/event-agri-vision.png' },
  { id:'hack4hire-team', title:'Hack4Hire 2026 · Runner-up', organization:'Maharaja Institute of Technology, Mysuru', date:'October 2026', description:'A team photo from the 24-hour national hackathon.', image:'/images/event-hack4hire.png' },
]
