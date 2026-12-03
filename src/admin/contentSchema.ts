import { Award, Boxes, BriefcaseBusiness, FolderKanban } from 'lucide-react'
import type { CollectionKey } from './firebaseAdmin'

export type FieldSpec = { key:string; label:string; type?:'text'|'textarea'|'url'|'date'|'number'|'file'|'checkbox'; accept?:string; wide?:boolean; hint?:string; required?:boolean }
export const sections: Record<CollectionKey,{title:string;singular:string;icon:typeof Award;fields:FieldSpec[]}> = {
  profile:{title:'Portfolio profile',singular:'Profile',icon:BriefcaseBusiness,fields:[
    {key:'title',label:'Display name',required:true},{key:'role',label:'Professional role'},{key:'description',label:'Hero introduction',type:'textarea',wide:true},{key:'asset',label:'Profile photo',type:'file',accept:'image/jpeg,image/png,image/webp'},{key:'published',label:'Publish profile',type:'checkbox'},
  ]},
  album:{title:'Event album',singular:'Album photo',icon:FolderKanban,fields:[
    {key:'title',label:'Photo title',required:true},{key:'organization',label:'Event or organization'},{key:'date',label:'Event date',type:'date'},{key:'description',label:'Photo description',type:'textarea',wide:true},{key:'asset',label:'Event photo',type:'file',accept:'image/jpeg,image/png,image/webp'},{key:'published',label:'Show in public album',type:'checkbox'},
  ]},
  certificates:{title:'Certificates',singular:'Certificate',icon:Award,fields:[
    {key:'title',label:'Certificate title',required:true},{key:'organization',label:'Issuing organization'},{key:'category',label:'Recognition type',hint:'Award, Runner-up, Participation, or Appreciation.'},{key:'issueDate',label:'Issue date',type:'date'},{key:'description',label:'Description',type:'textarea',wide:true},{key:'credentialId',label:'Credential ID'},{key:'verificationUrl',label:'Verification URL',type:'url'},{key:'asset',label:'Certificate file',type:'file',accept:'image/jpeg,image/png,image/webp,application/pdf',hint:'JPG, PNG, WebP or PDF · 10 MB max'},{key:'published',label:'Published',type:'checkbox'},
  ]},
  projects:{title:'Projects',singular:'Project',icon:FolderKanban,fields:[
    {key:'title',label:'Project name',required:true},{key:'category',label:'Laptop category',hint:'Use web, app, ai, iot, or geo.'},{key:'description',label:'Description',type:'textarea',wide:true},{key:'features',label:'Key features',type:'textarea',wide:true,hint:'Enter one feature per line.'},{key:'technologies',label:'Technologies',type:'textarea',wide:true,hint:'Enter one technology per line.'},{key:'githubUrl',label:'GitHub link',type:'url'},{key:'liveUrl',label:'Live project link',type:'url'},{key:'asset',label:'Project thumbnail',type:'file',accept:'image/jpeg,image/png,image/webp'},{key:'featured',label:'Featured project',type:'checkbox'},{key:'published',label:'Published',type:'checkbox'},
  ]},
  achievements:{title:'Achievements',singular:'Achievement',icon:BriefcaseBusiness,fields:[
    {key:'title',label:'Achievement title',required:true},{key:'organization',label:'Event or organization'},{key:'date',label:'Date',type:'date'},{key:'position',label:'Position or result'},{key:'description',label:'Description',type:'textarea',wide:true},{key:'asset',label:'Achievement image',type:'file',accept:'image/jpeg,image/png,image/webp'},{key:'published',label:'Published',type:'checkbox'},
  ]},
  skills:{title:'Skills',singular:'Skill',icon:Boxes,fields:[
    {key:'name',label:'Skill name',required:true},{key:'category',label:'Category'},{key:'level',label:'Level or proficiency'},{key:'published',label:'Published',type:'checkbox'},
  ]},
  experience:{title:'Experience',singular:'Experience entry',icon:BriefcaseBusiness,fields:[
    {key:'title',label:'Role or position',required:true},{key:'company',label:'Company',required:true},{key:'employmentType',label:'Employment type',hint:'Internship, full-time, part-time, contract, or freelance.'},{key:'location',label:'Location'},{key:'startDate',label:'Start date',type:'date',required:true},{key:'endDate',label:'End date',type:'date',hint:'Leave empty for a current role.'},{key:'currentlyWorking',label:'I currently work here',type:'checkbox'},{key:'description',label:'Description and contributions',type:'textarea',wide:true},{key:'asset',label:'Company or role image',type:'file',accept:'image/jpeg,image/png,image/webp',hint:'JPG, PNG, or WebP · 10 MB max'},{key:'published',label:'Published',type:'checkbox'},
  ]},
}
export const navSections:CollectionKey[]=['profile','certificates','projects','album','achievements','skills','experience']
