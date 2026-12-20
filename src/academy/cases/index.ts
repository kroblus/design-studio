import type { Brief, Project } from '../model'
import { careBriefs, careProjects } from './care'
import { readerBriefs, readerProjects } from './reader'
import { shopBriefs, shopProjects } from './shop'
import { toolBriefs, toolProjects } from './tool'
import { deskBriefs, deskProjects } from './desk'
import { socialBriefs, socialProjects } from './social'

export const briefs: Brief[] = [
  ...careBriefs,
  ...readerBriefs,
  ...shopBriefs,
  ...toolBriefs,
  ...deskBriefs,
  ...socialBriefs,
]
export const projects: Project[] = [
  ...careProjects,
  ...readerProjects,
  ...shopProjects,
  ...toolProjects,
  ...deskProjects,
  ...socialProjects,
]
