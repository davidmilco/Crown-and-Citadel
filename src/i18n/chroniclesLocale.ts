import type { ChroniclesActMeta } from '@/engine/chronicles/battles';
import type { CampfireScene } from '@/engine/chronicles/campfire';
import type {
  ChroniclesBattleDef,
  ChroniclesHeroId,
  ChroniclesSkillDef,
  ChroniclesTerrain,
} from '@/engine/chronicles/types';
import type { LanguageId } from '@/i18n';

type LocPair = { es: string; pt: string };

const ACT_LOCALE: Record<number, { roman: LocPair; title: LocPair; subtitle: LocPair }> = {
  1: {
    roman: { es: 'Acto I', pt: 'Ato I' },
    title: { es: 'El Corazón de Solaria', pt: 'O Coração de Solaria' },
    subtitle: {
      es: 'Batallas 1–5 • Nv 1–5 • Reuniendo la Compañía del Alba',
      pt: 'Batalhas 1–5 • Nv 1–5 • Reunindo a Companhia da Aurora',
    },
  },
  2: {
    roman: { es: 'Acto II', pt: 'Ato II' },
    title: { es: 'La Costa y el Templo Hundido', pt: 'A Costa e o Templo Submerso' },
    subtitle: {
      es: 'Batallas 6–10 • Nv 5–9 • Carrera contra la Flota de Hierro',
      pt: 'Batalhas 6–10 • Nv 5–9 • Corrida contra a Frota de Ferro',
    },
  },
  3: {
    roman: { es: 'Acto III', pt: 'Ato III' },
    title: { es: 'Los Cañones de Roca Roja', pt: 'Os Desfiladeiros Rubros' },
    subtitle: {
      es: 'Batallas 11–15 • Nv 9–13 • Cruzando los Yermos y Promociones',
      pt: 'Batalhas 11–15 • Nv 9–13 • Cruzando os Ermos e Promoções',
    },
  },
  4: {
    roman: { es: 'Acto IV', pt: 'Ato IV' },
    title: { es: 'Los Alpes de Cumbre Helada', pt: 'Os Alpes do Pico Gelado' },
    subtitle: {
      es: 'Batallas 16–20 • Nv 13–17 • Escalando la Frontera Helada',
      pt: 'Batalhas 16–20 • Nv 13–17 • Escalando a Fronteira Congelada',
    },
  },
  5: {
    roman: { es: 'Acto V', pt: 'Ato V' },
    title: { es: 'La Ciudadela de Obsidiana', pt: 'A Cidadela de Obsidiana' },
    subtitle: {
      es: 'Batallas 21–25 • Nv 17–22 • Asalto Final al Alto Regente Malakor',
      pt: 'Batalhas 21–25 • Nv 17–22 • Assalto Final ao Alto Regente Malakor',
    },
  },
  6: {
    roman: { es: 'Acto VI', pt: 'Ato VI' },
    title: { es: 'El Mar Quebrado', pt: 'O Mar Partido' },
    subtitle: { es: 'Batallas 26–30 • Nv 22–25 • Mareas Negras y Almirante Vespera', pt: 'Batalhas 26–30 • Nv 22–25 • Marés Negras e Almirante Vespera' },
  },
  7: {
    roman: { es: 'Acto VII', pt: 'Ato VII' },
    title: { es: 'El Dosel Esmeralda', pt: 'A Copa Esmeralda' },
    subtitle: { es: 'Batallas 31–35 • Nv 26–29 • Ruinas de la Selva y Capitán Corvus', pt: 'Batalhas 31–35 • Nv 26–29 • Ruínas da Selva e Capitão Corvus' },
  },
  8: {
    roman: { es: 'Acto VIII', pt: 'Ato VIII' },
    title: { es: 'La Ciudadela de Coral', pt: 'A Cidadela de Coral' },
    subtitle: { es: 'Batallas 36–40 • Nv 30–32 • Ascensión Nv 30 y Hermana Naya', pt: 'Batalhas 36–40 • Nv 30–32 • Ascensão Nv 30 e Irmã Naya' },
  },
  9: {
    roman: { es: 'Acto IX', pt: 'Ato IX' },
    title: { es: 'El Imperio Sumergido', pt: 'O Império Submerso' },
    subtitle: { es: 'Batallas 41–45 • Nv 33–35 • Asaltando la Capital Hundida', pt: 'Batalhas 41–45 • Nv 33–35 • Invadindo a Capital Submersa' },
  },
  10: {
    roman: { es: 'Acto X', pt: 'Ato X' },
    title: { es: 'La Corona Abisal', pt: 'A Coroa Abissal' },
    subtitle: { es: 'Batallas 46–50 • Nv 36–38 • Enfrentando al Soberano Thalassor', pt: 'Batalhas 46–50 • Nv 36–38 • Confrontando o Soberano Thalassor' },
  },
  11: {
    roman: { es: 'Acto XI', pt: 'Ato XI' },
    title: { es: 'El Santuario Dragón', pt: 'O Santuário Dragão' },
    subtitle: { es: 'Batallas 51–55 • Nv 38–41 • Despertando a Sir Drakon', pt: 'Batalhas 51–55 • Nv 38–41 • Despertando Sir Drakon' },
  },
  12: {
    roman: { es: 'Acto XII', pt: 'Ato XII' },
    title: { es: 'Santuario del Oráculo', pt: 'Santuário do Oráculo' },
    subtitle: { es: 'Batallas 56–60 • Nv 42–45 • Despertando al Oráculo Aurelia', pt: 'Batalhas 56–60 • Nv 42–45 • Despertando o Oráculo Aurelia' },
  },
  13: {
    roman: { es: 'Acto XIII', pt: 'Ato XIII' },
    title: { es: 'Bastión de la Forja Solar', pt: 'Bastião da Forja Solar' },
    subtitle: { es: 'Batallas 61–65 • Nv 46–48 • Paragón Nv 46 y Bastión Valen', pt: 'Batalhas 61–65 • Nv 46–48 • Paragão Nv 46 e Bastião Valen' },
  },
  14: {
    roman: { es: 'Acto XIV', pt: 'Ato XIV' },
    title: { es: 'Los Yermos Astrales', pt: 'Os Ermos Astrais' },
    subtitle: { es: 'Batallas 66–70 • Nv 49–52 • Brecha en la Ciudadela Eclipse', pt: 'Batalhas 66–70 • Nv 49–52 • Brecha na Cidadela Eclipse' },
  },
  15: {
    roman: { es: 'Acto XV', pt: 'Ato XV' },
    title: { es: 'El Sagrario del Eclipse', pt: 'O Sagrário do Eclipse' },
    subtitle: { es: 'Batallas 71–75 • Nv 53–55 • Gran Final contra Thalassor Ascendido', pt: 'Batalhas 71–75 • Nv 53–55 • Grande Final contra Thalassor Ascendido' },
  },
};

const TERRAIN_LOCALE: Record<ChroniclesTerrain, { name: LocPair; description: LocPair }> = {
  plains: {
    name: { es: 'Llanura', pt: 'Planície' },
    description: { es: 'Terreno abierto. +10% DEF de terreno.', pt: 'Campo aberto. +10% DEF de terreno.' },
  },
  road: {
    name: { es: 'Camino', pt: 'Estrada' },
    description: { es: 'Calzada rápida. Sin bono de defensa.', pt: 'Estrada rápida. Sem bônus de defesa.' },
  },
  bridge: {
    name: { es: 'Puente', pt: 'Ponte' },
    description: { es: 'Cruce sobre agua. Sin bono de defensa.', pt: 'Travessia sobre água. Sem bônus de defesa.' },
  },
  woods: {
    name: { es: 'Bosque', pt: 'Floresta' },
    description: { es: 'Cobertura densa. +25% DEF de terreno.', pt: 'Cobertura densa. +25% DEF de terreno.' },
  },
  hill: {
    name: { es: 'Colina', pt: 'Colina' },
    description: { es: 'Terreno elevado. +30% DEF de terreno.', pt: 'Terreno elevado. +30% DEF de terreno.' },
  },
  ruins: {
    name: { es: 'Ruinas', pt: 'Ruínas' },
    description: { es: 'Pilares antiguos. +30% DEF de terreno.', pt: 'Pilares antigos. +30% DEF de terreno.' },
  },
  shrine: {
    name: { es: 'Santuario Solar', pt: 'Santuário Solar' },
    description: {
      es: 'Santuario curativo (+20% DEF). Esperar aquí restaura +40% PV y +4 PM.',
      pt: 'Santuário curativo (+20% DEF). Aguardar aqui restaura +40% PV e +4 PM.',
    },
  },
  water: {
    name: { es: 'Agua', pt: 'Água' },
    description: { es: 'Solo cruzable por unidades voladoras.', pt: 'Apenas unidades voadoras atravessam.' },
  },
  wall: {
    name: { es: 'Muro', pt: 'Muralha' },
    description: { es: 'Muro de piedra infranqueable.', pt: 'Muralha de pedra intransponível.' },
  },
};

