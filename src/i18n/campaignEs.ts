import type { MissionTranslation, PuzzleTranslation } from '@/i18n/campaign';

export const CAMPAIGN_MISSIONS_ES: Record<string, MissionTranslation> = {
  // ── Act I ──
  act1_m1: {
    title: 'Fuerte Fronterizo',
    subtitle: 'Acto I • Misión 1 — La Chispa de la Rebelión',
    objectiveSummary:
      'Rompe la Puerta del Castillo de Ironhold y captura su Ciudadela (o derrota a todos los enemigos).',
  },
  act1_m2: {
    title: 'Paso Aguja del Sol',
    subtitle: 'Acto I • Misión 2 — Alas Sobre las Cumbres',
    objectiveSummary:
      'Flanquea el paso montañoso con Grifos y Fundíbulos para tomar la Ciudadela de Ironhold.',
  },
  act1_m3: {
    title: 'Ciudadelas Gemelas',
    subtitle: 'Acto I • Misión 3 — La Trampa del Artífice',
    objectiveSummary:
      'Supera en maniobra al Alto Artífice Kael a través de los puentes simétricos y captura su Ciudadela.',
  },
  act1_m4: {
    title: 'Valle de Hierro',
    subtitle: 'Acto I • Misión 4 — Cuatro Puentes, Una Carga',
    objectiveSummary:
      'Cruza los cuatro puentes del Valle de Hierro y derriba la fortaleza noreste de Garrick.',
  },
  act1_m5: {
    title: 'Alba de Solaria',
    subtitle: 'Acto I • Final — Liberación de la Capital',
    objectiveSummary:
      'Rompe las puertas gemelas de la capital ocupada y recupera la Ciudadela de Solaria.',
  },
  act1_secret: {
    title: 'Sendero del Fuerte Maderero',
    subtitle: '★ Secreto Acto I — Cabalgata Arcana de Mona',
    objectiveSummary:
      'Sigue las huellas hasta el fuerte oculto del recodo del río y derrota a la guarnición de Ironhold.',
    masteryCoachTip:
      '★ CABALGATA ARCANA: Selecciona a Mona y haz clic en su Hermana aliada para montar juntas. Crea una unidad de 200 PV (20/20) que ataca y contraataca DOS VECES y superpone sus Auras. ¡Desmontar divide los PV por igual!',
  },

  // ── Act II-A Vanguard ──
  act2a_m6: {
    title: 'Costa Ceniza',
    subtitle: 'Acto II-A • Misión 6A — Rompiendo el Bloqueo',
    objectiveSummary:
      'Toma 2 Santuarios Sagrados en Costa Ceniza (o captura la Ciudadela costera de Vespera) para asegurar la cabeza de playa.',
  },
  act2a_m7: {
    title: 'Archipiélago Quebrado',
    subtitle: 'Acto II-A • Misión 7A — Tormenta Sobre las Islas',
    objectiveSummary:
      'Dirige fuerzas terrestres, aéreas y navales por las islas y captura la Ciudadela oriental.',
  },
  act2a_m8: {
    title: 'La Forja de Gólems',
    subtitle: 'Acto II-A • Misión 8A — Hierro y Arcano',
    objectiveSummary:
      'Destruye las 3 Puertas de la Forja (o captura la Ciudadela de Kael) para detener la producción de Gólems.',
  },
  act2a_m9: {
    title: 'Estrecho Marea Gemela',
    subtitle: 'Acto II-A • Misión 9A — Duelo en los Angostos',
    objectiveSummary: 'Abre paso entre la escolta naval y derrota a la Almirante Vespera.',
  },
  act2a_m10: {
    title: 'Caída de la Armada',
    subtitle: 'Acto II-A • Clímax — Mar Abierto',
    objectiveSummary:
      'Destroza la armada final de Vespera y asegura el desembarco en el continente de Ironhold.',
  },
  act2a_secret: {
    title: 'La Aguja del Faro',
    subtitle: '★ Misión Secreta (Acto II-A) — Desbloquea Picada Vendaval de Percy',
    objectiveSummary:
      'Asalta la calzada isleña de Vespera y pon a prueba la Picada Vendaval de Percy.',
    masteryCoachTip:
      '★ PICADA VENDAVAL: Ataca a un enemigo con otro enemigo justo detrás en línea recta: ¡Percy golpea a AMBOS objetivos y solo recibe ½ daño de contraataque!',
  },

  // ── Act III-A Vanguard ──
  act3a_m11: {
    title: 'El Muro de Ceniza',
    subtitle: 'Acto III-A • Misión 11A — La Primera Brecha',
    objectiveSummary:
      'Rompe las murallas fronterizas de ceniza de Ironhold y abre el camino hacia el corazón enemigo.',
  },
  act3a_m12: {
    title: 'El Honor de Garrick',
    subtitle: 'Acto III-A • Misión 12A — La Elección de un Soldado',
    objectiveSummary: 'Derrota limpiamente a la guarnición del valle de Garrick para ganarte su confianza.',
  },
  act3a_m13: {
    title: 'Bastión Aguja Celeste',
    subtitle: 'Acto III-A • Misión 13A — Guerra en las Nubes',
    objectiveSummary:
      'Domina las cumbres alpinas y derriba la fortaleza aérea de la Almirante Vespera.',
  },
  act3a_m14: {
    title: 'El Crisol Arcano',
    subtitle: 'Acto III-A • Misión 14A — Corazón de la Forja',
    objectiveSummary:
      'Neutraliza el Crisol Arcano de Kael antes de que sus constructos aplasten la vanguardia.',
  },
  act3a_m15: {
    title: 'Fuerte Obsidiana',
    subtitle: 'Acto III-A • FINAL VANGUARDIA — Caída de la Corona de Hierro',
    objectiveSummary:
      'Asalta el Fuerte Obsidiana con las cuatro Hermanas juntas y derrota al Alto Regente Malakor.',
  },
  act3a_secret: {
    title: 'Cuenca del Glaciar',
    subtitle: '★ Misión Secreta (Acto III-A) — Desbloquea Carga Implacable de Tilly',
    objectiveSummary:
      'Barre el campamento alpino de Ironhold usando la Carga Implacable de Tilly.',
    masteryCoachTip:
      '★ CARGA IMPLACABLE: Una vez por turno al derrotar a un enemigo (¡incluso llevando a su gemela Mona!), Tilly recupera su movimiento y ataque completos para un segundo golpe.',
  },

  // ── Act II-B Bulwark ──
  act2b_m6: {
    title: 'Vigilancia Fronteriza',
    subtitle: 'Acto II-B • Misión 6B — La Primera Línea',
    objectiveSummary:
      'Detén el avance de reconocimiento de Garrick y protege las aldeas fronterizas de Solaria.',
  },
  act2b_m7: {
    title: 'Puerto del Socorro',
    subtitle: 'Acto II-B • Misión 7B — Rompiendo el Cerco Naval',
    objectiveSummary:
      'Libera el puerto sitiado y expulsa a los barcos de bloqueo de Vespera.',
  },
  act2b_m8: {
    title: 'El Puente del Saboteador',
    subtitle: 'Acto II-B • Misión 8B — Exponiendo la Mentira',
    objectiveSummary: 'Alcanza la columna de falsa bandera del Artífice Kael y derrota a Kael.',
  },
  act2b_m9: {
    title: 'Cielos de Solaria',
    subtitle: 'Acto II-B • Misión 9B — Tormenta de Dragones',
    objectiveSummary: 'Resiste 8 turnos contra la incursión aérea de dragones de Vespera.',
  },
  act2b_m10: {
    title: 'Intercambio de Prisioneros',
    subtitle: 'Acto II-B • Clímax — Honor Entre Guerreros',
    objectiveSummary:
      'Protege el intercambio en el puente y rompe la emboscada encubierta de Ironhold.',
  },
  act2b_secret: {
    title: 'Ruina de la Alta Guardia',
    subtitle: '★ Misión Secreta (Acto II-B) — Desbloquea Égida Real de Wren',
    objectiveSummary:
      'Rompe el asedio de Kael en el paso montañoso con el muro de escudos de la Égida Real de Wren.',
    masteryCoachTip:
      '★ ÉGIDA REAL: Los aliados directamente adyacentes a Wren reciben −20% de daño de todos los ataques y se curan +2 PV pasivamente al comienzo de cada turno de Solaria.',
  },

  // ── Act III-B Bulwark ──
  act3b_m11: {
    title: 'La Deserción de Garrick',
    subtitle: 'Acto III-B • Misión 11B — Rompiendo Filas',
    objectiveSummary:
      'Lucha junto a la vanguardia de Gólems de Garrick para detener la columna arrasadora de Kael.',
  },
  act3b_m12: {
    title: 'Marea de Hierro',
    subtitle: 'Acto III-B • Misión 12B — La Tormenta Costera',
    objectiveSummary:
      'Resiste 9 turnos en el malecón de Solaria contra toda la armada de Vespera.',
  },
  act3b_m13: {
    title: 'El Asedio Roto',
    subtitle: 'Acto III-B • Misión 13B — Silenciando la Artillería',
    objectiveSummary:
      'Contraataca el campamento de asedio adelantado de Kael y derrota al Artífice Kael.',
  },
  act3b_m14: {
    title: 'Marcha del Tirano',
    subtitle: 'Acto III-B • Misión 14B — El Anillo Exterior',
    objectiveSummary:
      'Defiende el anillo exterior de Solaria durante 10 turnos frente a la Guardia Real de Malakor.',
  },
  act3b_m15: {
    title: 'Defensa en las Puertas de Solaria',
    subtitle: 'Acto III-B • FINAL BALUARTE — Caída del Déspota',
    objectiveSummary:
      'Destroza la Gran Invasión de Malakor y derrota al Alto Regente Malakor ante las Puertas de Solaria.',
  },
  act3b_secret: {
    title: 'Aldea del Recodo del Río',
    subtitle: '★ Misión Secreta (Acto III-B) — Desbloquea Bendición de la Ciudadela',
    objectiveSummary:
      'Libera la Aldea del Recodo del Río impulsada por la Bendición de la Ciudadela Real.',
    masteryCoachTip:
      '★ BENDICIÓN DE LA CIUDADELA: Las 4 Hermanas comienzan cada batalla con +15 de Valor, y cada Vínculo de Hermanas superpuesto otorga +10% extra de Ataque y Defensa.',
  },

  // ── Epilogue ──
  ep1_wrens_oath: {
    title: 'Epílogo I: El Juramento de Wren',
    subtitle: 'Asegurando el Fuerte Fronterizo Reconstruido',
    objectiveSummary: 'Despeja a los rezagados de Ironhold y captura la Ciudadela.',
  },
  ep2_percys_horizon: {
    title: 'Epílogo II: El Horizonte de Percy',
    subtitle: 'Despejando las Rutas Marítimas del Sur',
    objectiveSummary: 'Reabre las rutas comerciales del Archipiélago y derrota a los restos de Vespera.',
  },
  ep3_monas_archive: {
    title: 'Epílogo III: El Archivo de Mona',
    subtitle: 'Sellando el Crisol Descontrolado',
    objectiveSummary: 'Apaga los Gólems de Guerra descontrolados de Kael y asegura el Crisol Arcano.',
  },
  ep4_tillys_thunder: {
    title: 'Epílogo IV: El Trueno de Tilly',
    subtitle: 'Barriendo la Frontera de Ceniza',
    objectiveSummary: 'Rompe el bloqueo rebelde a lo largo del Muro de Ceniza y abre la ruta montañosa.',
  },
  ep5_crown_of_four: {
    title: 'Epílogo V: Corona de Cuatro',
    subtitle: 'El Gran Torneo de Solaria',
    objectiveSummary: '¡Lidera a las cuatro Hermanas juntas para ganar el Gran Torneo de Paz!',
  },
};

