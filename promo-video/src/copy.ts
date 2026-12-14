export type VideoLang = 'en' | 'pt';

export interface VideoCopy {
  scene1: {
    pill: string;
    line1: string;
    line2: string;
    sub: string;
  };
  scene2: {
    subtitle: string;
  };
  scene3: {
    features: Array<{ step: string; label: string; sub: string }>;
    scraping: {
      title: string;
      subtitle: string;
      sources: Array<{ name: string; tag: string }>;
      roleLabel: string;
      roleValue: string;
      locLabel: string;
      locValue: string;
      scanningBtn: string;
      scanBtn: string;
      readyStatus: string;
      scanningStatus: string;
      completeStatus: string;
      newMatchesBadge: string;
      activeBadge: string;
      // company = fonte da vaga; salary = estado da vaga (o vídeo não mostra salários inventados)
      discovered: Array<{ title: string; company: string; loc: string; salary: string; appearAt: number }>;
    };
    pipeline: {
      title: string;
      subtitle: string;
      viewPill: string;
      cols: {
        found: string;
        applied: string;
        interview: string;
      };
      matchTag: string;
      activeBadge: string;
      remoteWord: string;
      staticCards: {
        found1Tag: string;
        found2Tag: string;
        applied1Tag: string;
        applied2Tag: string;
        interview1Tag: string;
        interview2Tag: string;
      };
    };
    discord: {
      title: string;
      subtitle: string;
      sentStatus: string;
      connectedStatus: string;
      sendTestBtn: string;
      justNow: string;
      embedTitle: string;
      atsMatchLabel: string;
      sourceVal: string;
      locationLabel: string;
      locationVal: string;
      livenessLabel: string;
      livenessVal: string;
    };
    cv: {
      studioTitle: string;
      templates: Array<{ name: string; tag: string; accent: string; score: number }>;
      scoreLabel: string;
      role2Col: string;
      role1Col: string;
      remoteEu: string;
      skillsLabel: string;
      summaryLabel: string;
      summaryShortLabel: string;
      coreStackLabel: string;
      experienceLabel: string;
      summary2Col: string;
      exp2ColTitle: string;
      exp2ColB1: string;
      exp2ColB2: string;
      summary1Col: string;
      exp1ColTitle: string;
      exp1ColB1: string;
    };
    langSwitch: {
      instantBadge: string;
    };
  };
  scene4: {
    title: string;
    highlights: [string, string, string, string, string];
  };
  scene5: {
    betaBadge: string;
    headline: string;
    ctaButton: string;
    attributionPrefix: string;
    attributionSuffix: string;
  };
  scene6: {
    betaPill: string;
    openSourcePill: string;
    headline: string;
    subtitle: string;
    footerPrefix: string;
    footerMiddle: string;
  };
}

