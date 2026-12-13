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
  ic1_garricks_march: {
    title: 'Corona de Hierro I: Marcha de Garrick',
    subtitle: 'Vanguardia de Ironhold • Guardián Garrick',
    objectiveSummary: 'Lidera el muro de escudos de Garrick por los puentes y toma el Bastión Fronterizo.',
  },
  ic2_vesperas_armada: {
    title: 'Corona de Hierro II: Armada de Vespera',
    subtitle: 'Flota Tempestad • Almirante Vespera',
    objectiveSummary: 'Dirige la flota y los Dragones de Viento de Vespera para dominar el Estrecho del Horizonte.',
  },
  ic3_kaels_gambit: {
    title: 'Corona de Hierro III: Gambito de Kael',
    subtitle: 'Forja Arcana • Sumo Artífice Kael',
    objectiveSummary: 'Domina los Portales Arcanos y Gólems de Guerra para flanquear a la Princesa Mona.',
  },
  ic4_malakors_decree: {
    title: 'Corona de Hierro IV: Decreto de Malakor',
    subtitle: 'Trono de Obsidiana • Alto Regente Malakor',
    objectiveSummary: 'Desata el Dominio de Obsidiana de Malakor y rompe la vanguardia final de Solaria.',
  },
};

export const PUZZLES_ES: Record<string, PuzzleTranslation> = {
  puzzle_1_thunder_charge: {
    title: 'Prueba I: La Carga del Trueno',
    subtitle: 'Gana en 1 Turno usando el Crítico de Carga de los Caballeros (+15% Atq)',
    conceptTag: '⚡ Crítico de Carga',
    hint: 'Los Caballeros activan ⚡ Carga (+15% Atq) al moverse 4+ casillas antes de atacar. ¡Cabalga por el camino desde la izquierda con todo el impulso!',
  },
  puzzle_2_breakthrough: {
    title: 'Prueba II: Ruptura Trueno Gemelo',
    subtitle: 'Gana en 1 Turno usando el Poder de Ruptura de Tilly',
    conceptTag: '⚡ Ruptura de Héroe',
    hint: '¡Activa primero el Trueno Gemelo de Tilly (100 Valor)! Derribar la Puerta o lograr un KO activa ⚡ Ruptura para que Tilly actúe una segunda vez.',
  },
  puzzle_3_starfall_phalanx: {
    title: 'Prueba III: Lluvia Estelar y Falange',
    subtitle: 'Gana en 1 Turno combinando la Lluvia Estelar de Mona con Crítico de Falange',
    conceptTag: '✦ Área + Falange',
    hint: 'Desata el Escudo Estelar de Mona para debilitar a ambos Caballeros (−2 PV en área) y coloca a tus Piqueros junto a tus Espadachines para activar ⚡ Falange (+15% Atq).',
  },
  puzzle_4_high_ground_heal: {
    title: 'Prueba IV: Asedio en Terreno Elevado',
    subtitle: 'Gana en 1 Turno curando una Balista en la Montaña antes de disparar',
    conceptTag: '✦ Orden de Acciones',
    hint: '¡Una Balista herida inflige la mitad de daño! Haz que tu Clérigo Solar cure primero a la Balista (+5 PV) y luego dispara desde la Montaña (⚡ Terreno Elevado +15% Atq).',
  },
  puzzle_5_sister_resonance: {
    title: 'Prueba V: Resonancia Escudo Celeste',
    subtitle: 'Gana en 1 Turno con Resonancia 2× de Hermanas + Ráfaga de Percy',
    conceptTag: '★ Resonancia 2×',
    hint: 'Coloca a Wren junto a Percy para activar Falange Escudo Celeste, desata la Picada de Percy (dañando al Dragón con −3 PV y Resonancia 2×) y remata.',
  },
  puzzle_6_mist_ambush: {
    title: 'Prueba VI: Niebla del Bosque',
    subtitle: 'Gana en 1 Turno revelando una emboscada en el Bosque bajo Niebla de Guerra',
    conceptTag: '🌫 Niebla de Guerra',
    hint: 'En Niebla de Guerra, los enemigos ocultos en Bosques solo se revelan con un aliado adyacente. ¡Mueve a tus Batidores junto al Bosque en (6,3) para que la Balista dispare!',
  },
  puzzle_7_crown_shield: {
    title: 'Prueba VII: Corona y Escudo',
    subtitle: 'Gana en 1 Turno combinando el Aura de Mando de Wren + Crítico de Falange',
    conceptTag: '★ Aura + Falange',
    hint: 'Wren no puede cruzar el río, pero su Aura de Mando (+15% Ataque) alcanza 2 casillas. ¡Mueve a Wren a (3,2), coloca a tus Espadachines en (5,3) para Falange (+15%) y golpea al Batidor con los Piqueros desde (5,2)!',
  },
  puzzle_8_tempest_surge: {
    title: 'Prueba VIII: Oleada Tempestuosa',
    subtitle: 'Elimina al Dragón de Ironhold en 1 Turno con el Poder de Héroe de Mona',
    conceptTag: '⚡ Poder en Área',
    hint: 'Activa primero el Poder de Héroe de Mona (100 Valor) para golpear al Dragón con rayos y remátalo con tu Mago de Batalla.',
  },
  puzzle_9_twin_thunder: {
    title: 'Prueba IX: Trueno Gemelo Montado',
    subtitle: 'Elimina a Garrick en 1 Turno usando la Maestría Cabalgata Arcana de Mona',
    conceptTag: '✦ Tándem Gemelo',
    hint: '¡Haz que Mona monte con Tilly primero para formar un Héroe Tándem de 200 PV y cabalga por el camino para aplastar a Garrick!',
  },
  puzzle_10_gale_swoop: {
    title: 'Prueba X: Picada Vendaval',
    subtitle: 'Derrota a AMBOS enemigos alineados en 1 golpe con la Picada Vendaval de Percy',
    conceptTag: '✦ Picada Vendaval',
    hint: 'La Picada Vendaval de Percy golpea a dos enemigos en línea. ¡Ataca desde (4,2) al Espadachín en (5,2) para alcanzar también la Balista en (6,2)!',
  },
  puzzle_11_relentless_charge: {
    title: 'Prueba XI: Carga Implacable',
    subtitle: 'Derrota a 2 enemigos distantes en 1 Turno con la Carga Implacable de Tilly',
    conceptTag: '✦ Refresco por KO',
    hint: '¡La Carga Implacable de Tilly refresca su turno tras un KO! Derrota primero al Batidor en (4,2) y luego carga contra la Balista en (7,2).',
  },
  puzzle_12_royal_aegis_hold: {
    title: 'Prueba XII: Defensa Égida Real',
    subtitle: 'Mantén vivo al Espadachín VIP durante 2 Turnos bajo el asedio del Trabuquete',
    conceptTag: '🛡 Égida Real + Curación',
    hint: '¡Un Trabuquete enemigo al otro lado del río apunta a tu Espadachín VIP! Coloca a Wren junto al VIP en (2,3) para Égida Real (−20% daño) y cúralo con el Clérigo en AMBOS turnos.',
  },
  puzzle_13_battering_gate: {
    title: 'Prueba XIII: Derribo de la Puerta',
    subtitle: 'Despeja al guardia, cura tu Balista y derriba la Puerta de 100 PV en 1 Turno',
    conceptTag: '⛏ Asedio de Puerta',
    hint: '¡Un Piquero bloquea la única entrada a la Puerta! Cura tu Balista herida con el Clérigo, despeja al Piquero con la Carga de tus Caballeros y derrumba la Puerta con la Balista y el Gólem.',
  },
  puzzle_14_two_turn_siege: {
    title: 'Prueba XIV: Asedio en 2 Turnos',
    subtitle: 'Despeja la guarnición y el flanco, luego captura la Ciudadela de Ironhold en 2 Turnos',
    conceptTag: '⚑ Captura en 2 Turnos',
    hint: 'Despeja la Ciudadela con Jinetes de Grifo, elimina al Piquero con Balista y Caballeros en el Turno 1, y captura la Ciudadela en los Turnos 1 y 2.',
  },
  puzzle_15_wagon_blitz: {
    title: 'Prueba XV: Relámpago en Carreta',
    subtitle: 'Rompe el bloqueo, escolta la Carreta de Guerra y captura la Aldea en 3 Turnos',
    conceptTag: '🛞 Transporte Terrestre',
    hint: 'Despeja al Batidor en (5,2) con tus Caballeros primero, embarca Espadachines en la Carreta, desembarca en la Aldea (7,2) y despeja al Piquero en el Turno 2 mientras capturas.',
  },
  puzzle_16_bridgehead_hold: {
    title: 'Prueba XVI: Cabeza de Puente',
    subtitle: 'Destruye la Balista enemiga y bloquea el puente para salvar a tu VIP por 2 Turnos',
    conceptTag: '🛡 Defensa de Puente',
    hint: 'Vuela con Jinetes de Grifo para destruir la Balista enemiga en (5,1), bloquea el Puente (4,2) con Piqueros y cúralos con el Clérigo en el Turno 2.',
  },
  puzzle_17_gatehouse_snipe: {
    title: 'Prueba XVII: Asalto a la Puerta',
    subtitle: 'Despeja al guardia de la puerta y derriba la Puerta de 100 PV en 2 Turnos',
    conceptTag: '⛏ Asedio en 2 Turnos',
    hint: 'Despeja al Piquero con Balista y Caballeros en el Turno 1 para que tu Gólem golpee la Puerta, y derrúmbala en el Turno 2.',
  },
  puzzle_18_shrine_race: {
    title: 'Prueba XVIII: Carrera al Santuario',
    subtitle: 'Despeja el Santuario de Guerra y su escolta, luego captúralo en 2 Turnos',
    conceptTag: '⛩ Control de Santuario',
    hint: 'Despeja al Espadachín sobre el Santuario (5,2) con tu Mago de Batalla, elimina al Batidor con Caballeros y captura el Santuario en los Turnos 1 y 2.',
  },
  puzzle_19_island_drop: {
    title: 'Prueba XIX: Desembarco Isleño',
    subtitle: 'Rompe el bloqueo naval y la playa, luego desembarca y captura la Aldea en 3 Turnos',
    conceptTag: '⛵ Desembarco Naval',
    hint: 'Hunde la Galera bloqueadora en (5,2) con tu Galera, bombardea la Aldea (6,2) con tu Galeón, desembarca desde el Drakkar y captura en los Turnos 2 y 3.',
  },
  puzzle_20_pegasus_express: {
    title: 'Prueba XX: Expreso Pegaso',
    subtitle: 'Despeja los interceptores y la Ciudadela, luego cruza las montañas por aire en 3 Turnos',
    conceptTag: '🦅 Puente Aéreo',
    hint: 'Despeja al Jinete de Grifo en (6,2) con Dracos del Viento y la Ciudadela (7,2) con Jinetes de Grifo; luego vuela con el Esquife Pegaso para desembarcar y capturar.',
  },
  puzzle_21_broadside_volley: {
    title: 'Prueba XXI: Descarga Naval',
    subtitle: 'Rompe la escolta naval y hunde la Serpiente Marina de Ironhold en 1 Turno',
    conceptTag: '⚓ Fuego Concentrado',
    hint: 'Hunde la Galera escolta en (5,2) con tu primera Galera, bombardea a la Serpiente Marina con el Galeón y remátala con tu segunda Galera.',
  },
  puzzle_22_sky_supremacy: {
    title: 'Prueba XXII: Supremacía Aérea',
    subtitle: 'Cura tus Dracos del Viento y coordina fuego antiaéreo para derribar ambos voladores en 1 Turno',
    conceptTag: '⚡ Antiaéreos',
    hint: 'Cura primero tus Dracos del Viento heridos con el Clérigo, debilita al Dragón con un Mago de Batalla, remátalo con Dracos y derriba a los Grifos con tu segundo Mago.',
  },
  puzzle_23_reef_ambush: {
    title: 'Prueba XXIII: Emboscada en Arrecife',
    subtitle: 'Usa cobertura de Arrecife (2★) y fuego de Galeón para hundir ambos barcos en 2 Turnos',
    conceptTag: '⚓ Cobertura Naval',
    hint: 'Entra en el Arrecife (4,2) con tu Galera para 2★ de defensa contra la Galera enemiga mientras tu Galeón bombardea a la Serpiente Marina durante 2 turnos.',
  },
  puzzle_24_amphibious_assault: {
    title: 'Prueba XXIV: Asalto Anfibio',
    subtitle: 'Bombardea la costa, cruza Espadachines y captura la Ciudadela Isleña en 3 Turnos',
    conceptTag: '⛵ Invasión Completa',
    hint: 'Turno 1: Bombardea la Ciudadela (6,2) con el Galeón y desembarca Espadachines desde el Drakkar. Turnos 2 y 3: Bombardea al Piquero (7,2) mientras capturas.',
  },
  puzzle_25_assassins_lunge: {
    title: 'Prueba XXV: Estocada Asesina',
    subtitle: 'Aísla a Vespera para activar Doble Picada de Flanco y elimínala en 1 Turno',
    conceptTag: '⚡ Doble Picada de Flanco',
    hint: 'Elimina al Espadachín en (6,3) con tus Caballeros para aislar a Vespera y remátala con AMBOS Jinetes de Grifo (Picada de Flanco +15% cada uno).',
  },
  puzzle_26_clerics_miracle: {
    title: 'Prueba XXVI: Milagro del Clérigo',
    subtitle: 'Cura a tus Caballeros, despeja el camino y atraviesa con Carga en 1 Turno',
    conceptTag: '✦ Curar y Cargar',
    hint: 'Cura a tus Caballeros heridos con el Clérigo, despeja al Piquero del camino (5,2) con tu Mago de Batalla y carga 4 casillas contra el Caballero enemigo.',
  },
  puzzle_27_decoy_bait: {
    title: 'Prueba XXVII: Ruptura del Paso',
    subtitle: 'Rompe ambas líneas del paso de montaña para destruir el Trabuquete en 2 Turnos',
    conceptTag: '⚔ Ruptura en 2 Turnos',
    hint: 'Rompe al Caballero en (4,2) con Balista y Piqueros en el Turno 1 para que avancen tu Mago de Batalla y Caballeros, luego despeja al Piquero en (6,2) en el Turno 2 y destruye el Trabuquete.',
  },
  puzzle_28_recruited_reinforcements: {
    title: 'Prueba XXVIII: Refuerzos Reclutados',
    subtitle: 'Recluta Espadachines en tu Cuartel avanzado, despeja los guardias y captura en 3 Turnos',
    conceptTag: '🏰 Economía y Ritmo',
    hint: 'Recluta Espadachines en (4,2) mientras tus Caballeros despejan la Aldea (6,2) en el Turno 1; en el Turno 2 elimina al Batidor (7,3) y captura la Aldea en los Turnos 2 y 3.',
  },
  puzzle_29_twin_citadel_blitz: {
    title: 'Prueba XXIX: Asalto al Muro de Hierro',
    subtitle: 'Cura tu Trabuquete, rompe al Caballero guardia y derriba la Puerta de 100 PV en 2 Turnos',
    conceptTag: '⛏ Fortaleza en 2 Turnos',
    hint: 'Cura tu Trabuquete con el Clérigo y bombardea la Puerta en el Turno 1 mientras Balista y Piqueros despejan al Caballero en (5,2); remata la Puerta en el Turno 2 con tu Gólem.',
  },
  puzzle_30_crown_of_four: {
    title: 'Prueba XXX: Corona de Cuatro',
    subtitle: '¡Las 4 Hermanas se unen! Derrota a AMBOS: el Alto Regente Malakor Y su Dragón en 1 Turno',
    conceptTag: '♛ Final de las 4 Hermanas',
    hint: 'Activa el Poder de Héroe de Wren, une a Mona y Tilly en Tándem y coordina a las cuatro Hermanas para derrotar a Malakor Y a su Dragón en 1 turno.',
  },
};
