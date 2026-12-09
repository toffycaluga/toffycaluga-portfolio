import type { L } from './i18n';

/** `usedIn` apunta a un producto (slug), un empleo (id) o `argos`. `icon` es un archivo de src/retro/icons. */
export interface Skill { name: string; usedIn: string[]; icon?: string }

export const skills: { area: L; items: Skill[] }[] = [
  {
    area: { es: 'Backend', en: 'Backend' },
    items: [
      { name: 'TypeScript', usedIn: ['circusclick', 'popclick', 'lirkus', 'skillnest'], icon: 'ts' },
      { name: 'Node.js', usedIn: ['circusclick', 'popclick', 'lirkus', 'desafio-docente', 'el-quisco'], icon: 'node' },
      { name: 'Express', usedIn: ['circusclick', 'popclick', 'skillnest', 'desafio-docente'], icon: 'express' },
      { name: 'tRPC', usedIn: ['lirkus'] },
    ],
  },
  {
    area: { es: 'Datos', en: 'Data' },
    items: [
      { name: 'PostgreSQL', usedIn: ['circusclick', 'popclick', 'lirkus', 'desafio-docente', 'sindicato', 'el-quisco'], icon: 'postgres' },
      { name: 'Prisma', usedIn: ['circusclick', 'popclick', 'lirkus'] },
      { name: 'SQLite', usedIn: ['popclick'] },
      { name: 'MongoDB', usedIn: ['skillnest'], icon: 'mongodb' },
    ],
  },
  {
    area: { es: 'Interfaces', en: 'Interfaces' },
    items: [
      { name: 'React', usedIn: ['circusclick', 'popclick', 'lirkus', 'skillnest', 'desafio-docente'], icon: 'react' },
      { name: 'Next.js', usedIn: ['circusclick', 'popclick', 'lirkus'] },
      { name: 'Electron', usedIn: ['popclick'] },
    ],
  },
  {
    area: { es: 'Calidad', en: 'Quality' },
    items: [
      { name: 'Vitest', usedIn: ['circusclick', 'popclick', 'lirkus'] },
      { name: 'Supertest', usedIn: ['circusclick', 'popclick'] },
      { name: 'Playwright', usedIn: ['lirkus'] },
    ],
  },
  {
    area: { es: 'Entrega', en: 'Delivery' },
    items: [
      { name: 'Docker', usedIn: ['lirkus'] },
      { name: 'GitHub Actions', usedIn: ['lirkus'] },
      { name: 'AWS S3', usedIn: ['circusclick'] },
    ],
  },
  {
    area: { es: 'Otros lenguajes', en: 'Other languages' },
    items: [
      { name: 'Python', usedIn: ['skillnest', 'argos'], icon: 'python' },
      { name: 'Ruby on Rails', usedIn: ['sindicato'], icon: 'rails' },
    ],
  },
];