const HERO_LOCALE: Record<
  ChroniclesHeroId,
  { baseClass: LocPair; promotedClass: LocPair; roleSummary: LocPair }
> = {
  kaelen: {
    baseClass: { es: 'Escudero del Alba', pt: 'Escudeiro da Aurora' },
    promotedClass: { es: 'Héroe del Alba', pt: 'Herói da Aurora' },
    roleSummary: {
      es: 'Líder equilibrado con Espada Solar y Éxodo.',
      pt: 'Líder equilibrado com Lâmina Solar e Êxodo.',
    },
  },
  wren: {
    baseClass: { es: 'Paladina Solar', pt: 'Paladina Solar' },
    promotedClass: { es: 'Gran Paladina', pt: 'Grã-Paladina' },
    roleSummary: {
      es: 'Vanguardia blindada con Escudo y Grito de Valor.',
      pt: 'Vanguarda blindada com Escudo e Grito de Valor.',
    },
  },
  tilly: {
    baseClass: { es: 'Lancera del Trueno', pt: 'Lanceira do Trovão' },
    promotedClass: { es: 'Paladina de Caballería', pt: 'Paladina Montada' },
    roleSummary: {
      es: 'Caballería veloz con alcance de lanza 1–2.',
      pt: 'Cavalaria veloz com alcance de lança 1–2.',
    },
  },
  mona: {
    baseClass: { es: 'Maga Solar', pt: 'Maga Solar' },
    promotedClass: { es: 'Archimaga', pt: 'Arquimaga' },
    roleSummary: {
      es: 'Hechicera elemental con Llamarada y Hielo en área.',
      pt: 'Feiticeira elemental com Chama e Gelo em área.',
    },
  },
  percy: {
    baseClass: { es: 'Jinete Celeste', pt: 'Cavaleira Celeste' },
    promotedClass: { es: 'Señora de los Cielos', pt: 'Senhora dos Céus' },
    roleSummary: {
      es: 'Flanqueadora aérea con la mayor AGI del equipo.',
      pt: 'Flanqueadora aérea com a maior AGI do esquadrão.',
    },
  },
  sera: {
    baseClass: { es: 'Clériga Solar', pt: 'Clériga Solar' },
    promotedClass: { es: 'Vicaria Radiante', pt: 'Vigária Radiante' },
    roleSummary: {
      es: 'Sanadora principal con Curación, Aura en área y Lentitud.',
      pt: 'Curandeira principal com Cura, Aura em área e Lentidão.',
    },
  },
  rowan: {
    baseClass: { es: 'Explorador Fronterizo', pt: 'Patrulheiro da Fronteira' },
    promotedClass: { es: 'Maestro Arquero', pt: 'Mestre Arqueiro' },
    roleSummary: {
      es: 'Arquero de largo alcance letal contra voladores.',
      pt: 'Arqueiro de longo alcance letal contra voadores.',
    },
  },
  bram: {
    baseClass: { es: 'Centinela de Hierro', pt: 'Sentinela de Ferro' },
    promotedClass: { es: 'Señor del Hacha', pt: 'Senhor do Machado' },
    roleSummary: {
      es: 'Guerrero de hacha pesada que rompe defensas.',
      pt: 'Guerreiro de machado pesado que quebra defesas.',
    },
  },
  aldric: {
    baseClass: { es: 'Alto Sabio', pt: 'Alto Sábio' },
    promotedClass: { es: 'Archisabio', pt: 'Arquisábio' },
    roleSummary: {
      es: 'Sabio táctico con Impulso grupal y Rayos en área.',
      pt: 'Sábio tático com Impulso em grupo e Raios em área.',
    },
  },
  lyra: {
    baseClass: { es: 'Danzarina Glacial', pt: 'Dançarina Glacial' },
    promotedClass: { es: 'Hoja de Escarcha', pt: 'Lâmina Glacial' },
    roleSummary: {
      es: 'Duelista veloz con estoque y magia de hielo.',
      pt: 'Duelista veloz com florete e magia de gelo.',
    },
  },
  garrick: {
    baseClass: { es: 'Guardián de Hierro', pt: 'Guardião de Ferro' },
    promotedClass: { es: 'Gran Baluarte', pt: 'Grande Baluarte' },
    roleSummary: {
      es: 'Tanque veterano con Bastión de Hierro y martillo.',
      pt: 'Tanque veterano com Bastião de Ferro e martelo.',
    },
  },
  vespera: {
    baseClass: { es: 'Archimaga de Tormenta', pt: 'Arquimaga da Tempestade' },
    promotedClass: { es: 'Almirante Tempestad', pt: 'Almirante Tempestade' },
    roleSummary: {
      es: 'Libro II • Archimaga redimida de Rayo y Hielo.',
      pt: 'Livro II • Arquimaga redimida de Raio e Gelo.',
    },
  },
  corvus: {
    baseClass: { es: 'Corsario Duelista', pt: 'Corsário Duelista' },
    promotedClass: { es: 'Saqueador Marino', pt: 'Saqueador Marinho' },
    roleSummary: {
      es: 'Libro II • Corsario anfibio veloz con alto crítico.',
      pt: 'Livro II • Corsário anfíbio veloz com alto crítico.',
    },
  },
  naya: {
    baseClass: { es: 'Monje de Marea', pt: 'Monge da Maré' },
    promotedClass: { es: 'Discípula de Perla', pt: 'Discípula da Pérola' },
    roleSummary: {
      es: 'Libro II • Luchadora marcial ágil y sanadora.',
      pt: 'Livro II • Lutadora marcial ágil e curandeira.',
    },
  },
  drakon: {
    baseClass: { es: 'Jinete Dragón', pt: 'Cavaleiro Dragão' },
    promotedClass: { es: 'Dragón Celestial', pt: 'Dragão Celestial' },
    roleSummary: {
      es: 'Libro III • Aliado Antiguo volador con lanza solar.',
      pt: 'Livro III • Aliado Antigo voador com lança solar.',
    },
  },
  solaris: {
    baseClass: { es: 'Oráculo Solar', pt: 'Oráculo Solar' },
    promotedClass: { es: 'Vidente Astral', pt: 'Vidente Astral' },
    roleSummary: {
      es: 'Libro III • Suprema maga radiante y sanadora.',
      pt: 'Livro III • Suprema maga radiante e curandeira.',
    },
  },
  valen: {
    baseClass: { es: 'Gólem Solar', pt: 'Golem Solar' },
    promotedClass: { es: 'Centinela Solar', pt: 'Sentinela Solar' },
    roleSummary: {
      es: 'Libro III • Gólem paladín forjado en el sol.',
      pt: 'Livro III • Golem paladino forjado no sol.',
    },
  },
};

