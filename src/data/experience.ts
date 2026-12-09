import type { L } from './i18n';

export interface Job {
  id: string;
  company: string;
  role: L;
  /** AAAA-MM. Sin `end`, sigue en curso. */
  start: string;
  end?: string;
  note?: L;
  points: L[];
}

export const experience: Job[] = [
  {
    id: 'cirxoft',
    company: 'Cirxoft SpA',
    role: { es: 'Founder & Full Stack Software Engineer', en: 'Founder & Full Stack Software Engineer' },
    start: '2026-05',
    points: [{ es: 'Diseño, desarrollo y operación de CircusClick, PopClick y Lirkus.', en: 'Design, development and operation of CircusClick, PopClick and Lirkus.' }],
  },
  {
    id: 'skillnest',
    company: 'Skillnest',
    role: { es: 'Prácticas profesionales de Backend y Testing', en: 'Backend & Software Testing Intern' },
    start: '2026-07',
    end: '2026-09',
    points: [
      { es: 'Aporté 49 archivos de pruebas automatizadas a proyectos con React, Express y MongoDB.', en: 'Contributed 49 automated test files to projects built with React, Express and MongoDB.' },
      { es: 'Desarrollé scripts Python para migrar y anonimizar datos, con validaciones y rollback.', en: 'Developed Python scripts for data migration and anonymization, with validation and rollback.' },
      { es: 'Creé un validador de archivos Excel con React y TypeScript.', en: 'Built an Excel validation tool with React and TypeScript.' },
    ],
  },
  {
    id: 'desafio-docente',
    company: 'Desafío Latam',
    role: { es: 'Technical Instructor, Full Stack Development', en: 'Technical Instructor, Full Stack Development' },
    start: '2025-09',
    end: '2026-10',
    note: { es: 'En paralelo a la tutoría', en: 'Alongside the tutor role' },
    points: [{ es: 'Guié proyectos con JavaScript, React, Node.js, Express y PostgreSQL. Revisé código y arquitectura.', en: 'Guided projects built with JavaScript, React, Node.js, Express and PostgreSQL. Reviewed code and architecture.' }],
  },
  {
    id: 'desafio-tutor',
    company: 'Desafío Latam',
    role: { es: 'Technical Tutor, Full Stack Development', en: 'Technical Tutor, Full Stack Development' },
    start: '2023-12',
    end: '2026-10',
    points: [{ es: 'Expliqué conceptos técnicos complejos, depuración, Git y buenas prácticas.', en: 'Explained complex technical concepts, debugging, Git and best practices.' }],
  },
  {
    id: 'sindicato',
    company: 'Sindicato Circense de Chile',
    role: { es: 'Full Stack Developer', en: 'Full Stack Developer' },
    start: '2023-07',
    end: '2023-11',
    points: [{ es: 'Desarrollé una plataforma de postulaciones para artistas con Ruby on Rails y PostgreSQL.', en: 'Built an online platform for artist applications with Ruby on Rails and PostgreSQL.' }],
  },
  {
    id: 'el-quisco',
    company: 'Municipalidad de El Quisco',
    role: { es: 'Software Developer & Technical Advisor', en: 'Software Developer & Technical Advisor' },
    start: '2023-07',
    end: '2023-07',
    points: [{ es: 'Modernicé un sistema de votaciones con Node.js y PostgreSQL.', en: 'Modernized a voting system with Node.js and PostgreSQL.' }],
  },
  {
    id: 'elemental',
    company: 'Elemental Studio',
    role: { es: 'Full Stack Developer', en: 'Full Stack Developer' },
    start: '2022-04',
    end: '2022-08',
    points: [{ es: 'Desarrollé una aplicación de conteo de votos para eventos en vivo, en un equipo Scrum.', en: 'Built a vote-counting application for live events, in a Scrum team.' }],
  },
];
