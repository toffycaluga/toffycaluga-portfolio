import type { L } from './i18n';

export const profile = {
  name: 'Abraham Lillo',
  alias: 'Toffy Caluga',
  role: 'Full Stack Software Engineer',
  headline: {
    es: 'Construyo software. Desarrollo productos. Resuelvo problemas reales.',
    en: 'I build software, develop products and solve real-world problems.',
  },
  focus: 'Full Stack Software Engineer · Backend · SaaS · Software Quality',
  intro: {
    es: 'Soy Abraham Lillo, fundador de Cirxoft. Diseño la arquitectura backend, desarrollo la interfaz y pruebo lo que entrego.',
    en: 'I’m Abraham Lillo, founder of Cirxoft. I design the backend architecture, build the interface and test what I ship.',
  },
  about: {
    es: 'Mi trayectoria como artista circense me enseñó cómo opera un espectáculo por dentro. Así intento entender cada negocio antes de escribir código.',
    en: 'My background as a circus performer taught me how a show runs from the inside. I try to understand every business that way before writing code.',
  },
  email: 'abraham.lillol@gmail.com',
  linkedin: 'https://www.linkedin.com/in/abraham-lillo-lillo/',
  github: 'https://github.com/toffycaluga',
  cv: { spanish: '/cv/Abraham_Lillo_CV_ES.pdf', english: '/cv/Abraham_Lillo_CV_EN.pdf' },
  method: [
    {
      title: { es: 'Primero, las reglas', en: 'Rules first' },
      text: {
        es: 'Modelo los datos y los permisos antes de la interfaz, y evoluciono el esquema con migraciones versionadas.',
        en: 'I model data and permissions before the interface, and evolve the schema through versioned migrations.',
      },
    },
    {
      title: { es: 'Pensar en el fallo', en: 'Design for failure' },
      text: {
        es: 'Un pago puede avisar dos veces y una caja puede quedarse sin red. El diseño parte de esos casos.',
        en: 'A payment can notify twice and a till can lose its connection. The design starts from those cases.',
      },
    },
    {
      title: { es: 'Probar lo que importa', en: 'Test what matters' },
      text: {
        es: 'Pruebas de API, integración, componentes y E2E con Vitest, Supertest y Playwright.',
        en: 'API, integration, component and E2E tests with Vitest, Supertest and Playwright.',
      },
    },
  ],
  argos: {
    name: 'ARGOS',
    status: { es: 'Proyecto personal de I+D, en fase alfa', en: 'Personal R&D project, in alpha' },
    text: {
      es: 'Asistente local de voz y chat basado en OpenJarvis, un proyecto de código abierto de terceros. Exploro reconocimiento y síntesis de voz, integración de herramientas y automatización del escritorio con confirmación para las acciones sensibles.',
      en: 'A local voice and chat assistant built on OpenJarvis, a third-party open-source project. I explore speech recognition and synthesis, tool integration and desktop automation, with confirmation for sensitive actions.',
    },
    stack: ['Python', 'Vosk', 'Whisper', 'Kokoro', 'MCP'],
    flow: [
      { title: { es: 'Escucha', en: 'Listens' }, text: { es: 'Reconocimiento de voz en local con Vosk y Whisper.', en: 'Local speech recognition with Vosk and Whisper.' } },
      { title: { es: 'Consulta', en: 'Looks things up' }, text: { es: 'Herramientas por MCP y servicios externos en modo de solo lectura.', en: 'Tools over MCP and external services in read-only mode.' } },
      { title: { es: 'Pide permiso', en: 'Asks first' }, text: { es: 'Las acciones sensibles del escritorio esperan una confirmación.', en: 'Sensitive desktop actions wait for a confirmation.' } },
      { title: { es: 'Responde', en: 'Answers' }, text: { es: 'Chat y voz sintetizada en local con Kokoro.', en: 'Chat and locally synthesized speech with Kokoro.' } },
    ],
  },
  education: [
    { title: { es: 'Full Stack Python', en: 'Full Stack Python' }, place: 'Skillnest' },
    { title: { es: 'Ruby on Rails para Startups', en: 'Ruby on Rails for Startups' }, place: 'Talento Digital / Inforcap' },
    { title: { es: 'Full Stack JavaScript', en: 'Full Stack JavaScript' }, place: 'Plataforma 5 / Talento Digital' },
  ],
  languages: [
    { es: 'Español nativo', en: 'Spanish, native' },
    { es: 'Portugués avanzado', en: 'Portuguese, advanced' },
    { es: 'Inglés B1', en: 'English, B1' },
    { es: 'Italiano básico', en: 'Italian, basic' },
  ] satisfies L[],
};