export const PUZZLES_ES: Record<string, PuzzleTranslation> = {
  puzzle_1_thunder_charge: {
    title: 'Prueba I: La Carga del Trueno',
    conceptTag: '⚡ Crítico de Carga',
    hint: 'Los Caballeros activan ⚡ Carga (+15% Atq) al moverse 4+ casillas antes de atacar. ¡Cabalga por el camino desde la izquierda con todo el impulso!',
  },
  puzzle_2_breakthrough: {
    title: 'Prueba II: Ruptura Trueno Gemelo',
    conceptTag: '⚡ Ruptura de Héroe',
    hint: '¡Activa primero el Trueno Gemelo de Tilly (100 Valor)! Derribar la Puerta o lograr un KO activa ⚡ Ruptura para que Tilly actúe una segunda vez.',
  },
  puzzle_3_starfall_phalanx: {
    title: 'Prueba III: Lluvia Estelar y Falange',
    conceptTag: '✦ Área + Falange',
    hint: 'Desata el Escudo Estelar de Mona para debilitar a ambos Caballeros (−2 PV en área) y coloca a tus Piqueros junto a tus Espadachines para activar ⚡ Falange (+15% Atq).',
  },
  puzzle_4_high_ground_heal: {
    title: 'Prueba IV: Asedio en Terreno Elevado',
    conceptTag: '✦ Orden de Acciones',
    hint: '¡Una Balista herida inflige la mitad de daño! Haz que tu Clérigo Solar cure primero a la Balista (+5 PV) y luego dispara desde la Montaña (⚡ Terreno Elevado +15% Atq).',
  },
  puzzle_5_sister_resonance: {
    title: 'Prueba V: Resonancia Escudo Celeste',
    conceptTag: '★ Resonancia 2×',
    hint: 'Coloca a Wren junto a Percy para activar Falange Escudo Celeste, desata la Picada de Percy (dañando al Dragón con −3 PV y Resonancia 2×) y remata.',
  },
  puzzle_6_mist_ambush: {
    title: 'Prueba VI: Niebla del Bosque',
    conceptTag: '🌫 Niebla de Guerra',
    hint: 'En Niebla de Guerra, los enemigos ocultos en Bosques solo se revelan con un aliado adyacente. ¡Mueve a tus Batidores junto al Bosque en (6,3) para que la Balista dispare!',
  },
};
