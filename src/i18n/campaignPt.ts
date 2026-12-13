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
  ic1_garricks_march: {
    title: 'Coroa de Ferro I: Marcha de Garrick',
    subtitle: 'Vanguarda de Ironhold • Guardião Garrick',
    objectiveSummary: 'Lidere a muralha de escudos de Garrick pelas pontes e tome o Forte da Fronteira.',
  },
  ic2_vesperas_armada: {
    title: 'Coroa de Ferro II: Armada de Vespera',
    subtitle: 'Frota Tempestade • Almirante Vespera',
    objectiveSummary: 'Comande a frota e os Dragões do Vento de Vespera para dominar o Estreito do Horizonte.',
  },
  ic3_kaels_gambit: {
    title: 'Coroa de Ferro III: Gambito de Kael',
    subtitle: 'Forja Arcana • Grão-Artífice Kael',
    objectiveSummary: 'Domine os Portais Arcanos e Golens de Guerra para flanquear a Princesa Mona.',
  },
  ic4_malakors_decree: {
    title: 'Coroa de Ferro IV: Decreto de Malakor',
    subtitle: 'Trono de Obsidiana • Alto Regente Malakor',
    objectiveSummary: 'Libere o Domínio de Obsidiana de Malakor e quebre a vanguarda final de Solaria.',
  },
};