const SKILL_LOCALE: Record<string, { name: LocPair; description: LocPair }> = {
  sun_slash: {
    name: { es: 'Tajo Solar', pt: 'Corte Solar' },
    description: { es: 'Golpe de espada radiante (1.45× daño físico).', pt: 'Golpe de espada radiante (1.45× dano físico).' },
  },
  egress: {
    name: { es: 'Éxodo', pt: 'Êxodo' },
    description: {
      es: 'Retirada táctica al Campamento conservando toda la EXP y niveles.',
      pt: 'Retirada tática ao Acampamento mantendo toda a XP e níveis.',
    },
  },
  inspire: {
    name: { es: 'Inspirar', pt: 'Inspirar' },
    description: { es: '+20% ATQ a aliados en cruz (+) por 2 rondas.', pt: '+20% ATQ para aliados em cruz (+) por 2 rodadas.' },
  },
  dawnbreaker: {
    name: { es: 'Alborada', pt: 'Alvorada' },
    description: { es: 'Hoja solar definitiva en área cruzada (+).', pt: 'Lâmina solar suprema em área cruzada (+).' },
  },
  shield_bash: {
    name: { es: 'Golpe de Escudo', pt: 'Golpe de Escudo' },
    description: { es: 'Impacto pesado que reduce la AGI enemiga.', pt: 'Impacto pesado que reduz a AGI inimiga.' },
  },
  rally_cry: {
    name: { es: 'Grito de Valor', pt: 'Grito de Valor' },
    description: { es: '+20% DEF a aliados en cruz (+) por 2 rondas.', pt: '+20% DEF para aliados em cruz (+) por 2 rodadas.' },
  },
  aegis_guard: {
    name: { es: 'Égida Solar', pt: 'Égide Solar' },
    description: { es: 'Restaura PV y otorga +30% DEF a aliados cercanos.', pt: 'Restaura PV e concede +30% DEF a aliados próximos.' },
  },
  shield_crash: {
    name: { es: 'Choque de Escudo', pt: 'Impacto de Escudo' },
    description: { es: 'Onda radiante en línea recta de 3 casillas (ignora DEF y −15% DEF).', pt: 'Onda radiante em linha reta de 3 blocos (ignora DEF e −15% DEF).' },
  },
  whirlwind_axe: {
    name: { es: 'Hacha Torbellino', pt: 'Machado Furacão' },
    description: { es: 'Giro de 360° que golpea las 8 casillas alrededor (incluyendo diagonales, 1.25× daño).', pt: 'Giro de 360° que atinge os 8 blocos ao redor (incluindo diagonais, 1.25× dano).' },
  },
  gallop_strike: {
    name: { es: 'Carga de Lanza', pt: 'Investida de Lança' },
    description: { es: 'Estocada veloz de caballería (alcance 1–2).', pt: 'Estocada veloz de cavalaria (alcance 1–2).' },
  },
  thunder_lance: {
    name: { es: 'Lanza del Trueno', pt: 'Lança do Trovão' },
    description: { es: 'Golpe de lanza electrificada de alto impacto.', pt: 'Golpe de lança eletrificada de alto impacto.' },
  },
  blaze_1: {
    name: { es: 'Llamarada 1', pt: 'Chama 1' },
    description: { es: 'Fuego mágico que ignora la defensa física.', pt: 'Fogo mágico que ignora a defesa física.' },
  },
  blaze_2: {
    name: { es: 'Llamarada 2', pt: 'Chama 2' },
    description: { es: 'Fuego en cruz (+) que ignora defensa física.', pt: 'Fogo em cruz (+) que ignora defesa física.' },
  },
  blaze_3: {
    name: { es: 'Llamarada 3', pt: 'Chama 3' },
    description: { es: 'Llamarada suprema en amplio diamante (◇).', pt: 'Chama suprema em amplo diamante (◇).' },
  },
  freeze_1: {
    name: { es: 'Hielo 1', pt: 'Gelo 1' },
    description: { es: 'Cristal helado que ignora defensa y frena AGI.', pt: 'Cristal gelado que ignora defesa e reduz AGI.' },
  },
  freeze_2: {
    name: { es: 'Hielo 2', pt: 'Gelo 2' },
    description: { es: 'Tormenta de hielo en cruz (+) que ignora defensa.', pt: 'Tempestade de gelo em cruz (+) que ignora defesa.' },
  },
  gale_swoop: {
    name: { es: 'Picado del Vendaval', pt: 'Mergulho do Vendaval' },
    description: { es: 'Ataque aéreo rápido (1.35× daño físico).', pt: 'Ataque aéreo rápido (1.35× dano físico).' },
  },
  tailwind: {
    name: { es: 'Viento Favorable', pt: 'Vento Favorável' },
    description: { es: '+15% ATQ a aliados en cruz (+) por 2 rondas.', pt: '+15% ATQ para aliados em cruz (+) por 2 rodadas.' },
  },
  heal_1: {
    name: { es: 'Curar 1', pt: 'Curar 1' },
    description: { es: 'Restaura 15 PV a un aliado cercano.', pt: 'Restaura 15 PV de um aliado próximo.' },
  },
  heal_2: {
    name: { es: 'Curar 2', pt: 'Curar 2' },
    description: { es: 'Restaura 28 PV a un aliado cercano.', pt: 'Restaura 28 PV de um aliado próximo.' },
  },
  slow: {
    name: { es: 'Lentitud', pt: 'Lentidão' },
    description: { es: 'Reduce la AGI enemiga (−4) por 2 rondas.', pt: 'Reduz a AGI inimiga (−4) por 2 rodadas.' },
  },
  aura_1: {
    name: { es: 'Aura 1', pt: 'Aura 1' },
    description: { es: 'Curación grupal (+16 PV) en área cruzada (+).', pt: 'Cura em grupo (+16 PV) em área cruzada (+).' },
  },
  aura_2: {
    name: { es: 'Aura 2', pt: 'Aura 2' },
    description: { es: 'Gran curación grupal (+26 PV) en diamante (◇).', pt: 'Grande cura em grupo (+26 PV) em diamante (◇).' },
  },
  sky_piercer: {
    name: { es: 'Perforacielos', pt: 'Perfura-Céus' },
    description: { es: 'Disparo preciso con daño extra contra voladores.', pt: 'Disparo preciso com dano extra contra voadores.' },
  },
  pinning_shot: {
    name: { es: 'Tiro Inmovilizador', pt: 'Tiro Imobilizador' },
    description: { es: 'Flecha certera que reduce el movimiento enemigo.', pt: 'Flecha certeira que reduz o movimento inimigo.' },
  },
  piercing_arrow: {
    name: { es: 'Flecha Perforante', pt: 'Flecha Perfurante' },
    description: { es: 'Flecha (1.3× daño) que reduce −25% DEF por 2 rondas.', pt: 'Flecha (1.3× dano) que reduz −25% DEF por 2 rodadas.' },
  },
  rain_of_arrows: {
    name: { es: 'Lluvia de Flechas', pt: 'Chuva de Flechas' },
    description: { es: 'Descarga en cruz (+) a distancia 2–3, letal contra voladores.', pt: 'Saraivada em cruz (+) a alcance 2–3, letal contra voadores.' },
  },
  heavy_cleave: {
    name: { es: 'Hachazo Pesado', pt: 'Corte Pesado' },
    description: { es: 'Golpe demoledor de hacha (1.5× daño físico).', pt: 'Golpe demolidor de machado (1.5× dano físico).' },
  },
  second_wind: {
    name: { es: 'Segundo Aliento', pt: 'Segundo Fôlego' },
    description: { es: 'Recupera 45% de los PV propios al instante.', pt: 'Recupera 45% dos próprios PV na hora.' },
  },
  armor_crush: {
    name: { es: 'Rompearmaduras', pt: 'Quebra-Armadura' },
    description: { es: 'Aplasta la armadura enemiga (−30% DEF).', pt: 'Esmaga a armadura inimiga (−30% DEF).' },
  },
  boost_1: {
    name: { es: 'Impulso', pt: 'Impulso' },
    description: { es: '+20% ATQ y +20% DEF en cruz (+) por 2 rondas.', pt: '+20% ATQ e +20% DEF em cruz (+) por 2 rodadas.' },
  },
  bolt_1: {
    name: { es: 'Rayo 1', pt: 'Raio 1' },
    description: { es: 'Descarga eléctrica que ignora defensa física.', pt: 'Descarga elétrica que ignora defesa física.' },
  },
  bolt_2: {
    name: { es: 'Rayo 2', pt: 'Raio 2' },
    description: { es: 'Tormenta de rayos en cruz (+).', pt: 'Tempestade de raios em cruz (+).' },
  },
  bolt_3: {
    name: { es: 'Rayo 3', pt: 'Raio 3' },
    description: { es: 'Relámpago arcano supremo en diamante (◇).', pt: 'Relâmpago arcano supremo em diamante (◇).' },
  },
  frost_waltz: {
    name: { es: 'Vals Glacial', pt: 'Valsa Glacial' },
    description: { es: 'Estocada helada veloz que frena al objetivo.', pt: 'Estocada gelada veloz que reduz a velocidade do alvo.' },
  },
  iron_bastion: {
    name: { es: 'Bastión de Hierro', pt: 'Bastião de Ferro' },
    description: { es: '+30% DEF en cruz (+) y recuperación propia.', pt: '+30% DEF em cruz (+) e recuperação própria.' },
  },
  gale_slash: {
    name: { es: 'Tajo Vendaval', pt: 'Corte Vendaval' },
    description: { es: 'Corte veloz corsario (1.45× daño físico).', pt: 'Corte veloz corsário (1.45× dano físico).' },
  },
  tidal_palm: {
    name: { es: 'Palma de Marea', pt: 'Palma da Maré' },
    description: { es: 'Golpe marcial (1.35× daño y −3 AGI).', pt: 'Golpe marcial (1.35× dano e −3 AGI).' },
  },
  eclipse_cleave: {
    name: { es: 'Hendidura Eclipse', pt: 'Corte Eclipse' },
    description: { es: 'Arte ascendida: 1.65× daño y −20% DEF.', pt: 'Arte ascendida: 1.65× dano e −20% DEF.' },
  },
  aegis_bastion: {
    name: { es: 'Bastión Égida', pt: 'Bastião Égide' },
    description: { es: 'Restaura 30% PV y +30% DEF en cruz (+).', pt: 'Restaura 30% PV e +30% DEF em cruz (+).' },
  },
  blaze_4: {
    name: { es: 'Llamarada 4', pt: 'Chama 4' },
    description: { es: 'Supernova solar en diamante (◇) (42 daño).', pt: 'Supernova solar em diamante (◇) (42 dano).' },
  },
  freeze_3: {
    name: { es: 'Hielo 3', pt: 'Gelo 3' },
    description: { es: 'Tempestad glacial en diamante (◇) (38 daño y −20% DEF).', pt: 'Tempestade glacial em diamante (◇) (38 dano e −20% DEF).' },
  },
  aura_3: {
    name: { es: 'Aura 3', pt: 'Aura 3' },
    description: { es: 'Restaura 42 PV y +15% DEF en diamante (◇).', pt: 'Restaura 42 PV e +15% DEF em diamante (◇).' },
  },
  dragon_dive: {
    name: { es: 'Picado Dragón', pt: 'Mergulho Dragão' },
    description: { es: 'Embiste aéreo ígneo (1.5× daño) en cruz (+).', pt: 'Investida aérea ígnea (1.5× dano) em cruz (+).' },
  },
  starfall: {
    name: { es: 'Lluvia Estelar', pt: 'Chuva Estelar' },
    description: { es: 'Tormenta astral suprema en diamante (◇) (44 daño).', pt: 'Tempestade astral suprema em diamante (◇) (44 dano).' },
  },
  solar_judgment: {
    name: { es: 'Juicio Solar', pt: 'Julgamento Solar' },
    description: { es: 'Onda radiante Paragón en cruz (+) (36 daño).', pt: 'Onda radiante Paragão em cruz (+) (36 dano).' },
  },
};

