import type { MissionTranslation, PuzzleTranslation } from '@/i18n/campaign';

export const CAMPAIGN_MISSIONS_PT: Record<string, MissionTranslation> = {
  // ── Act I ──
  act1_m1: {
    title: 'Forte da Fronteira',
    subtitle: 'Ato I • Missão 1 — A Centelha da Rebelião',
    objectiveSummary:
      'Rompa o Portão do Castelo de Ironhold e capture sua Cidadela (ou derrote todos os inimigos).',
  },
  act1_m2: {
    title: 'Desfiladeiro Agulha do Sol',
    subtitle: 'Ato I • Missão 2 — Asas Sobre os Picos',
    objectiveSummary:
      'Flanqueie a passagem montanhosa com Grifos e Trabucos para tomar a Cidadela de Ironhold.',
  },
  act1_m3: {
    title: 'Cidadelas Gêmeas',
    subtitle: 'Ato I • Missão 3 — A Armadilha do Artífice',
    objectiveSummary:
      'Supere o Alto Artífice Kael nas pontes simétricas e capture sua Cidadela.',
  },
  act1_m4: {
    title: 'Vale de Ferro',
    subtitle: 'Ato I • Missão 4 — Quatro Pontes, Uma Investida',
    objectiveSummary:
      'Avance pelas quatro pontes do Vale de Ferro e rompa a fortaleza nordeste de Garrick.',
  },
  act1_m5: {
    title: 'Alvorecer de Solaria',
    subtitle: 'Ato I • Final — Libertação da Capital',
    objectiveSummary:
      'Rompa os portões gêmeos da capital ocupada e reconquiste a Cidadela de Solaria.',
  },
  act1_secret: {
    title: 'Trilha do Forte de Madeira',
    subtitle: '★ Secreto Ato I — Cavalgada Arcana de Mona',
    objectiveSummary:
      'Siga as pegadas até o forte escondido na curva do rio e derrote a guarnição de Ironhold.',
    masteryCoachTip:
      '★ CAVALGADA ARCANA: Selecione Mona e clique na Irmã parceira para montar! Cria uma unidade de 200 PV (20/20) que ataca e contra-ataca DUAS VEZES e sobrepõe as Auras. Desmontar divide os PV igualmente!',
  },

  // ── Act II-A Vanguard ──
  act2a_m6: {
    title: 'Costa das Cinzas',
    subtitle: 'Ato II-A • Missão 6A — Quebrando o Bloqueio',
    objectiveSummary:
      'Conquiste 2 Santuários Sagrados na Costa das Cinzas (ou capture a Cidadela costeira de Vespera) para firmar a cabeça de praia.',
  },
  act2a_m7: {
    title: 'Arquipélago Partido',
    subtitle: 'Ato II-A • Missão 7A — Tempestade Sobre as Ilhas',
    objectiveSummary:
      'Comande forças terrestres, aéreas e navais pelas ilhas e capture a Cidadela oriental.',
  },
  act2a_m8: {
    title: 'A Forja de Golens',
    subtitle: 'Ato II-A • Missão 8A — Ferro e Arcano',
    objectiveSummary:
      'Destrua os 3 Portões da Forja (ou capture a Cidadela de Kael) para desativar a Forja de Golens.',
  },
  act2a_m9: {
    title: 'Estreito Maré Gêmea',
    subtitle: 'Ato II-A • Missão 9A — Duelo nos Canais',
    objectiveSummary: 'Atravesse a escolta naval e derrote a Almirante Vespera.',
  },
  act2a_m10: {
    title: 'Queda da Armada',
    subtitle: 'Ato II-A • Clímax — Mar Aberto',
    objectiveSummary:
      'Despedace a armada final de Vespera e garanta o desembarque no continente de Ironhold.',
  },
  act2a_secret: {
    title: 'A Torre do Farol',
    subtitle: '★ Missão Secreta (Ato II-A) — Desbloqueia Rasante Vendaval de Percy',
    objectiveSummary:
      'Invada a passagem insular de Vespera e teste o Rasante Vendaval de Percy.',
    masteryCoachTip:
      '★ RASANTE VENDAVAL: Ataque um inimigo com outro inimigo logo atrás em linha reta — Percy acerta AMBOS os alvos e sofre apenas ½ do dano de contra-ataque!',
  },

  // ── Act III-A Vanguard ──
  act3a_m11: {
    title: 'A Muralha de Cinzas',
    subtitle: 'Ato III-A • Missão 11A — A Primeira Brecha',
    objectiveSummary:
      'Rompa as muralhas de cinzas de Ironhold e abra caminho para o território inimigo.',
  },
  act3a_m12: {
    title: 'A Honra de Garrick',
    subtitle: 'Ato III-A • Missão 12A — A Escolha de um Soldado',
    objectiveSummary: 'Derrote a guarnição do vale de Garrick de forma honrada para conquistar sua confiança.',
  },
  act3a_m13: {
    title: 'Bastião Agulha Celeste',
    subtitle: 'Ato III-A • Missão 13A — Guerra nas Nuvens',
    objectiveSummary:
      'Conquiste os picos alpinos e derrube a fortaleza aérea da Almirante Vespera.',
  },
  act3a_m14: {
    title: 'O Crisol Arcano',
    subtitle: 'Ato III-A • Missão 14A — Coração da Forja',
    objectiveSummary:
      'Desative o Crisol Arcano de Kael antes que seus constructos esmaguem a vanguarda.',
  },
  act3a_m15: {
    title: 'Forte Obsidiana',
    subtitle: 'Ato III-A • FINAL VANGUARDA — Queda da Coroa de Ferro',
    objectiveSummary:
      'Invada o Forte Obsidiana com as quatro Irmãs juntas e derrote o Alto Regente Malakor.',
  },
  act3a_secret: {
    title: 'Bacia da Geleira',
    subtitle: '★ Missão Secreta (Ato III-A) — Desbloqueia Investida Implacável de Tilly',
    objectiveSummary:
      'Varra o acampamento alpino de Ironhold usando a Investida Implacável de Tilly.',
    masteryCoachTip:
      '★ INVESTIDA IMPLACÁVEL: Uma vez por turno ao abater um inimigo (inclusive carregando sua gêmea Mona!), Tilly renova todo o movimento e ataque para um segundo golpe!',
  },

  // ── Act II-B Bulwark ──
  act2b_m6: {
    title: 'Vigília da Fronteira',
    subtitle: 'Ato II-B • Missão 6B — A Primeira Linha',
    objectiveSummary:
      'Contenha o avanço de reconhecimento de Garrick e proteja as vilas fronteiriças de Solaria.',
  },
  act2b_m7: {
    title: 'Porto do Socorro',
    subtitle: 'Ato II-B • Missão 7B — Rompendo o Cerco Naval',
    objectiveSummary:
      'Liberte o porto cercado e expulse os navios de bloqueio de Vespera.',
  },
  act2b_m8: {
    title: 'A Ponte do Sabotador',
    subtitle: 'Ato II-B • Missão 8B — Expondo a Mentira',
    objectiveSummary: 'Alcance a coluna disfarçada do Artífice Kael e derrote Kael.',
  },
  act2b_m9: {
    title: 'Céus de Solaria',
    subtitle: 'Ato II-B • Missão 9B — Tempestade de Dragões',
    objectiveSummary: 'Resista por 8 turnos contra o ataque aéreo de dragões de Vespera.',
  },
  act2b_m10: {
    title: 'Troca de Prisioneiros',
    subtitle: 'Ato II-B • Clímax — Honra Entre Guerreiros',
    objectiveSummary:
      'Proteja a troca na ponte e desmonte a emboscada secreta de Ironhold.',
  },
  act2b_secret: {
    title: 'Ruína da Alta Vigília',
    subtitle: '★ Missão Secreta (Ato II-B) — Desbloqueia Égide Real de Wren',
    objectiveSummary:
      'Quebre o cerco de Kael no desfiladeiro com a parede de escudos da Égide Real de Wren.',
    masteryCoachTip:
      '★ ÉGIDE REAL: Aliados diretamente adjacentes a Wren sofrem −20% de dano de todos os ataques e curam +2 PV passivamente no início de cada turno de Solaria!',
  },

  // ── Act III-B Bulwark ──
  act3b_m11: {
    title: 'A Deserção de Garrick',
    subtitle: 'Ato III-B • Missão 11B — Rompendo Fileiras',
    objectiveSummary:
      'Lute ao lado da vanguarda de Golens de Garrick para deter a coluna devastadora de Kael.',
  },
  act3b_m12: {
    title: 'Maré de Ferro',
    subtitle: 'Ato III-B • Missão 12B — A Tempestade Costeira',
    objectiveSummary:
      'Segure o paredão costeiro de Solaria por 9 turnos contra toda a armada de Vespera.',
  },
  act3b_m13: {
    title: 'O Cerco Quebrado',
    subtitle: 'Ato III-B • Missão 13B — Silenciando a Artilharia',
    objectiveSummary:
      'Contra-ataque o acampamento de cerco avançado de Kael e derrote o Artífice Kael.',
  },
  act3b_m14: {
    title: 'Marcha do Tirano',
    subtitle: 'Ato III-B • Missão 14B — O Anel Exterior',
    objectiveSummary:
      'Defenda o anel exterior de Solaria por 10 turnos contra a Guarda Real do Alto Regente Malakor.',
  },
  act3b_m15: {
    title: 'Resistência nos Portões de Solaria',
    subtitle: 'Ato III-B • FINAL BALUARTE — Queda do Déspota',
    objectiveSummary:
      'Despedace a Grande Invasão de Malakor e derrote o Alto Regente Malakor nos Portões de Solaria.',
  },
  act3b_secret: {
    title: 'Vila da Curva do Rio',
    subtitle: '★ Missão Secreta (Ato III-B) — Desbloqueia Bênção da Cidadela',
    objectiveSummary:
      'Liberte a Vila da Curva do Rio com a força da Bênção da Cidadela Real.',
    masteryCoachTip:
      '★ BÊNÇÃO DA CIDADELA: Todas as 4 Irmãs começam cada batalha com +15 de Valor, e cada Vínculo das Irmãs sobreposto concede +10% extra de Ataque e Defesa!',
  },

  // ── Epilogue ──
  ep1_wrens_oath: {
    title: 'Epílogo I: O Juramento de Wren',
    subtitle: 'Protegendo o Forte da Fronteira Reconstruído',
    objectiveSummary: 'Elimine os rebeldes remanescentes de Ironhold e capture a Cidadela.',
  },
  ep2_percys_horizon: {
    title: 'Epílogo II: O Horizonte de Percy',
    subtitle: 'Desobstruindo as Rotas Marítimas do Sul',
    objectiveSummary: 'Reabra as rotas comerciais do Arquipélago e derrote os remanescentes de Vespera.',
  },
  ep3_monas_archive: {
    title: 'Epílogo III: O Arquivo de Mona',
    subtitle: 'Selando o Crisol Desgovernado',
    objectiveSummary: 'Desative os Golens de Guerra descontrolados de Kael e proteja o Crisol Arcano.',
  },
  ep4_tillys_thunder: {
    title: 'Epílogo IV: O Trovão de Tilly',
    subtitle: 'Varrendo a Fronteira das Cinzas',
    objectiveSummary: 'Rompa o bloqueio rebelde na Muralha de Cinzas e reabra a estrada montanhosa.',
  },
  ep5_crown_of_four: {
    title: 'Epílogo V: Coroa das Quatro',
    subtitle: 'O Grande Torneio de Solaria',
    objectiveSummary: 'Lidere todas as quatro Irmãs juntas para vencer o Grande Torneio da Paz!',
  },
};