export const PUZZLES_PT: Record<string, PuzzleTranslation> = {
  puzzle_1_thunder_charge: {
    title: 'Desafio I: A Investida do Trovão',
    subtitle: 'Vença em 1 Turno usando o Crítico de Investida dos Cavaleiros (+15% Atq)',
    conceptTag: '⚡ Crítico de Investida',
    hint: 'Cavaleiros ativam ⚡ Investida (+15% Atq) ao mover 4+ casas antes de atacar. Cavalgue pela estrada da esquerda com impulso total!',
  },
  puzzle_2_breakthrough: {
    title: 'Desafio II: Ruptura Trovão Gêmeo',
    subtitle: 'Vença em 1 Turno usando o Poder de Ruptura da Tilly',
    conceptTag: '⚡ Ruptura de Herói',
    hint: 'Ative o Trovão Gêmeo de Tilly (100 Valor) primeiro! Romper o Portão ou abater um inimigo ativa ⚡ Ruptura para Tilly agir uma segunda vez.',
  },
  puzzle_3_starfall_phalanx: {
    title: 'Desafio III: Chuva Estelar e Falange',
    subtitle: 'Vença em 1 Turno combinando Chuva Estelar de Mona com Crítico de Falange',
    conceptTag: '✦ Área + Falange',
    hint: 'Use a Proteção Estelar de Mona para enfraquecer ambos os Cavaleiros (−2 PV em área) e posicione seus Piqueiros ao lado dos Espadachins para ⚡ Falange (+15% Atq)!',
  },
  puzzle_4_high_ground_heal: {
    title: 'Desafio IV: Cerco em Terreno Elevado',
    subtitle: 'Vença em 1 Turno curando uma Balista na Montanha antes de disparar',
    conceptTag: '✦ Ordem das Ações',
    hint: 'Uma Balista ferida causa metade do dano! Faça seu Clérigo Solar curar a Balista (+5 PV) PRIMEIRO e depois dispare da Montanha (⚡ Terreno Elevado +15% Atq)!',
  },
  puzzle_5_sister_resonance: {
    title: 'Desafio V: Ressonância Escudo Celeste',
    subtitle: 'Vença em 1 Turno com Ressonância 2× das Irmãs + Rajada de Percy',
    conceptTag: '★ Ressonância 2×',
    hint: 'Posicione Wren ao lado de Percy para ativar Falange Escudo Celeste, use o Mergulho de Percy (atingindo o Dragão com −3 PV e Ressonância 2×) e ataque!',
  },
  puzzle_6_mist_ambush: {
    title: 'Desafio VI: Névoa da Floresta',
    subtitle: 'Vença em 1 Turno revelando uma emboscada na Floresta sob Névoa de Guerra',
    conceptTag: '🌫 Névoa de Guerra',
    hint: 'Na Névoa de Guerra, inimigos escondidos em Florestas só são revelados por um aliado adjacente! Mova seus Batedores ao lado da Floresta em (6,3) para sua Balista disparar!',
  },
  puzzle_7_crown_shield: {
    title: 'Desafio VII: Coroa e Escudo',
    subtitle: 'Vença em 1 Turno combinando a Aura de Comando de Wren + Crítico de Falange',
    conceptTag: '★ Aura + Falange',
    hint: 'Wren não pode cruzar o rio, mas sua Aura de Comando (+15% Ataque) alcança 2 casas! Mova Wren para (3,2), posicione seus Espadachins em (5,3) para Falange (+15%) e ataque o Batedor com os Piqueiros de (5,2)!',
  },
  puzzle_8_tempest_surge: {
    title: 'Desafio VIII: Onda Tempestuosa',
    subtitle: 'Elimine o Dragão de Ironhold em 1 Turno com o Poder de Herói de Mona',
    conceptTag: '⚡ Poder em Área',
    hint: 'Ative o Poder de Herói de Mona (100 Valor) primeiro para atingir o Dragão com raios e finalize-o com seu Mago de Batalha!',
  },
  puzzle_9_twin_thunder: {
    title: 'Desafio IX: Trovão Gêmeo Montado',
    subtitle: 'Elimine Garrick em 1 Turno usando a Maestria Cavalgada Arcana de Mona',
    conceptTag: '✦ Dupla Gêmea',
    hint: 'Faça Mona montar com Tilly primeiro para formar uma Heroína Dupla de 200 PV e cavalgue pela estrada para esmagar Garrick!',
  },
  puzzle_10_gale_swoop: {
    title: 'Desafio X: Mergulho Vendaval',
    subtitle: 'Derrote AMBOS os inimigos alinhados em 1 golpe com o Rasante Vendaval de Percy',
    conceptTag: '✦ Mergulho Vendaval',
    hint: 'O Mergulho Vendaval de Percy atinge dois inimigos alinhados! Ataque de (4,2) o Espadachim em (5,2) para atingir a Balista em (6,2)!',
  },
  puzzle_11_relentless_charge: {
    title: 'Desafio XI: Investida Implacável',
    subtitle: 'Derrote 2 inimigos distantes em 1 Turno com a Investida Implacável de Tilly',
    conceptTag: '✦ Renovação por Abate',
    hint: 'A Investida Implacável de Tilly renova o turno após um abate! Derrote o Batedor em (4,2) primeiro e depois avance na Balista em (7,2)!',
  },
  puzzle_12_royal_aegis_hold: {
    title: 'Desafio XII: Defesa Égide Real',
    subtitle: 'Mantenha o Espadachim VIP vivo por 2 Turnos sob o cerco do Trabuco',
    conceptTag: '🛡 Égide Real + Cura',
    hint: 'Um Trabuco inimigo do outro lado do rio mira seu Espadachim VIP! Posicione Wren ao lado do VIP em (2,3) para Égide Real (−20% dano) e cure-o com o Clérigo em AMBOS os turnos!',
  },
  puzzle_13_battering_gate: {
    title: 'Desafio XIII: Derrubando o Portão',
    subtitle: 'Elimine o guarda, cure sua Balista e quebre o Portão de 100 PV em 1 Turno',
    conceptTag: '⛏ Cerco ao Portão',
    hint: 'Um Piqueiro bloqueia a única entrada do Portão! Cure sua Balista ferida com o Clérigo, derrote o Piqueiro com a Investida dos Cavaleiros e quebre o Portão com a Balista e o Golem!',
  },
  puzzle_14_two_turn_siege: {
    title: 'Desafio XIV: Cerco em 2 Turnos',
    subtitle: 'Limpe a guarnição e o flanco, depois capture a Cidadela de Ironhold em 2 Turnos',
    conceptTag: '⚑ Captura em 2 Turnos',
    hint: 'Limpe a Cidadela com Cavaleiros de Grifo, elimine o Piqueiro com Balista e Cavaleiros no Turno 1 e capture a Cidadela nos Turnos 1 e 2!',
  },
  puzzle_15_wagon_blitz: {
    title: 'Desafio XV: Relâmpago na Carroça',
    subtitle: 'Quebre o bloqueio, escolte a Carroça de Guerra e capture a Vila em 3 Turnos',
    conceptTag: '🛞 Transporte Terrestre',
    hint: 'Elimine o Batedor em (5,2) com Cavaleiros primeiro, embarque Espadachins na Carroça, desembarque na Vila (7,2) e derrube o Piqueiro no Turno 2 enquanto captura!',
  },
  puzzle_16_bridgehead_hold: {
    title: 'Desafio XVI: Cabeça de Ponte',
    subtitle: 'Destrua a Balista inimiga e bloqueie a ponte para salvar seu VIP por 2 Turnos',
    conceptTag: '🛡 Defesa da Ponte',
    hint: 'Voe com Cavaleiros de Grifo para destruir a Balista inimiga em (5,1), bloqueie a Ponte (4,2) com Piqueiros e cure-os com o Clérigo no Turno 2!',
  },
  puzzle_17_gatehouse_snipe: {
    title: 'Desafio XVII: Assalto ao Portão',
    subtitle: 'Elimine o guarda do portão e derrube o Portão de 100 PV em 2 Turnos',
    conceptTag: '⛏ Cerco em 2 Turnos',
    hint: 'Elimine o Piqueiro com Balista e Cavaleiros no Turno 1 para seu Golem atingir o Portão, e quebre o Portão no Turno 2!',
  },
  puzzle_18_shrine_race: {
    title: 'Desafio XVIII: Corrida ao Santuário',
    subtitle: 'Limpe o Santuário de Guerra e sua escolta, depois capture-o em 2 Turnos',
    conceptTag: '⛩ Controle de Santuário',
    hint: 'Elimine o Espadachim no Santuário (5,2) com seu Mago de Batalha, derrote o Batedor com Cavaleiros e capture o Santuário nos Turnos 1 e 2!',
  },
  puzzle_19_island_drop: {
    title: 'Desafio XIX: Desembarque na Ilha',
    subtitle: 'Rompa o bloqueio naval e a praia, depois desembarque e capture a Vila em 3 Turnos',
    conceptTag: '⛵ Desembarque Naval',
    hint: 'Afunde a Galé bloqueadora em (5,2) com sua Galé, bombardeie a Vila (6,2) com seu Galeão, desembarque do Dracar e capture nos Turnos 2 e 3!',
  },
  puzzle_20_pegasus_express: {
    title: 'Desafio XX: Expresso Pégaso',
    subtitle: 'Limpe os interceptores e a Cidadela, depois atravesse as montanhas pelo ar em 3 Turnos',
    conceptTag: '🦅 Ponte Aérea',
    hint: 'Derrube o Cavaleiro de Grifo em (6,2) com Dracos do Vento e limpe a Cidadela (7,2) com Cavaleiros de Grifo; depois voe com o Esquife Pégaso para desembarcar e capturar!',
  },
  puzzle_21_broadside_volley: {
    title: 'Desafio XXI: Salva Naval',
    subtitle: 'Rompa a escolta naval e afunde a Serpente Marinha de Ironhold em 1 Turno',
    conceptTag: '⚓ Fogo Concentrado',
    hint: 'Afunde a Galé escolta em (5,2) com sua primeira Galé, bombardeie a Serpente Marinha com o Galeão e finalize com sua segunda Galé!',
  },
  puzzle_22_sky_supremacy: {
    title: 'Desafio XXII: Supremacia Aérea',
    subtitle: 'Cure seus Dracos do Vento e coordene fogo antiaéreo para abater ambos os voadores em 1 Turno',
    conceptTag: '⚡ Antiaéreos',
    hint: 'Cure seus Dracos do Vento feridos com o Clérigo primeiro, enfraqueça o Dragão com um Mago de Batalha, finalize com os Dracos e derrube os Grifos com o segundo Mago!',
  },
  puzzle_23_reef_ambush: {
    title: 'Desafio XXIII: Emboscada no Recife',
    subtitle: 'Use cobertura de Recife (2★) e fogo de Galeão para afundar ambos os navios em 2 Turnos',
    conceptTag: '⚓ Cobertura Naval',
    hint: 'Entre no Recife (4,2) com sua Galé para 2★ de defesa contra a Galé inimiga enquanto seu Galeão bombardeia a Serpente Marinha por 2 turnos!',
  },
  puzzle_24_amphibious_assault: {
    title: 'Desafio XXIV: Assalto Anfíbio',
    subtitle: 'Bombardeie a costa, leve Espadachins pelo mar e capture a Cidadela da Ilha em 3 Turnos',
    conceptTag: '⛵ Invasão Completa',
    hint: 'Turno 1: Bombardeie a Cidadela (6,2) com o Galeão e desembarque Espadachins do Dracar. Turnos 2 e 3: Bombardeie o Piqueiro (7,2) enquanto captura!',
  },
  puzzle_25_assassins_lunge: {
    title: 'Desafio XXV: Bote Assassino',
    subtitle: 'Isole Vespera para ativar Mergulho de Flanco Duplo e elimine-a em 1 Turno',
    conceptTag: '⚡ Mergulho Duplo',
    hint: 'Elimine o Espadachim em (6,3) com seus Cavaleiros para isolar Vespera e ataque-a com AMBOS os Cavaleiros de Grifo (Mergulho de Flanco +15% cada)!',
  },
  puzzle_26_clerics_miracle: {
    title: 'Desafio XXVI: Milagre do Clérigo',
    subtitle: 'Cure seus Cavaleiros, limpe o bloqueio na estrada e avance em Investida em 1 Turno',
    conceptTag: '✦ Curar e Investir',
    hint: 'Cure seus Cavaleiros feridos com o Clérigo, limpe o Piqueiro da estrada (5,2) com o Mago de Batalha e avance 4 casas para esmagar o Cavaleiro inimigo!',
  },
  puzzle_27_decoy_bait: {
    title: 'Desafio XXVII: Quebra do Desfiladeiro',
    subtitle: 'Rompa as duas linhas do desfiladeiro para destruir o Trabuco em 2 Turnos',
    conceptTag: '⚔ Ruptura em 2 Turnos',
    hint: 'Derrote o Cavaleiro em (4,2) com Balista e Piqueiros no Turno 1 para avançar Mago de Batalha e Cavaleiros, depois limpe o Piqueiro em (6,2) no Turno 2 e destrua o Trabuco!',
  },
  puzzle_28_recruited_reinforcements: {
    title: 'Desafio XXVIII: Reforços Recrutados',
    subtitle: 'Recrute Espadachins no Quartel avançado, limpe os guardas e capture em 3 Turnos',
    conceptTag: '🏰 Economia e Ritmo',
    hint: 'Recrute Espadachins em (4,2) enquanto seus Cavaleiros limpam a Vila (6,2) no Turno 1; no Turno 2 elimine o Batedor (7,3) e capture a Vila nos Turnos 2 e 3!',
  },
  puzzle_29_twin_citadel_blitz: {
    title: 'Desafio XXIX: Assalto à Muralha de Ferro',
    subtitle: 'Cure seu Trabuco, derrote o Cavaleiro guarda e quebre o Portão de 100 PV em 2 Turnos',
    conceptTag: '⛏ Fortaleza em 2 Turnos',
    hint: 'Cure seu Trabuco com o Clérigo e bombardeie o Portão no Turno 1 enquanto Balista e Piqueiros eliminam o Cavaleiro em (5,2); finalize o Portão no Turno 2 com o Golem!',
  },
  puzzle_30_crown_of_four: {
    title: 'Desafio XXX: Coroa das Quatro',
    subtitle: 'As 4 Irmãs se unem! Derrote AMBOS: o Alto Regente Malakor E seu Dragão em 1 Turno!',
    conceptTag: '♛ Final das 4 Irmãs',
    hint: 'Ative o Poder de Herói de Wren, una Mona e Tilly em Dupla e coordene as quatro Irmãs para derrotar Malakor E seu Dragão em 1 turno!',
  },
};