const BATTLE_LOCALE: Record<
  string,
  {
    title: LocPair;
    subtitle: LocPair;
    intro: Array<LocPair>;
    victory: Array<LocPair>;
  }
> = {
  chronicles_b1_dawnbridge: {
    title: { es: 'Batalla 1: Emboscada en Puente del Alba', pt: 'Batalha 1: Emboscada na Ponte da Aurora' },
    subtitle: {
      es: 'Kaelen y las Cuatro Hermanas repelen el primer ataque',
      pt: 'Kaelen e as Quatro Irmãs repelem o primeiro ataque',
    },
    intro: [
      {
        es: '¡Incursores de Ironhold tomaron Puente del Alba! ¡Mantengan la línea — no cederemos ni un paso de Solaria!',
        pt: 'Invasores de Ironhold tomaram a Ponte da Aurora! Mantenham a linha — não cederemos um palmo de Solaria!',
      },
      {
        es: 'Que se escondan tras hierro pesado — ¡mis llamas atravesarán sus escudos sin problema!',
        pt: 'Deixem que se escondam atrás de ferro pesado — minhas chamas atravessarão seus escudos!',
      },
      {
        es: 'Y el antiguo Santuario Solar aún brilla al otro lado del río. ¡Si alguien recibe un golpe duro, busque su luz!',
        pt: 'E o antigo Santuário Solar ainda brilha do outro lado do rio. Se alguém levar um golpe duro, busque sua luz!',
      },
      {
        es: 'Si este puente sigue en manos de Ironhold, la incursión llega al molino al anochecer.',
        pt: 'Se esta ponte continuar nas mãos de Ironhold, o ataque chega ao moinho ao anoitecer.',
      },
    ],
    victory: [
      {
        es: 'La balista es escombros. Sostuvieron el puente.',
        pt: 'A balista virou destroços. Vocês seguraram a ponte.',
      },
      {
        es: 'Timbermill es lo siguiente. Si no llegamos antes de que oscurezca, la incursión alcanza el molino.',
        pt: 'Timbermill é o próximo. Se não chegarmos antes de escurecer, o ataque alcança o moinho.',
      },
    ],
  },
  chronicles_b2_timbermill: {
    title: { es: 'Batalla 2: Calles de Timbermill', pt: 'Batalha 2: Ruas de Timbermill' },
    subtitle: { es: 'Despejando saqueadores de la aldea fronteriza', pt: 'Expulsando invasores da vila fronteiriça' },
    intro: [
      {
        es: '¡Están bloqueando la plaza entre las casas de piedra! ¡Puedo volar directo sobre los muros!',
        pt: 'Eles estão bloqueando a praça entre as casas de pedra! Posso voar direto sobre os muros!',
      },
      {
        es: 'Usen los callejones para flanquear a sus arqueros. ¡Echemos a cada saqueador de Timbermill!',
        pt: 'Usem os becos para flanquear os arqueiros. Vamos expulsar cada invasor de Timbermill!',
      },
      {
        es: 'Estas calles son el hogar de la compañía. Un saqueador en la plaza significa las familias detrás de la capilla.',
        pt: 'Estas ruas são o lar da companhia. Um invasor na praça significa as famílias atrás da capela.',
      },
    ],
    victory: [
      {
        es: '¡Los aldeanos están a salvo! Dicen que una clériga solar llamada Sera fue al Bosque Susurrante a ayudar a los heridos.',
        pt: 'Os moradores estão salvos! Dizem que uma clériga solar chamada Sera foi à Floresta Sussurrante ajudar os feridos.',
      },
    ],
  },
  chronicles_b3_whispering_woods: {
    title: { es: 'Batalla 3: Bosque Susurrante', pt: 'Batalha 3: Floresta Sussurrante' },
    subtitle: { es: '¡La Clériga Solar Sera se une a la Compañía!', pt: 'A Clériga Solar Sera entra na Companhia!' },
    intro: [
      {
        es: '¡Gracias al sol que llegaron! Los exploradores me acorralaron junto al santuario. ¡Mis curaciones los mantendrán en pie!',
        pt: 'Graças ao sol vocês chegaram! Os batedores me cercaram junto ao santuário. Minhas curas manterão todos de pé!',
      },
      {
        es: 'Los heridos entre estos árboles no llegarán al Fuerte Fronterizo sin un sanador en el camino.',
        pt: 'Os feridos nestas árvores não aguentam até o Forte da Fronteira sem um curandeiro na estrada.',
      },
      {
        es: '¡Bienvenida, Sera! ¡Usen la espesura del bosque como cobertura y hagan retroceder a estos exploradores!',
        pt: 'Bem-vinda, Sera! Usem as árvores como cobertura e façam esses batedores recuarem!',
      },
    ],
    victory: [
      {
        es: 'Escuché a su comandante: ¡marchan sobre el Fuerte Fronterizo para robar un mapa del Sello Hundido!',
        pt: 'Ouvi o comandante deles: estão marchando para o Forte da Fronteira atrás de um mapa do Selo Submerso!',
      },
    ],
  },
  chronicles_b4_suncrest_ford: {
    title: { es: 'Batalla 4: Vado de Cresta Solar', pt: 'Batalha 4: Vau da Crista Solar' },
    subtitle: { es: 'Puentes gemelos camino al Fuerte Fronterizo', pt: 'Pontes gêmeas rumo ao Forte da Fronteira' },
    intro: [
      {
        es: 'Dos puentes sobre el río — ¡si dividimos el ataque, sus caballeros pesados no podrán bloquear ambos!',
        pt: 'Duas pontes sobre o rio — se dividirmos o ataque, os cavaleiros pesados não conseguirão bloquear as duas!',
      },
      {
        es: 'Los exploradores de Varek sostienen este vado para ganar otro día al fuerte.',
        pt: 'Os batedores de Varek seguram este vau para ganhar mais um dia para o forte.',
      },
      {
        es: '¡Agrúpenlos en la entrada del puente y mi Llamarada 2 arrasará a todos a la vez!',
        pt: 'Junte-os na entrada da ponte e minha Chama 2 atingirá todos de uma vez!',
      },
    ],
    victory: [
      {
        es: '¡El Fuerte Fronterizo está adelante! Y miren: ¡un explorador de capa verde nos hace señas desde la colina!',
        pt: 'O Forte da Fronteira está logo à frente! E vejam: um patrulheiro de capa verde está nos chamando da colina!',
      },
    ],
  },
  chronicles_b5_border_keep: {
    title: { es: 'Batalla 5: Asedio al Fuerte Fronterizo', pt: 'Batalha 5: Cerco ao Forte da Fronteira' },
    subtitle: { es: 'Final Acto I • ¡Rowan se une contra el Capitán Varek!', pt: 'Final Ato I • Rowan entra contra o Capitão Varek!' },
    intro: [
      {
        es: 'Soy Rowan. Los guivernos del Capitán Varek vigilan las almenas — ¡déjenme los voladores a mis flechas!',
        pt: 'Sou Rowan. Os wyverns do Capitão Varek rondam as muralhas — deixem os voadores para minhas flechas!',
      },
      {
        es: '¡Derroten al Capitán Varek en la puerta y la guarnición caerá! ¡Compañía del Alba, adelante!',
        pt: 'Derrotem o Capitão Varek no portão e a guarnição cairá! Companhia da Aurora, avançar!',
      },
    ],
    victory: [
      {
        es: '¡Recuperamos el Fuerte! Según las órdenes de Varek, la flota de Ironhold ya zarpó hacia Puerto Tormenta.',
        pt: 'Retomamos o Forte! Pelas ordens de Varek, a frota de Ironhold já partiu para Porto Tempestade!',
      },
      {
        es: 'Entonces marchamos a la Costa Hundida al amanecer. ¡Cuenten con mi arco toda la campaña!',
        pt: 'Então marchamos para a Costa Submersa ao amanhecer. Contem com meu arco na campanha inteira!',
      },
    ],
  },
  chronicles_b6_stormport: {
    title: { es: 'Batalla 6: Puerto Tormenta', pt: 'Batalha 6: Porto Tempestade' },
    subtitle: { es: 'La flota de Ironhold desembarca en la costa', pt: 'A frota de Ironhold desembarca na costa' },
    intro: [
      {
        es: '¡Los marinos de Ironhold invaden los muelles! ¡Aseguremos el puerto antes de que bajen máquinas de asedio!',
        pt: 'Os fuzileiros de Ironhold invadem as docas! Vamos proteger o porto antes que descarreguem armas de cerco!',
      },
      {
        es: 'Si la flota se atrinchera en estos muelles, el camino al templo se pierde.',
        pt: 'Se a frota se entrincheirar nestas docas, a estrada até o templo se perde.',
      },
    ],
    victory: [
      {
        es: '¡El puerto resiste! Miren el muelle principal: ¡un centinela con hacha gigante detiene a todo un pelotón solo!',
        pt: 'As docas resistem! Olhem o píer principal: um sentinela de machado gigante segura um pelotão inteiro sozinho!',
      },
    ],
  },
  chronicles_b7_pier_of_iron: {
    title: { es: 'Batalla 7: El Muelle de Hierro', pt: 'Batalha 7: O Píer de Ferro' },
    subtitle: { es: '¡El Centinela Bram se une a la Compañía!', pt: 'O Sentinela Bram entra na Companhia!' },
    intro: [
      {
        es: '¡Jaja! ¡Ya era hora de que llegaran refuerzos! ¡Apunten mi hacha a sus caballeros y vean crujir su armadura!',
        pt: 'Haha! Já estava na hora de chegarem reforços! Apontem meu machado para os cavaleiros e vejam a armadura rachar!',
      },
      {
        es: 'No puedo sostener este muelle otra marea. Quédense conmigo, o el desembarco es de ellos.',
        pt: 'Não consigo segurar este píer por mais uma maré. Fiquem comigo, ou o desembarque é deles.',
      },
      {
        es: '¡Bienvenido a la vanguardia, Bram! ¡Despejemos el muelle y cortemos el desembarco de Vespera!',
        pt: 'Bem-vindo à vanguarda, Bram! Vamos limpar o píer e barrar o desembarque de Vespera!',
      },
    ],
    victory: [
      {
        es: 'El muelle es nuestro, y también mi hacha. Tomo el estandarte de la Compañía del Alba.',
        pt: 'O píer é nosso, e meu machado também. Eu tomo o estandarte da Companhia da Aurora.',
      },
      {
        es: '¡Gran pelea! El buque de Vespera se retiró al Pantano Salado — ¡va directo al Templo Hundido!',
        pt: 'Bela luta! O navio de Vespera recuou para o Pântano Salgado — ela vai direto ao Templo Submerso!',
      },
    ],
  },
  chronicles_b8_saltmarsh: {
    title: { es: 'Batalla 8: Cruce del Pantano Salado', pt: 'Batalha 8: Travessia do Pântano Salgado' },
    subtitle: { es: 'Avanzando por las calzadas inundadas', pt: 'Avançando pelas estradas alagadas' },
    intro: [
      {
        es: 'Cuidado al pisar: canales profundos dividen el pantano. ¡Percy y mis flechas cubrirán los flancos!',
        pt: 'Cuidado onde pisam: canais fundos dividem o pântano. Percy e minhas flechas cobrirão os flancos!',
      },
      {
        es: 'Esta calzada es el último camino seco. Más allá, Vespera ya está en el salón.',
        pt: 'Esta calçada é o último caminho seco. Além dela, Vespera já está no salão.',
      },
    ],
    victory: [
      {
        es: '¡Entre la niebla se ven los pilares del Templo Hundido! ¡Apresurémonos antes de que Vespera rompa el sello!',
        pt: 'Entre a névoa aparecem os pilares do Templo Submerso! Depressa, antes que Vespera quebre o selo!',
      },
    ],
  },
  chronicles_b9_sunken_courtyard: {
    title: { es: 'Batalla 9: Patio del Templo Hundido', pt: 'Batalha 9: Pátio do Templo Submerso' },
    subtitle: { es: 'Rompiendo la guardia exterior del santuario', pt: 'Rompendo a guarda externa do santuário' },
    intro: [
      {
        es: '¡Columnas antiguas por todas partes! Usen la piedra como cobertura mientras avanzamos sobre los magos de Vespera.',
        pt: 'Colunas antigas por toda parte! Usem a pedra como cobertura enquanto avançamos sobre os magos de Vespera.',
      },
      {
        es: 'Este patio es la cerradura del salón del Sello. Ella está al otro lado.',
        pt: 'Este pátio é a fechadura do salão do Selo. Ela está do outro lado.',
      },
    ],
    victory: [
      {
        es: '¡Las puertas de bronce están abiertas! Adentro aguarda el Salón del Sello — ¡y el Anciano Aldric defiende el altar!',
        pt: 'Os portões de bronze se abriram! Lá dentro está o Salão do Selo — e o Ancião Aldric segura o altar!',
      },
    ],
  },
  chronicles_b10_sunken_temple_hall: {
    title: { es: 'Batalla 10: Salón del Sello Hundido', pt: 'Batalha 10: Salão do Selo Submerso' },
    subtitle: { es: 'Final Acto II • ¡Aldric se une contra la Almirante Vespera!', pt: 'Final Ato II • Aldric entra contra a Almirante Vespera!' },
    intro: [
      {
        es: '¡Compañía del Alba! ¡Mi aura Impulso y mis Rayos destruirán la magia de tormenta de Vespera!',
        pt: 'Companhia da Aurora! Minha aura Impulso e meus Raios vão estilhaçar a magia de tempestade de Vespera!',
      },
      {
        es: '¡Demasiado tarde, viejo sabio! ¡La primera Piedra del Sello ya resuena con Ironhold!',
        pt: 'Tarde demais, velho sábio! A primeira Pedra do Selo já ressoa com Ironhold!',
      },
    ],
    victory: [
      {
        es: 'Vespera huyó, pero rompió el primer sello. Quedan dos: ¡uno tras los Cañones Rojos y otro en Cumbre Helada!',
        pt: 'Vespera fugiu, mas quebrou o primeiro selo. Restam dois: um nos Desfiladeiros Rubros e outro no Pico Gelado!',
      },
      {
        es: 'Nos volvemos más fuertes en cada combate — ¡pasen por el Santuario del campamento cuando estén listos para sus votos superiores!',
        pt: 'Ficamos mais fortes a cada luta — passem no Santuário do acampamento quando estiverem prontos para seus votos superiores!',
      },
    ],
  },
  chronicles_b11_sunscorched_mesa: {
    title: { es: 'Batalla 11: Meseta Abrasadora', pt: 'Batalha 11: Planalto Escaldante' },
    subtitle: { es: 'Entrando al corredor de suministros de los yermos', pt: 'Entrando no corredor de suprimentos dos ermos' },
    intro: [
      {
        es: '¡Amplias mesetas rojas — terreno perfecto para una carga de caballería! ¡Cuidado con los ballesteros en los riscos!',
        pt: 'Planaltos amplos — terreno perfeito para uma carga de cavalaria! Cuidado com os besteiros nos penhascos!',
      },
      {
        es: 'Este camino alimenta el ejército de Malakor. Cada carreta que nos pase llega al segundo Sello.',
        pt: 'Esta estrada alimenta o exército de Malakor. Cada carroça que passar por nós chega ao segundo Selo.',
      },
    ],
    victory: [
      {
        es: 'Sus exploradores se retiraron al estrecho cañón de adelante. ¡Mantengan la formación!',
        pt: 'Os batedores recuaram para o desfiladeiro estreito à frente. Mantenham a formação!',
      },
    ],
  },
  chronicles_b12_redrock_ambush: {
    title: { es: 'Batalla 12: Emboscada en Roca Roja', pt: 'Batalha 12: Emboscada nos Desfiladeiros' },
    subtitle: { es: 'Abriéndose paso por el desfiladeiro gemelo', pt: 'Abrindo caminho pela garganta gêmea' },
    intro: [
      {
        es: '¡Muros de roca a ambos lados! ¡Póngannos a Wren y a mí al frente mientras Mona lanza fuego por arriba!',
        pt: 'Paredões de rocha dos dois lados! Coloquem eu e Wren na frente enquanto Mona lança fogo por cima!',
      },
      {
        es: 'Este desfiladero es la emboscada que planearon. Abrir paso es la única forma de que el Sello no gane otra semana.',
        pt: 'Este desfiladeiro é a emboscada que eles planejaram. Romper é o único jeito de o Selo não ganhar mais uma semana.',
      },
    ],
    victory: [
      {
        es: '¡Cruzamos el cañón! La Aldea de Dustwater está tras la curva — ¡y los soldados de Ironhold la saquean!',
        pt: 'Atravessamos o desfiladeiro! A Vila de Dustwater fica logo adiante — e Ironhold está saqueando tudo!',
      },
    ],
  },
  chronicles_b13_dustwater_town: {
    title: { es: 'Batalla 13: Aldea Caravana de Dustwater', pt: 'Batalha 13: Vila Caravana de Dustwater' },
    subtitle: { es: 'Liberación calle por calle en el oasis', pt: 'Libertação rua por rua no oásis' },
    intro: [
      {
        es: '¡Sostengan la plaza del oasis! ¡Los habitantes abrieron los callejones laterales para flanquearlos!',
        pt: 'Segurem a praça do oásis! Os moradores abriram os becos laterais para flanquearmos a guarnição!',
      },
      {
        es: 'El oasis es la última agua antes de la fortaleza. Si perdemos la plaza, la marcha se detiene.',
        pt: 'O oásis é a última água antes da fortaleza. Se perdermos a praça, a marcha para.',
      },
    ],
    victory: [
      {
        es: 'Los mercaderes dicen que Ironhold saca mineral de obsidiana de la Mina Vetaferro para la forja de Kael.',
        pt: 'Os mercadores dizem que Ironhold extrai minério de obsidiana da Mina Veio-de-Ferro para a forja de Kael.',
      },
    ],
  },
  chronicles_b14_ironvein_mine: {
    title: { es: 'Batalla 14: La Mina Vetaferro', pt: 'Batalha 14: A Mina Veio-de-Ferro' },
    subtitle: { es: 'Incursión subterránea contra los suministros de mineral', pt: 'Incursão subterrânea contra os suprimentos de minério' },
    intro: [
      {
        es: '¡Túneles de piedra estrechos! ¡Protejan a Sera y a Aldric detrás de nuestra vanguardia!',
        pt: 'Túneis de pedra estreitos! Protejam Sera e Aldric atrás da nossa vanguarda!',
      },
      {
        es: 'El mineral de esta mina es la armadura de la puerta de Garrick.',
        pt: 'O minério desta mina é a armadura do portão de Garrick.',
      },
    ],
    victory: [
      {
        es: '¡Carros destruidos! Solo la Fortaleza del Cañón bloquea los Alpes — ¡y el Guardián Garrick la comanda!',
        pt: 'Vagões destruídos! Só a Fortaleza do Desfiladeiro bloqueia os Alpes — e o Guardião Garrick a comanda!',
      },
    ],
  },
  chronicles_b15_canyon_fortress: {
    title: { es: 'Batalla 15: Fortaleza Puerta del Cañón', pt: 'Batalha 15: Fortaleza Portão do Desfiladeiro' },
    subtitle: { es: 'Final Acto III • ¡Duelo honorable contra el Guardián Garrick!', pt: 'Final Ato III • Duelo honrado contra o Guardião Garrick!' },
    intro: [
      {
        es: 'Han marchado lejos, Compañía del Alba. Juré proteger esta puerta — ¡demuéstrenme si su causa merece el acero!',
        pt: 'Vocês marcharam longe, Companhia da Aurora. Jurei guardar este portão — provem se sua causa merece o aço!',
      },
      {
        es: 'Garrick lucha con honor, a diferencia de los hechiceros de Malakor. ¡Rompamos su línea hacia los Alpes!',
        pt: 'Garrick luta com honra, diferente dos feiticeiros de Malakor. Vamos romper sua linha rumo aos Alpes!',
      },
    ],
    victory: [
      {
        es: 'Bien luchado… Suban al Paso de Cumbre Helada. Si Malakor usa magia oscura contra inocentes, volveremos a hablar.',
        pt: 'Bem lutado… Subam ao Passo do Pico Gelado. Se Malakor usar magia sombria contra inocentes, voltaremos a conversar.',
      },
      {
        es: '¡Adelante hacia los Alpes de Cumbre Helada — veamos qué oculta Malakor entre la nieve!',
        pt: 'Avante para os Alpes do Pico Gelado — vamos ver o que Malakor esconde na neve!',
      },
    ],
  },
  chronicles_b16_frostpeak_pass: {
    title: { es: 'Batalla 16: Paso de Cumbre Helada', pt: 'Batalha 16: Passo do Pico Gelado' },
    subtitle: { es: '¡La Danzarina Glacial Lyra se une en la cresta!', pt: 'A Dançarina Glacial Lyra entra no esquadrão!' },
    intro: [
      {
        es: '¿La Compañía del Alba? ¡Justo a tiempo! Los saqueadores bloquean el paso. ¡Miren cómo los corta mi Vals Glacial!',
        pt: 'A Companhia da Aurora? Bem na hora! Invasores estão fechando o passo. Vejam minha Valsa Glacial abrir caminho!',
      },
      {
        es: 'Este paso es la puerta de Kael. Si sus centinelas lo sostienen, Aldea Nevada arde antes de que lleguemos.',
        pt: 'Este passo é a porta de Kael. Se as sentinelas dele o segurarem, Vila Nevada queima antes de chegarmos.',
      },
      {
        es: '¡Bienvenida, Lyra! ¡Tomen el santuario de la cresta y avancemos entre la nieve!',
        pt: 'Bem-vinda, Lyra! Tomem o santuário da crista e avancem pela neve!',
      },
    ],
    victory: [
      {
        es: '¡El paso está despejado! ¡Cuenten con mi estoque hasta el trono de Malakor!',
        pt: 'O passo está livre! Contem com meu florete até o trono de Malakor!',
      },
    ],
  },
  chronicles_b17_frozen_lake: {
    title: { es: 'Batalla 17: Lago Espejo Helado', pt: 'Batalha 17: Lago Espelho Congelado' },
    subtitle: { es: 'Escaramuza sobre los puentes glaciares', pt: 'Escaramuça sobre as pontes glaciais' },
    intro: [
      {
        es: '¡Guivernos glaciares patrullando el lago helado! ¡Crucen por los puentes de madera!',
        pt: 'Wyverns glaciais patrulhando o lago congelado! Atravessem pelas pontes de madeira!',
      },
      {
        es: 'El camino del lago se divide. El camino largo llega demasiado tarde a Aldea Nevada.',
        pt: 'A estrada do lago se divide. O caminho longo chega tarde demais a Vila Nevada.',
      },
    ],
    victory: [
      {
        es: '¡Miren allá abajo en el valle! Los inquisidores de Malakor marchan sobre Aldea Nevada — ¡y Garrick les cierra el paso!',
        pt: 'Olhem lá embaixo no vale! Os inquisidores de Malakor marcham contra Vila Nevada — e Garrick está barrando-os!',
      },
    ],
  },
  chronicles_b18_snowdrift_village: {
    title: { es: 'Batalla 18: Redención del Guardián', pt: 'Batalha 18: Redenção do Guardião' },
    subtitle: { es: '¡El Guardián Garrick se une a la Compañía del Alba!', pt: 'O Guardião Garrick entra na Companhia da Aurora!' },
    intro: [
      {
        es: 'Malakor ordenó incendiar Aldea Nevada para atraerlos. Jamás alzaré mi escudo por un tirano — ¡si me aceptan, lucho con ustedes!',
        pt: 'Malakor ordenou incendiar Vila Nevada para atraí-los. Jamais erguerei meu escudo por um tirano — se aceitarem, luto com vocês!',
      },
      {
        es: '¡Es un honor, Guardián! ¡Once héroes juntos — expulsemos a los inquisidores de Aldea Nevada!',
        pt: 'É uma honra, Guardião! Onze heróis juntos — vamos expulsar os inquisidores de Vila Nevada!',
      },
    ],
    victory: [
      {
        es: 'Gracias, amigos. Conozco la entrada trasera de la Fundición de Kael — ¡destruyamos su ejército de gólems!',
        pt: 'Obrigado, amigos. Conheço a entrada dos fundos da Fundição de Kael — vamos desmontar o exército de golens!',
      },
    ],
  },
  chronicles_b19_artificer_foundry: {
    title: { es: 'Batalla 19: Fundición del Artífice', pt: 'Batalha 19: Fundição do Artífice' },
    subtitle: { es: 'Asalto interior contra los Gólems de Guerra de Kael', pt: 'Assalto interno contra os Golens de Guerra de Kael' },
    intro: [
      {
        es: '¡Gólems de guerra activándose en la fundición! ¡Golpéenlos con Llamarada, Hielo y Rayo — la magia funde su acero!',
        pt: 'Golens de guerra ativando na fundição! Ataquem com Chama, Gelo e Raio — a magia derrete a blindagem deles!',
      },
      {
        es: 'Este piso alimenta la aguja. Tómenlo y los cañones de Kael se quedan sin munición.',
        pt: 'Este piso alimenta a agulha. Tomem-no e os canhões de Kael ficam famintos.',
      },
    ],
    victory: [
      {
        es: '¡Los hornos inferiores están fríos, y el tramo de la grúa es nuestro! ¡El Alto Artífice Kael se retiró a la Ciudadela de la Aguja Helada — acabemos con él!',
        pt: 'As fornalhas inferiores estão frias, e o vão do guindaste é nosso! O Alto Artífice Kael recuou para a Cidadela do Pico de Gelo — vamos detê-lo!',
      },
    ],
  },
  chronicles_b20_ice_spire_citadel: {
    title: { es: 'Batalla 20: Ciudadela Aguja Helada', pt: 'Batalha 20: Cidadela Pico de Gelo' },
    subtitle: { es: 'Final Acto IV • ¡Enfrentando al Alto Artífice Kael!', pt: 'Final Ato IV • Enfrentando o Alto Artífice Kael!' },
    intro: [
      {
        es: '¡Garrick, traidor! ¡Mis gólems rúnicos y cañones de escarcha sepultarán a la Compañía del Alba!',
        pt: 'Garrick, traidor! Meus golens rúnicos e canhões de gelo vão enterrar a Companhia da Aurora na geleira!',
      },
      {
        es: '¡Derroten al Alto Artífice Kael en la cima y el camino a la Ciudadela de Obsidiana quedará abierto!',
        pt: 'Derrotem o Alto Artífice Kael no cume e a estrada para a Cidadela de Obsidiana estará aberta!',
      },
    ],
    victory: [
      {
        es: '¡La máquina de guerra de Kael cayó! Más allá aguardan los Yermos de Ceniza y la Ciudadela de Obsidiana — ¡comienza la marcha final!',
        pt: 'A máquina de guerra de Kael caiu! Além destes picos ficam os Ermos de Cinza e a Cidadela de Obsidiana — começa a marcha final!',
      },
    ],
  },
  chronicles_b21_ashfall_wastes: {
    title: { es: 'Batalla 21: Yermos de Ceniza', pt: 'Batalha 21: Ermos de Cinza' },
    subtitle: { es: 'Cruzando la frontera volcánica de Ironhold', pt: 'Cruzando a fronteira vulcânica de Ironhold' },
    intro: [
      {
        es: 'El cielo arde carmesí sobre los Yermos. ¡Malakor desplegó a su Guardia Real — mantengan la formación!',
        pt: 'O céu arde em carmesim sobre os Ermos. Malakor enviou a Guarda Real — mantenham a formação!',
      },
      {
        es: 'Este yermo es el último terreno abierto. Más allá, Malakor elige los caminos.',
        pt: 'Este ermo é o último terreno aberto. Além dele, Malakor escolhe as estradas.',
      },
    ],
    victory: [
      {
        es: 'El respiradero está muerto. Desde este tramo veo la puerta de la ciudadela.',
        pt: 'A chaminé está morta. Deste vão eu vejo o portão da cidadela.',
      },
      {
        es: '¡Entre las nubes de ceniza — la Calzada Quebrada! ¡Cada paso nos acerca al fin de esta guerra!',
        pt: 'Entre as nuvens de cinza — a Calçada Partida! Cada passo nos aproxima do fim desta guerra!',
      },
    ],
  },
  chronicles_b22_shattered_causeway: {
    title: { es: 'Batalla 22: La Calzada Quebrada', pt: 'Batalha 22: A Calçada Partida' },
    subtitle: { es: 'Puente sobre el abismo ante las Puertas de Obsidiana', pt: 'Ponte sobre o abismo diante dos Portões de Obsidiana' },
    intro: [
      {
        es: '¡Un estrecho puente de obsidiana sobre el abismo! ¡Preparen el Aura de Sera y avancemos sin dudar!',
        pt: 'Uma ponte estreita de obsidiana sobre o abismo! Preparem a Aura de Sera e vamos atravessar com tudo!',
      },
      {
        es: 'La calzada es la garganta de la ciudadela. Si la sostenemos, el trono es un asedio, no una marcha.',
        pt: 'A calçada é a garganta da cidadela. Se a segurarmos, o trono é um cerco, não uma marcha.',
      },
    ],
    victory: [
      {
        es: '¡Llegamos al Bastión Exterior! ¡Solo dos muros nos separan del Alto Regente Malakor!',
        pt: 'Chegamos ao Bastião Exterior! Apenas duas muralhas nos separam do Alto Regente Malakor!',
      },
    ],
  },
  chronicles_b23_obsidian_bastion: {
    title: { es: 'Batalla 23: Bastión Exterior de Obsidiana', pt: 'Batalha 23: Bastião Exterior de Obsidiana' },
    subtitle: { es: 'Abriendo brecha en el patio de la fortaleza', pt: 'Rompendo o pátio da fortaleza de Ironhold' },
    intro: [
      {
        es: 'Yo mismo construí estos muros: ¡ataquen ambas puertas laterales a la vez para dividir a sus Campeones!',
        pt: 'Eu mesmo construí estas muralhas: ataquem os dois portões laterais juntos para dividir os Campeões deles!',
      },
      {
        es: 'El bastión es el muro de escudos frente a la catedral.',
        pt: 'O bastião é a muralha de escudos na frente da catedral.',
      },
    ],
    victory: [
      {
        es: '¡El patio es nuestro! ¡Delante se alzan las torres de la Gran Catedral de Obsidiana!',
        pt: 'O pátio é nosso! À frente se erguem as torres da Grande Catedral de Obsidiana!',
      },
    ],
  },
  chronicles_b24_obsidian_cathedral: {
    title: { es: 'Batalla 24: Gran Catedral de Obsidiana', pt: 'Batalha 24: Grande Catedral de Obsidiana' },
    subtitle: { es: 'Santuario interior ante las puertas del Trono', pt: 'Santuário interno diante dos portões do Trono' },
    intro: [
      {
        es: '¡Los Altos Vicarios canalizan magia oscura tras los pilares! ¡Detengan su ritual antes de enfrentar a Malakor!',
        pt: 'Os Altos Vigários canalizam magia sombria atrás dos pilares! Quebrem o ritual antes de enfrentar Malakor!',
      },
      {
        es: 'Los vicarios mantienen encendido el último Sello. Rompan la nave y empezará a parpadear.',
        pt: 'Os vigários mantêm o último Selo aceso. Quebrem a nave e ele começa a falhar.',
      },
    ],
    victory: [
      {
        es: '¡El ritual se rompió! Tomen aliento y preparen todo en el campamento — ¡lo próximo es el Trono de Obsidiana!',
        pt: 'O ritual foi quebrado! Recuperem o fôlego e façam os últimos preparativos no acampamento — a seguir, o Trono de Obsidiana!',
      },
    ],
  },
  chronicles_b25_obsidian_throne: {
    title: { es: 'Batalla 25: El Trono de Obsidiana', pt: 'Batalha 25: O Trono de Obsidiana' },
    subtitle: { es: 'Gran Final • ¡Los 11 héroes contra el Alto Regente Malakor!', pt: 'Grande Final • Todos os 11 heróis contra Malakor!' },
    intro: [
      {
        es: '¡Así que la Compañía del Alba se atreve a entrar a mi Salón del Trono! ¡Pongan a prueba su alba contra la noche eterna!',
        pt: 'Então a Companhia da Aurora ousa entrar no meu Salão do Trono! Testem sua aurora contra a noite eterna!',
      },
      {
        es: '¡Once héroes, cinco Actos, una sola compañía invencible! ¡Compañía del Alba, adelante!',
        pt: 'Onze heróis, cinco Atos, uma companhia invencível! Companhia da Aurora, avançar!',
      },
    ],
    victory: [
      {
        es: '¡El Alto Regente Malakor ha caído! ¡La luz del sol entra por los vitrales — el Sello de Obsidiana fue destruido!',
        pt: 'O Alto Regente Malakor caiu! A luz do sol invade os vitrais — o Selo de Obsidiana foi destruído para sempre!',
      },
      {
        es: 'Ese estallido se sintió como una puerta que se abre, no como un cerrojo que se cierra. El mar quedó en un silencio que no me inspira confianza.',
        pt: 'Aquele estilhaçar pareceu uma porta se abrindo, não uma fechadura se fechando. O mar ficou quieto de um jeito em que eu não confio.',
      },
    ],
  },
};