export const PUZZLES_PT: Record<string, PuzzleTranslation> = {
  puzzle_1_thunder_charge: {
    title: 'Desafio I: A Investida do Trovão',
    conceptTag: '⚡ Crítico de Investida',
    hint: 'Cavaleiros ativam ⚡ Investida (+15% Atq) ao mover 4+ casas antes de atacar. Cavalgue pela estrada da esquerda com impulso total!',
  },
  puzzle_2_breakthrough: {
    title: 'Desafio II: Ruptura Trovão Gêmeo',
    conceptTag: '⚡ Ruptura de Herói',
    hint: 'Ative o Trovão Gêmeo de Tilly (100 Valor) primeiro! Romper o Portão ou abater um inimigo ativa ⚡ Ruptura para Tilly agir uma segunda vez.',
  },
  puzzle_3_starfall_phalanx: {
    title: 'Desafio III: Chuva Estelar e Falange',
    conceptTag: '✦ Área + Falange',
    hint: 'Use a Proteção Estelar de Mona para enfraquecer ambos os Cavaleiros (−2 PV em área) e posicione seus Piqueiros ao lado dos Espadachins para ⚡ Falange (+15% Atq)!',
  },
  puzzle_4_high_ground_heal: {
    title: 'Desafio IV: Cerco em Terreno Elevado',
    conceptTag: '✦ Ordem das Ações',
    hint: 'Uma Balista ferida causa metade do dano! Faça seu Clérigo Solar curar a Balista (+5 PV) PRIMEIRO e depois dispare da Montanha (⚡ Terreno Elevado +15% Atq)!',
  },
  puzzle_5_sister_resonance: {
    title: 'Desafio V: Ressonância Escudo Celeste',
    conceptTag: '★ Ressonância 2×',
    hint: 'Posicione Wren ao lado de Percy para ativar Falange Escudo Celeste, use o Mergulho de Percy (atingindo o Dragão com −3 PV e Ressonância 2×) e ataque!',
  },
  puzzle_6_mist_ambush: {
    title: 'Desafio VI: Névoa da Floresta',
    conceptTag: '🌫 Névoa de Guerra',
    hint: 'Na Névoa de Guerra, inimigos escondidos em Florestas só são revelados por um aliado adjacente! Mova seus Batedores ao lado da Floresta em (6,3) para sua Balista disparar!',
  },
};