// O CV mostrado no construtor é um exemplo fictício (Alex Morgan, example.com).
export const VIDEO_COPY: Record<VideoLang, VideoCopy> = {
  en: {
    scene1: {
      pill: 'Job search, organised',
      line1: 'Every application',
      line2: 'in one register.',
      sub: 'Find jobs, check they are still open and track each step.',
    },
    scene2: {
      subtitle: 'One register for your job applications.',
    },
    scene3: {
      features: [
        { step: '01', label: 'Search across sources', sub: 'Net-Empregos, ATS portals, Google Jobs and JobSpy, without duplicates' },
        { step: '02', label: 'Application pipeline', sub: 'From available to interview, stage by stage' },
        { step: '03', label: 'Discord alerts', sub: 'New jobs and interviews sent to your server' },
        { step: '04', label: 'CV templates and ATS check', sub: 'A4 templates with a live ATS score' },
        { step: '05', label: 'Seven languages', sub: 'EN, PT, ES, DE, ZH, AR and KO' },
      ],
      scraping: {
        title: 'Search across sources',
        subtitle: 'Results from each source, without duplicates, with the distance to you',
        sources: [
          { name: 'Net-Empregos', tag: 'Portugal' },
          { name: 'Career-Ops ATS', tag: 'Greenhouse • Lever • Ashby' },
          { name: 'Google Jobs', tag: 'SerpApi / JSearch' },
          { name: 'JobSpy', tag: 'LinkedIn & Indeed' },
        ],
        roleLabel: 'Role:',
        roleValue: 'Full stack engineer',
        locLabel: 'Location:',
        locValue: 'Lisbon / Remote',
        scanningBtn: 'Searching…',
        scanBtn: 'Search',
        readyStatus: 'Ready to search 4 sources',
        scanningStatus: 'Searching the sources…',
        completeStatus: 'Search done: 3 new jobs',
        newMatchesBadge: '+3 new',
        activeBadge: 'Active',
        discovered: [
          { title: 'Senior Full Stack Engineer', company: 'Net-Empregos', loc: 'Lisbon', salary: 'Active', appearAt: 85 },
          { title: 'Backend Developer (Python)', company: 'Greenhouse', loc: 'Remote • EU', salary: 'Active', appearAt: 108 },
          { title: 'Frontend Developer (React / TS)', company: 'Google Jobs', loc: 'Porto', salary: 'Active', appearAt: 130 },
        ],
      },
      pipeline: {
        title: 'Application pipeline',
        subtitle: 'Each job, from available to offer',
        viewPill: 'Board',
        cols: {
          found: 'Available',
          applied: 'Applied',
          interview: 'Interview',
        },
        matchTag: 'Active',
        activeBadge: 'Active',
        remoteWord: 'Remote',
        staticCards: {
          found1Tag: 'Net-Empregos',
          found2Tag: 'Greenhouse',
          applied1Tag: 'Tailored CV',
          applied2Tag: 'Applied',
          interview1Tag: 'Interview',
          interview2Tag: 'Technical',
        },
      },
      discord: {
        title: 'Discord webhook',
        subtitle: 'Alerts for new jobs and interviews',
        sentStatus: 'Alert sent (HTTP 204)',
        connectedStatus: 'Webhook connected',
        sendTestBtn: 'Send test',
        justNow: 'Just now',
        embedTitle: 'New job found',
        atsMatchLabel: 'Source',
        sourceVal: 'Net-Empregos',
        locationLabel: 'Location',
        locationVal: 'Lisbon',
        livenessLabel: 'Status',
        livenessVal: 'Active',
      },
      cv: {
        studioTitle: 'CV builder',
        templates: [
          { name: 'Classic ATS', tag: '1 column', accent: '#1e293b', score: 98 },
          { name: 'Modern executive', tag: '2 columns', accent: '#007a54', score: 94 },
          { name: 'Tech minimalist', tag: 'Engineering', accent: '#0f766e', score: 96 },
        ],
        scoreLabel: 'Live ATS score',
        role2Col: 'Staff full stack engineer',
        role1Col: 'Senior full stack engineer • alex@example.com • Remote',
        remoteEu: 'Remote • Europe',
        skillsLabel: 'Skills',
        summaryLabel: 'Professional summary',
        summaryShortLabel: 'Summary',
        coreStackLabel: 'Core stack',
        experienceLabel: 'Experience',
        summary2Col: 'Builds distributed web applications and fast APIs with React, TypeScript and Python.',
        exp2ColTitle: 'Lead software engineer, CloudScale',
        exp2ColB1: '• Cut p95 API latency by 42%.',
        exp2ColB2: '• Automated the CI/CD pipeline.',
        summary1Col: 'Software engineer building React, TypeScript and Python FastAPI systems in cloud teams.',
        exp1ColTitle: 'Lead full stack engineer, CloudScale (2022 to now)',
        exp1ColB1: '• Cut API response time by 42%.',
      },
      langSwitch: {
        instantBadge: 'Switches at once',
      },
    },
    scene4: {
      title: 'Everything in one register.',
      highlights: ['Job search', 'Applications', 'Discord alerts', 'CV builder', '7 languages'],
    },
    scene5: {
      betaBadge: 'Beta',
      headline: 'Organise your job search.',
      ctaButton: 'Create an account',
      attributionPrefix: 'Inspired by',
      attributionSuffix: 'on GitHub, built independently for the web',
    },
    scene6: {
      betaPill: 'Beta',
      openSourcePill: 'Open source',
      headline: 'Open source and in beta.',
      subtitle: 'The full source code is on GitHub:',
      footerPrefix: 'Based on',
      footerMiddle: 'concepts • Live at',
    },
  },
  pt: {
    scene1: {
      pill: 'Procura de emprego organizada',
      line1: 'Todas as candidaturas',
      line2: 'num só registo.',
      sub: 'Encontre vagas, confirme que estão abertas e acompanhe cada etapa.',
    },
    scene2: {
      subtitle: 'Um registo para as suas candidaturas.',
    },
    scene3: {
      features: [
        { step: '01', label: 'Pesquisa em várias fontes', sub: 'Net-Empregos, portais ATS, Google Jobs e JobSpy, sem duplicados' },
        { step: '02', label: 'Registo de candidaturas', sub: 'De disponível a entrevista, etapa a etapa' },
        { step: '03', label: 'Alertas no Discord', sub: 'Vagas novas e entrevistas enviadas para o seu servidor' },
        { step: '04', label: 'Modelos de CV e verificação ATS', sub: 'Modelos A4 com pontuação ATS em tempo real' },
        { step: '05', label: 'Sete línguas', sub: 'PT, EN, ES, DE, ZH, AR e KO' },
      ],
      scraping: {
        title: 'Pesquisa em várias fontes',
        subtitle: 'Resultados de cada fonte, sem duplicados e com a distância até si',
        sources: [
          { name: 'Net-Empregos', tag: 'Portugal' },
          { name: 'Career-Ops ATS', tag: 'Greenhouse • Lever • Ashby' },
          { name: 'Google Jobs', tag: 'SerpApi / JSearch' },
          { name: 'JobSpy', tag: 'LinkedIn e Indeed' },
        ],
        roleLabel: 'Cargo:',
        roleValue: 'Full stack engineer',
        locLabel: 'Local:',
        locValue: 'Lisboa / Remoto',
        scanningBtn: 'A pesquisar…',
        scanBtn: 'Pesquisar',
        readyStatus: 'Pronto para pesquisar 4 fontes',
        scanningStatus: 'A pesquisar as fontes…',
        completeStatus: 'Pesquisa concluída: 3 vagas novas',
        newMatchesBadge: '+3 novas',
        activeBadge: 'Ativa',
        discovered: [
          { title: 'Senior Full Stack Engineer', company: 'Net-Empregos', loc: 'Lisboa', salary: 'Ativa', appearAt: 85 },
          { title: 'Backend Developer (Python)', company: 'Greenhouse', loc: 'Remoto • UE', salary: 'Ativa', appearAt: 108 },
          { title: 'Frontend Developer (React / TS)', company: 'Google Jobs', loc: 'Porto', salary: 'Ativa', appearAt: 130 },
        ],
      },
      pipeline: {
        title: 'Registo de candidaturas',
        subtitle: 'Cada vaga, de disponível até à oferta',
        viewPill: 'Quadro',
        cols: {
          found: 'Disponível',
          applied: 'Candidatado',
          interview: 'Entrevista',
        },
        matchTag: 'Ativa',
        activeBadge: 'Ativa',
        remoteWord: 'Remoto',
        staticCards: {
          found1Tag: 'Net-Empregos',
          found2Tag: 'Greenhouse',
          applied1Tag: 'CV adaptado',
          applied2Tag: 'Submetida',
          interview1Tag: 'Entrevista',
          interview2Tag: 'Técnica',
        },
      },
      discord: {
        title: 'Webhook do Discord',
        subtitle: 'Alertas de vagas novas e entrevistas',
        sentStatus: 'Alerta enviado (HTTP 204)',
        connectedStatus: 'Webhook ligado',
        sendTestBtn: 'Enviar teste',
        justNow: 'Agora',
        embedTitle: 'Vaga nova encontrada',
        atsMatchLabel: 'Fonte',
        sourceVal: 'Net-Empregos',
        locationLabel: 'Local',
        locationVal: 'Lisboa',
        livenessLabel: 'Estado',
        livenessVal: 'Ativa',
      },
      cv: {
        studioTitle: 'Construtor de CV',
        templates: [
          { name: 'ATS clássico', tag: '1 coluna', accent: '#1e293b', score: 98 },
          { name: 'Executivo moderno', tag: '2 colunas', accent: '#007a54', score: 94 },
          { name: 'Tech minimalista', tag: 'Engenharia', accent: '#0f766e', score: 96 },
        ],
        scoreLabel: 'Pontuação ATS em tempo real',
        role2Col: 'Staff full stack engineer',
        role1Col: 'Senior full stack engineer • alex@example.com • Remoto',
        remoteEu: 'Remoto • Europa',
        skillsLabel: 'Competências',
        summaryLabel: 'Resumo profissional',
        summaryShortLabel: 'Resumo',
        coreStackLabel: 'Tecnologias',
        experienceLabel: 'Experiência',
        summary2Col: 'Desenvolve aplicações web distribuídas e APIs rápidas com React, TypeScript e Python.',
        exp2ColTitle: 'Lead software engineer, CloudScale',
        exp2ColB1: '• Reduziu em 42% a latência p95 da API.',
        exp2ColB2: '• Automatizou o pipeline de CI/CD.',
        summary1Col: 'Engenheiro de software com sistemas em React, TypeScript e Python FastAPI em equipas cloud.',
        exp1ColTitle: 'Lead full stack engineer, CloudScale (2022 até hoje)',
        exp1ColB1: '• Reduziu em 42% o tempo de resposta da API.',
      },
      langSwitch: {
        instantBadge: 'Muda na hora',
      },
    },
    scene4: {
      title: 'Tudo num só registo.',
      highlights: ['Pesquisa de vagas', 'Candidaturas', 'Alertas no Discord', 'Construtor de CV', '7 línguas'],
    },
    scene5: {
      betaBadge: 'Beta',
      headline: 'Organize a sua procura de emprego.',
      ctaButton: 'Criar conta',
      attributionPrefix: 'Inspirado no',
      attributionSuffix: 'do GitHub, desenvolvido de forma independente para a web',
    },
    scene6: {
      betaPill: 'Beta',
      openSourcePill: 'Código aberto',
      headline: 'Código aberto e em beta.',
      subtitle: 'O código completo está no GitHub:',
      footerPrefix: 'Baseado nos conceitos do',
      footerMiddle: '• Disponível em',
    },
  },
};