const CAMPFIRE_LOCALE: Record<string, { title: LocPair; lines: Array<LocPair> }> = {
  cf_kaelen_wren: {
    title: { es: 'Juramento del Alba', pt: 'Juramento da Aurora' },
    lines: [
      {
        es: 'Sostuviste Puente del Alba como un verdadero capitán, Kaelen. Las Hermanas y yo nos alegramos de marchar contigo.',
        pt: 'Você segurou a Ponte da Aurora como um capitão veterano, Kaelen. As Irmãs e eu temos orgulho de marchar com você.',
      },
      {
        es: '¡Solo porque tu muro de escudos no retrocedió ni un paso, Wren! Juntos llevaremos esta Crónica hasta el final.',
        pt: 'Só porque sua parede de escudos não recuou um passo, Wren! Juntos levaremos esta Crônica até o fim.',
      },
    ],
  },
  cf_sera_mona: {
    title: { es: 'Luz Solar y Llama', pt: 'Luz Solar e Chama' },
    lines: [
      {
        es: '¡Cada vez que lanzas Llamarada, Mona, el bosque entero brilla como el mediodía! Solo quédate cerca de mi bastón.',
        pt: 'Cada vez que você lança Chama, Mona, a floresta inteira brilha como meio-dia! Só fique perto do meu cajado.',
      },
      {
        es: '¡Trato hecho! Tú me mantienes en pie y yo seguiré asando a los caballeros acorazados de Ironhold.',
        pt: 'Combinado! Você me mantém de pé e eu continuo torrando os cavaleiros blindados de Ironhold!',
      },
    ],
  },
  cf_percy_rowan: {
    title: { es: 'Ojos en el Horizonte', pt: 'Olhos no Horizonte' },
    lines: [
      {
        es: 'Pensaba que los voladores eran imposibles de seguir — hasta que te vi cruzar el Fuerte Fronterizo, Percy.',
        pt: 'Achava impossível acompanhar voadores — até ver você mergulhar sobre o Forte da Fronteira, Percy.',
      },
      {
        es: 'Tú cubres los cielos con Perforacielos y yo caigo sobre los magos enemigos. ¡El mejor dúo aéreo de Solaria!',
        pt: 'Você cobre os céus com Perfura-Céus e eu mergulho nos magos inimigos. A melhor dupla aérea de Solaria!',
      },
    ],
  },
  cf_tilly_bram: {
    title: { es: 'Lanza contra Hacha', pt: 'Lança contra Machado' },
    lines: [
      {
        es: '¡Jaja! El alcance de tu lanza es listo, Princesa Tilly, ¡pero nada supera el crujido de un buen hacha de batalla!',
        pt: 'Haha! O alcance da sua lança é esperto, Princesa Tilly, mas nada supera o impacto de um bom machado!',
      },
      {
        es: '¡Dime eso mientras sigues trotando por el muelle, Bram — Trueno y yo ya estaremos en el siguiente puente!',
        pt: 'Diga isso enquanto ainda corre pelo píer, Bram — Trovão e eu já estaremos na próxima ponte!',
      },
    ],
  },
  cf_mona_aldric: {
    title: { es: 'Geometría de Llama y Rayo', pt: 'Geometria de Chama e Raio' },
    lines: [
      {
        es: 'Tus hechizos son más precisos cada batalla, Mona. Cuando los enemigos se agrupan, un área en cruz rompe toda su línea.',
        pt: 'Suas magias ficam mais afiadas a cada batalha, Mona. Quando os inimigos se juntam, uma área em cruz quebra toda a linha.',
      },
      {
        es: '¡Combínalo con tu Impulso y tus Rayos, Anciano, y ni la flota de Vespera podrá resistir!',
        pt: 'Combine isso com seu Impulso e seus Raios, Ancião, e nem a frota de Vespera conseguirá resistir!',
      },
    ],
  },
  cf_kaelen_promotion: {
    title: { es: 'El Camino a la Promoción', pt: 'O Caminho da Promoção' },
    lines: [
      {
        es: 'Los Cañones pondrán a prueba nuestra fuerza. Al llegar al Nivel 10, lleven a cada héroe al Santuario del Campamento.',
        pt: 'Os Desfiladeiros testarão toda a nossa força. Ao chegar ao Nível 10, levem cada herói ao Santuário do Acampamento.',
      },
      {
        es: 'Más movimiento, mejores atributos y hechizos supremos… Lo necesitaremos para la fortaleza de Garrick.',
        pt: 'Mais movimento, atributos maiores e magias supremas… Vamos precisar de tudo isso para a fortaleza de Garrick.',
      },
    ],
  },
  cf_lyra_sera: {
    title: { es: 'Calor en Cumbre Helada', pt: 'Calor no Pico Gelado' },
    lines: [
      {
        es: 'Cumbre Helada ha sido solitaria por años — pelear junto a una compañía que se cuida mutuamente se siente… bien.',
        pt: 'O Pico Gelado foi solitário por anos — lutar ao lado de uma companhia que protege uns aos outros é… revigorante.',
      },
      {
        es: 'Quédate cerca de mi Aura cuando arrecie la nieve, Lyra. Nadie queda atrás en esta compañía.',
        pt: 'Fique perto da minha Aura quando a nevasca apertar, Lyra. Ninguém fica para trás nesta companhia.',
      },
    ],
  },
  cf_garrick_wren: {
    title: { es: 'Dos Escudos, Una Causa', pt: 'Dois Escudos, Uma Causa' },
    lines: [
      {
        es: 'Luché contra tu estandarte por años, Princesa Wren. Gracias por confiar en este viejo escudo hoy.',
        pt: 'Lutei contra seu estandarte por anos, Princesa Wren. Obrigado por confiar neste velho escudo hoje.',
      },
      {
        es: 'Defendiste Aldea Nevada cuando más importaba, Garrick. Ese es el único juramento que pide la Compañía del Alba.',
        pt: 'Você defendeu Vila Nevada quando mais importava, Garrick. Esse é o único juramento que a Companhia da Aurora pede.',
      },
    ],
  },
  cf_bram_garrick: {
    title: { es: 'Vanguardia de Acero', pt: 'Vanguarda de Aço' },
    lines: [
      {
        es: '¡Vaya — los gólems de Kael golpean como avalanchas y ni parpadeaste, Guardián!',
        pt: 'Olha só — os golens de Kael batem como avalanches e você nem piscou, Guardião!',
      },
      {
        es: 'Ponte a mi lado en la Calzada Quebrada, Bram. ¡Enseñémosles qué es una verdadera vanguardia!',
        pt: 'Fique ao meu lado na Calçada Partida, Bram. Vamos mostrar o que é uma vanguarda de verdade!',
      },
    ],
  },
  cf_eve_of_throne: {
    title: { es: 'Víspera del Trono de Obsidiana', pt: 'Véspera do Trono de Obsidiana' },
    lines: [
      {
        es: 'Veinticuatro batallas atrás — desde Puente del Alba hasta las puertas de Malakor. ¿Listos para la última marcha?',
        pt: 'Vinte e quatro batalhas para trás — da Ponte da Aurora até os portões de Malakor. Prontos para a última marcha?',
      },
      {
        es: 'Los once juntos. ¡Devolvamos el alba a Solaria!',
        pt: 'Todos os onze juntos. Vamos devolver a aurora a Solaria!',
      },
    ],
  },
};

export function getLocalizedChroniclesAct(act: ChroniclesActMeta, locale: LanguageId): ChroniclesActMeta {
  if (locale === 'en') return act;
  const loc = ACT_LOCALE[act.act];
  if (!loc) return act;
  return {
    ...act,
    roman: loc.roman[locale],
    title: loc.title[locale],
    subtitle: loc.subtitle[locale],
  };
}

export function getLocalizedChroniclesTerrain(
  terrain: ChroniclesTerrain,
  fallback: { name: string; description: string },
  locale: LanguageId
): { name: string; description: string } {
  if (locale === 'en') return fallback;
  const loc = TERRAIN_LOCALE[terrain];
  return loc ? { name: loc.name[locale], description: loc.description[locale] } : fallback;
}

export function getLocalizedChroniclesHeroMeta(
  heroId: ChroniclesHeroId,
  fallback: { baseClass: string; promotedClass: string; roleSummary: string },
  locale: LanguageId
): { baseClass: string; promotedClass: string; roleSummary: string } {
  if (locale === 'en') return fallback;
  const loc = HERO_LOCALE[heroId];
  return loc
    ? {
        baseClass: loc.baseClass[locale],
        promotedClass: loc.promotedClass[locale],
        roleSummary: loc.roleSummary[locale],
      }
    : fallback;
}

export function getLocalizedChroniclesSkill(skill: ChroniclesSkillDef, locale: LanguageId): ChroniclesSkillDef {
  if (locale === 'en') return skill;
  const loc = SKILL_LOCALE[skill.id];
  return loc ? { ...skill, name: loc.name[locale], description: loc.description[locale] } : skill;
}

export function getLocalizedChroniclesBattle(
  battle: ChroniclesBattleDef,
  locale: LanguageId
): ChroniclesBattleDef {
  if (locale === 'en') return battle;
  const loc = BATTLE_LOCALE[battle.id];
  if (!loc) return battle;
  return {
    ...battle,
    title: loc.title[locale],
    subtitle: loc.subtitle[locale],
    introLines: battle.introLines.map((ln, idx) => ({
      ...ln,
      text: loc.intro[idx]?.[locale] ?? ln.text,
    })),
    victoryLines: battle.victoryLines.map((ln, idx) => ({
      ...ln,
      text: loc.victory[idx]?.[locale] ?? ln.text,
    })),
  };
}

export function getLocalizedChroniclesCampfire(scene: CampfireScene, locale: LanguageId): CampfireScene {
  if (locale === 'en') return scene;
  const loc = CAMPFIRE_LOCALE[scene.id];
  if (!loc) return scene;
  return {
    ...scene,
    title: loc.title[locale],
    lines: scene.lines.map((ln, idx) => ({
      ...ln,
      text: loc.lines[idx]?.[locale] ?? ln.text,
    })),
  };
}

/**
 * Translates any Chronicles intro/victory dialogue line by matching against the battle definition.
 */
export function getLocalizedChroniclesDialogueText(
  battleDef: ChroniclesBattleDef | null,
  enText: string,
  locale: LanguageId
): string {
  if (locale === 'en' || !battleDef) return enText;
  const loc = BATTLE_LOCALE[battleDef.id];
  if (!loc) return enText;
  const introIdx = battleDef.introLines.findIndex((l) => l.text === enText);
  if (introIdx >= 0 && loc.intro[introIdx]?.[locale]) {
    return loc.intro[introIdx][locale];
  }
  const vicIdx = battleDef.victoryLines.findIndex((l) => l.text === enText);
  if (vicIdx >= 0 && loc.victory[vicIdx]?.[locale]) {
    return loc.victory[vicIdx][locale];
  }
  return enText;
}
