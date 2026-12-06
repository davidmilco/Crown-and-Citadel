import type { AiDifficulty } from '@/ai/profiles';
import { AI_PROFILES } from '@/ai/profiles';
import { CHARACTER_DOSSIERS } from '@/data/campaign/banter';
import { HERO_DEFS } from '@/data/heroes';
import { TERRAIN_DEFS } from '@/data/terrain';
import type { TutorialLesson } from '@/data/tutorial';
import { UNIT_DEFS } from '@/data/units';
import type { HeroId, TerrainType, UnitTypeId, WeatherType } from '@/engine/types';
import { WEATHER_INFO } from '@/engine/visibility';
import { getLanguage, type LanguageId } from '@/i18n/core';

export const UNIT_DESCRIPTIONS_ES: Record<UnitTypeId, string> = {
  swordsmen: 'Soldados de a pie versátiles. Capturadores económicos y exploradores de montaña.',
  pikemen: 'Tropas pesadas de asta. Capturan propiedades y castigan a Caballeros y Gólems.',
  outriders: 'Caballería ligera veloz. Arrasa Espadachines y toma control temprano del mapa.',
  war_wagon: 'Transporte blindado que lleva 1 unidad de Espadachines o Piqueros para capturas rápidas.',
  knights: 'Caballería pesada blindada. Combatiente confiable de primera línea.',
  war_golem: 'Coloso forjado con magia arcana. Aplasta Caballeros y derriba Puertas del Castillo.',
  ballista: 'Lanzavirotes de asedio indirecto (alcance 2–3). No puede moverse y disparar.',
  trebuchet: 'Máquina de asedio de largo alcance (alcance 3–5). Demuele Puertas del Castillo y blindaje.',
  battle_mage: 'Lanzador arcano. Devasta Grifos, Dracos, Dragones y tropas a pie.',
  sun_cleric: 'Soporte y combatiente radiante. Cura +5 PV gratis a un aliado adyacente (+7 Valor) y castiga Magos y Gólems.',
  pegasus_skiff: 'Transporte volador que lleva 1 unidad de Espadachines o Piqueros sobre muros y mares.',
  gryphon_riders: 'Caballería aérea ágil. Caza Caballeros y tropas a pie; vulnerable a Magos y Dracos del Viento.',
  wind_drakes: 'Interceptor de supremacía aérea. Destroza Dragones y Grifos; no puede atacar tierra.',
  dragon: 'Depredador alado supremo. Incinera tierra, puertas y barcos; vulnerable a Dracos del Viento.',
  longship: 'Transporte anfibio que lleva hasta 2 unidades terrestres por mar hasta Bajíos.',
  war_galley: 'Escolta naval blindada. Limpia los cielos de voladores y protege Galeones.',
  galleon: 'Acorazado insignia (alcance 2–6). Bombardeo costero y naval devastador.',
  sea_serpent: 'Depredador marino veloz. Devasta Galeones, Galeras y Drakkars; vulnerable a Voladores y Magos.',
  hero_paladin: 'Campeona Real montada. Proyecta Aura de Mando y puede capturar.',
  hero_warlord: 'Señor de la Guerra acorazado de Ironhold. Coloso de primera línea con Aura de Mando.',
  hero_gryphon: 'Capitana de Grifo voladora. Surca muros y mares proyectando un Aura de Mando aérea.',
  hero_stormmage: 'Comandante de la Tempestad Arcana. Ataca tierra y aire con Aura de Mando.',
};

export const UNIT_DESCRIPTIONS_PT: Record<UnitTypeId, string> = {
  swordsmen: 'Soldados versáteis a pé. Capturadores econômicos e batedores de montanha.',
  pikemen: 'Tropas pesadas de haste. Capturam propriedades e punem Cavaleiros e Golens.',
  outriders: 'Cavalaria leve veloz. Destrói Espadachins e garante controle inicial do mapa.',
  war_wagon: 'Transporte blindado que carrega 1 Espadachim ou Piqueiro para capturas rápidas.',
  knights: 'Cavalaria pesada blindada. Combatente confiável na linha de frente.',
  war_golem: 'Colosso forjado em magia arcana. Esmaga Cavaleiros e destrói Portões do Castelo.',
  ballista: 'Arremessador de virotes de cerco indireto (alcance 2–3). Não pode mover e atirar.',
  trebuchet: 'Máquina de cerco de longo alcance (alcance 3–5). Demole Portões do Castelo e armaduras.',
  battle_mage: 'Conjurador arcano. Devasta Grifos, Dracos, Dragões e infantaria.',
  sun_cleric: 'Suporte e combatente radiante. Cura +5 PV grátis num aliado adjacente (+7 Valor) e pune Magos e Golens.',
  pegasus_skiff: 'Transporte voador que leva 1 Espadachim ou Piqueiro sobre muralhas e mares.',
  gryphon_riders: 'Cavalaria aérea ágil. Caça Cavaleiros e infantaria; fraca contra Magos e Dracos do Vento.',
  wind_drakes: 'Interceptor de supremacia aérea. Rasga Dragões e Grifos; não ataca alvos terrestres.',
  dragon: 'Predador alado supremo. Incinera terra, portões e navios; vulnerável a Dracos do Vento.',
  longship: 'Transporte anfíbio que leva até 2 unidades terrestres pelo mar até Baixios.',
  war_galley: 'Escolta naval blindada. Limpa os céus de voadores e protege Galeões.',
  galleon: 'Encouraçado capitânia (alcance 2–6). Bombardeio costeiro e naval devastador.',
  sea_serpent: 'Predador marinho veloz. Devasta Galeões, Galés e Dracares; vulnerável a Voadores e Magos.',
  hero_paladin: 'Campeã Real montada. Projeta Aura de Comando e pode capturar.',
  hero_warlord: 'Senhor da Guerra blindado de Ironhold. Colosso de linha de frente com Aura de Comando.',
  hero_gryphon: 'Capitã de Grifo voadora. Sobrevôa muralhas e mares projetando Aura de Comando aérea.',
  hero_stormmage: 'Comandante da Tempestade Arcana. Ataca terra e ar com Aura de Comando.',
};

export interface HeroContentEntry {
  powerName: string;
  powerDescription: string;
  role: string;
  bio: string;
}

export const HERO_CONTENT_ES: Record<HeroId, HeroContentEntry> = {
  wren: {
    powerName: 'Arenga Égida',
    powerDescription: 'Ejército +20% Atq/Def, +2 PV (+4 PV a 3 cas.) y +25% Def Escudo Égida en su aura durante el turno enemigo.',
    role: 'Hermana Mayor • Paladina de Solaria',
    bio: 'Firme, protectora e intrépida sobre su corcel blanco, Wren reunió a las primeras aldeas libres tras la caída de la capital. Su Égida Dorada protege a cada soldado que marcha a su lado.',
  },
  percy: {
    powerName: 'Picada Vendaval',
    powerDescription: 'Ejército +25% Atq, +15% Def, +1 Mov. Aéreo y Ráfaga de Viento (2 PV área a 3 cas.; 3 PV vs Aire/Asedio).',
    role: 'Segunda Hermana • Capitana Real de Grifos',
    bio: 'Ingeniosa y audaz, Percy dirige a los exploradores aéreos de Solaria sobre su grifo dorado, Alasol. Detecta emboscadas a leguas y cae en picada sobre las líneas de asedio enemigas.',
  },
  mona: {
    powerName: 'Resguardo Estelar',
    powerDescription: 'Ejército +20% Atq, +25% Def, +2 PV de resguardo y Lluvia Estelar (2 PV arcano en área a enemigos a 3 cas.).',
    role: 'Hermana Gemela • Archimaga Solar',
    bio: 'Brillante estratega y estudiosa de la arcana solar, Mona convierte geometría y luz estelar en conjuros devastadores. Gemela de Tilly, combina cálculo preciso con fuego solar.',
  },
  tilly: {
    powerName: 'Trueno Gemelo',
    powerDescription: 'Ejército +30% Atq, +15% Def, +1 Mov. Terrestre, +35% Daño a Puertas y Ruptura (actúa otra vez al hacer KO/Brecha).',
    role: 'Hermana Gemela • Campeona de Caballería',
    bio: 'Audaz, alegre e imparable sobre su corcel alazán, Tilly encabeza la vanguardia con su lanza relámpago. Gemela de Mona, derriba puertas enemigas antes de que puedan reagruparse.',
  },
  garrick: {
    powerName: 'Fortaleza de Hierro',
    powerDescription: 'Ejército +25% Atq/Def y +25% Def Baluarte de Hierro dentro del aura de Garrick durante el turno enemigo.',
    role: 'Guardián de la Marca de Hierro',
    bio: 'Un honorable general veterano ligado por juramento a la Corona de Hierro. Aunque defiende con fiereza las fortalezas fronterizas, Garrick desprecia la crueldad de Malakor hacia los civiles.',
  },
  vespera: {
    powerName: 'Vorágine',
    powerDescription: 'Ejército +30% Atq, +15% Def, +1 Mov. Aéreo/Naval y Golpe Tempestuoso (2 PV área a 3 cas.).',
    role: 'Gran Almirante de la Flota Tormenta',
    bio: 'Maestra de la magia tempestuosa y la guerra naval, Vespera comanda la Armada de Hierro por el Archipiélago Quebrado, poniendo a prueba las alas de Percy y los puertos de Solaria.',
  },
  kael: {
    powerName: 'Forja Sobrecargada',
    powerDescription: 'Ejército +25% Atq, +20% Def, +40% Daño a Puertas y repara +2 PV a Gólems de Guerra y Asedio.',
    role: 'Alto Artífice de la Fundición',
    bio: 'Un excéntrico ingeniero de asedio obsesionado con Gólems de Guerra arcanos y trabuquetes colosales. Kael trata cada batalla como un gran experimento de laboratorio.',
  },
  malakor: {
    powerName: 'Decreto de Hierro',
    powerDescription: 'Ejército +30% Atq, +25% Def y Drenaje Obsidiana (1.5 PV área a 3 cas., curando a Malakor).',
    role: 'Alto Regente del Bastión Obsidiana',
    bio: 'El despiadado usurpador que forjó la Corona de Hierro y sumió al reino en la guerra. Empuñando hechicería obsidiana, busca el dominio absoluto sobre Solaria.',
  },
};

export const HERO_CONTENT_PT: Record<HeroId, HeroContentEntry> = {
  wren: {
    powerName: 'Brado da Égide',
    powerDescription: 'Exército +20% Atq/Def, +2 PV (+4 PV em 3 casas) e +25% Def Escudo Égide na aura durante o turno inimigo!',
    role: 'Irmã Mais Velha • Paladina de Solaria',
    bio: 'Firme, protetora e destemida sobre seu corcel branco, Wren reuniu as primeiras vilas livres após a queda da capital. Sua Égide Dourada protege cada soldado que marcha ao seu lado.',
  },
  percy: {
    powerName: 'Mergulho Vendaval',
    powerDescription: 'Exército +25% Atq, +15% Def, +1 Mov. Aéreo e Rajada de Vento (2 PV área em 3 casas; 3 PV vs Ar/Cerco)!',
    role: 'Segunda Irmã • Capitã Real de Grifos',
    bio: 'Perspicaz e ousada, Percy comanda os batedores aéreos de Solaria sobre seu grifo dourado, Asassol. Ela avista emboscadas a léguas e mergulha direto nas linhas de cerco inimigas.',
  },
  mona: {
    powerName: 'Égide Estelar',
    powerDescription: 'Exército +20% Atq, +25% Def, +2 PV de proteção e Chuva Estelar (2 PV arcano em área a inimigos em 3 casas)!',
    role: 'Irmã Gêmea • Arquimaga Solar',
    bio: 'Brilhante estrategista e estudiosa da arcana solar, Mona transforma geometria e luz estelar em feitiços devastadores. Gêmea de Tilly, une planejamento preciso com fogo solar.',
  },
  tilly: {
    powerName: 'Trovão Gêmeo',
    powerDescription: 'Exército +30% Atq, +15% Def, +1 Mov. Terrestre, +35% Dano a Portões e Ruptura (age de novo ao abater/quebrar)!',
    role: 'Irmã Gêmea • Campeã da Cavalaria',
    bio: 'Ousada, alegre e imparável sobre seu corcel castanho, Tilly lidera a vanguarda com sua lança relâmpago. Gêmea de Mona, derruba portões inimigos antes que possam reagrupar.',
  },
  garrick: {
    powerName: 'Fortaleza de Ferro',
    powerDescription: 'Exército +25% Atq/Def e +25% Def Baluarte de Ferro dentro da aura de Garrick durante o turno inimigo!',
    role: 'Guardião da Marca de Ferro',
    bio: 'Um honrado general veterano preso por juramento à Coroa de Ferro. Embora defenda ferozmente as fortalezas fronteiriças, Garrick despreza a crueldade de Malakor contra civis.',
  },
  vespera: {
    powerName: 'Voragem',
    powerDescription: 'Exército +30% Atq, +15% Def, +1 Mov. Aéreo/Naval e Golpe Tempestuoso (2 PV área em 3 casas)!',
    role: 'Grã-Almirante da Frota Tempestade',
    bio: 'Mestra da magia tempestuosa e da guerra naval, Vespera comanda a Armada de Ferro pelo Arquipélago Partido, desafiando as asas de Percy e os portos de Solaria.',
  },
  kael: {
    powerName: 'Forja Sobrecarga',
    powerDescription: 'Exército +25% Atq, +20% Def, +40% Dano a Portões e repara +2 PV em Golens de Guerra e Cerco!',
    role: 'Alto Artífice da Fundição',
    bio: 'Um excêntrico engenheiro de cerco obcecado por Golens de Guerra arcanos e trabucos colossais. Kael trata cada batalha como um grande experimento de laboratório.',
  },
  malakor: {
    powerName: 'Decreto de Ferro',
    powerDescription: 'Exército +30% Atq, +25% Def e Dreno Obsidiano (1.5 PV área em 3 casas, curando Malakor)!',
    role: 'Alto Regente do Bastião Obsidiano',
    bio: 'O implacável usurpador que forjou a Coroa de Ferro e mergulhou o reino na guerra. Empunhando feitiçaria obsidiana, busca o domínio absoluto sobre Solaria.',
  },
};

export const AI_PROFILE_ES: Record<AiDifficulty, { tagline: string; description: string }> = {
  squire: {
    tagline: 'Casual / Historia',
    description: 'Toma decisiones imprecisas, ignora zonas de peligro y activa su Poder de Héroe de inmediato.',
  },
  captain: {
    tagline: 'Equilibrado',
    description: 'Prioriza aldeas, evita malos intercambios y recluta ejércitos equilibrados de armas combinadas.',
  },
  tactician: {
    tagline: 'Astuto y Adaptable',
    description: 'Usa mapas de amenaza, protege asedio, busca críticos posicionales, contrarresta tu ejército y mide sus Poderes.',
  },
  grandmaster: {
    tagline: 'Estratega Implacable',
    description: 'Coordina el orden de turno, busca críticos posicionales, protege Veteranos y optimiza sus Poderes de Héroe.',
  },
};

export const AI_PROFILE_PT: Record<AiDifficulty, { tagline: string; description: string }> = {
  squire: {
    tagline: 'Casual / História',
    description: 'Toma decisões imprecisas, ignora zonas de perigo e ativa o Poder de Herói imediatamente.',
  },
  captain: {
    tagline: 'Equilibrado',
    description: 'Prioriza vilas, evita trocas ruins e recruta exércitos equilibrados de armas combinadas.',
  },
  tactician: {
    tagline: 'Ágil e Adaptável',
    description: 'Usa mapas de ameaça, protege cerco, busca críticos posicionais, contra-ataca sua composição e cronometra Poderes.',
  },
  grandmaster: {
    tagline: 'Estrategista Implacável',
    description: 'Coordena a ordem das unidades, caça críticos posicionais, protege Veteranos e cronometra Poderes de Herói.',
  },
};

export const WEATHER_SUMMARY_ES: Record<WeatherType, string> = {
  clear: 'Condiciones estándar de batalla sin penalizaciones climáticas.',
  rain: 'Caballería y asedio con ruedas −1 Mov. (mín. 2); asedio indirecto −10% Atq; visión en Niebla −1.',
  stormy_seas: 'Barcos navales −1 Mov. (mín. 2); unidades aéreas −10% Atq.',
  alpine_gale: 'Unidades aéreas −1 Mov. (mín. 2); +5% Def en Bosques, Montañas y Muros.',
};

export const WEATHER_SUMMARY_PT: Record<WeatherType, string> = {
  clear: 'Condições padrão de batalha sem penalidades climáticas.',
  rain: 'Cavalaria e cerco com rodas −1 Mov. (mín. 2); cerco indireto −10% Atq; visão na Névoa −1.',
  stormy_seas: 'Navios −1 Mov. (mín. 2); unidades aéreas −10% Atq.',
  alpine_gale: 'Unidades aéreas −1 Mov. (mín. 2); +5% Def em Florestas, Montanhas e Muralhas.',
};

export const TERRAIN_DESCRIPTIONS_ES: Record<TerrainType, string> = {
  plains: 'Pradera abierta. Viaje fácil con cobertura ligera.',
  woods: 'Bosque denso que ofrece sólida cobertura defensiva.',
  mountain: 'Picos empinados. Solo tropas a pie y voladores; defensa formidable.',
  road: 'Camino real pavimentado. Viaje rápido, sin cobertura.',
  bridge: 'Cruce de madera sobre el río. Cuello de botella táctico crucial.',
  river: 'Agua torrencial. Solo tropas a pie y unidades aéreas pueden cruzar.',
  sea: 'Aguas abiertas. Navegables por buques, drakkars y voladores.',
  shoal: 'Playa arenosa. Los drakkars pueden atracar aquí para desembarcar fuerzas terrestres.',
  reef: 'Rocas marinas afiladas. Ralentiza barcos y otorga cobertura naval ligera.',
  wall: 'Almenas fortificadas. Bloquea caballería y asedio; pie, magos y voladores pueden pasar.',
  gate: 'Portón de fortaleza reforzado. Bloquea el movimiento terrestre enemigo hasta ser derribado.',
  citadel: 'Cuartel general del reino. Capturar la Ciudadela enemiga gana la batalla.',
  village: 'Genera 1.000G por turno y cura unidades terrestres aliadas.',
  barracks: 'Genera 1.000G por turno y recluta unidades de Tierra.',
  aerie: 'Aguja celestial que genera 1.000G/turno. Invoca y cura unidades Aéreas.',
  harbor: 'Astillero costero que genera 1.000G/turno. Construye y repara flotas Navales.',
  war_shrine: 'Altar de batalla antiguo. Otorga +5% de Ofensiva al ejército mientras se controle (hasta +15%).',
  aegis_shrine: 'Obelisco guardián sagrado. Otorga +5% de Defensa al ejército mientras se controle (hasta +15%).',
  sun_shrine: 'Santuario solar radiante. Otorga +6 Valor/turno y cura gratuita de +2 PV a cualquier unidad sobre él.',
  waygate: 'Portal arcano enlazado. Las unidades terrestres pueden cruzar al Portal emparejado por 1 punto de movimiento.',
  cursed_bog: 'Ciénaga tóxica que frena tropas terrestres e inflige 10 PV de desgaste al inicio del turno (anulado por Clériga Solar o Égida Real de Wren).',
};

export const TERRAIN_DESCRIPTIONS_PT: Record<TerrainType, string> = {
  plains: 'Planície aberta. Deslocamento fácil com cobertura leve.',
  woods: 'Floresta densa que oferece cobertura defensiva sólida.',
  mountain: 'Picos íngremes. Só infantaria e voadores; defesa formidável.',
  road: 'Estrada real pavimentada. Deslocamento rápido, sem cobertura.',
  bridge: 'Travessia de madeira sobre o rio. Gargalo tático crucial.',
  river: 'Água corrente. Só infantaria e unidades aéreas podem cruzar.',
  sea: 'Águas abertas. Navegáveis por navios, dracares e voadores.',
  shoal: 'Praia arenosa. Dracares podem atracar aqui para desembarcar forças terrestres.',
  reef: 'Rochas marinhas afiadas. Atrasa navios e concede cobertura naval leve.',
  wall: 'Ameias fortificadas. Bloqueia cavalaria e cerco; infantaria, magos e voadores podem passar.',
  gate: 'Portão de fortaleza reforçado. Bloqueia o movimento terrestre inimigo até ser destruído.',
  citadel: 'Quartel-general do reino. Capturar a Cidadela inimiga vence a batalha.',
  village: 'Gera 1.000G por turno e cura unidades terrestres aliadas.',
  barracks: 'Gera 1.000G por turno e recruta unidades de Terra.',
  aerie: 'Torre celeste que gera 1.000G/turno. Invoca e cura unidades Aéreas.',
  harbor: 'Estaleiro costeiro que gera 1.000G/turno. Constrói e repara frotas Navais.',
  war_shrine: 'Altar de batalha antigo. Concede +5% de Ofensa ao exército enquanto controlado (até +15%).',
  aegis_shrine: 'Obelisco guardião sagrado. Concede +5% de Defesa ao exército enquanto controlado (até +15%).',
  sun_shrine: 'Santuário solar radiante. Concede +6 Valor/turno e cura gratuita de +2 PV a qualquer unidade sobre ele.',
  waygate: 'Portal arcano ligado. Unidades terrestres podem atravessar até o Portal pareado por 1 ponto de movimento.',
  cursed_bog: 'Pântano tóxico que atrasa tropas terrestres e causa 10 PV de desgaste no início do turno (anulado por Clériga Solar ou Égide Real de Wren).',
};

export function getLocalizedUnitDescription(type: UnitTypeId, langOverride?: LanguageId): string {
  const lang = langOverride ?? getLanguage();
  if (lang === 'es') return UNIT_DESCRIPTIONS_ES[type] ?? UNIT_DEFS[type].description;
  if (lang === 'pt') return UNIT_DESCRIPTIONS_PT[type] ?? UNIT_DEFS[type].description;
  return UNIT_DEFS[type].description;
}

export function getLocalizedTerrainDescription(
  terrain: TerrainType,
  langOverride?: LanguageId
): string {
  const lang = langOverride ?? getLanguage();
  if (lang === 'es') return TERRAIN_DESCRIPTIONS_ES[terrain] ?? TERRAIN_DEFS[terrain].description;
  if (lang === 'pt') return TERRAIN_DESCRIPTIONS_PT[terrain] ?? TERRAIN_DEFS[terrain].description;
  return TERRAIN_DEFS[terrain].description;
}

export function getLocalizedHeroPower(
  heroId: HeroId,
  langOverride?: LanguageId
): { powerName: string; powerDescription: string } {
  const lang = langOverride ?? getLanguage();
  if (lang === 'es') {
    const e = HERO_CONTENT_ES[heroId];
    return { powerName: e.powerName, powerDescription: e.powerDescription };
  }
  if (lang === 'pt') {
    const e = HERO_CONTENT_PT[heroId];
    return { powerName: e.powerName, powerDescription: e.powerDescription };
  }
  const h = HERO_DEFS[heroId];
  return { powerName: h.powerName, powerDescription: h.powerDescription };
}

export function getLocalizedHeroDossier(
  heroId: HeroId,
  langOverride?: LanguageId
): { role: string; bio: string } {
  const lang = langOverride ?? getLanguage();
  if (lang === 'es') {
    const e = HERO_CONTENT_ES[heroId];
    return { role: e.role, bio: e.bio };
  }
  if (lang === 'pt') {
    const e = HERO_CONTENT_PT[heroId];
    return { role: e.role, bio: e.bio };
  }
  return CHARACTER_DOSSIERS[heroId];
}

export function getLocalizedAiProfile(
  diff: AiDifficulty,
  langOverride?: LanguageId
): { tagline: string; description: string } {
  const lang = langOverride ?? getLanguage();
  if (lang === 'es') return AI_PROFILE_ES[diff];
  if (lang === 'pt') return AI_PROFILE_PT[diff];
  return { tagline: AI_PROFILES[diff].tagline, description: AI_PROFILES[diff].description };
}

export function getLocalizedWeatherSummary(
  weather: WeatherType,
  langOverride?: LanguageId
): string {
  const lang = langOverride ?? getLanguage();
  if (lang === 'es') return WEATHER_SUMMARY_ES[weather];
  if (lang === 'pt') return WEATHER_SUMMARY_PT[weather];
  return WEATHER_INFO[weather].summary;
}

export interface TutorialLessonTranslation {
  title: string;
  subtitle: string;
  steps: string[];
}

export const TUTORIAL_ES: Record<'tut_1' | 'tut_2' | 'tut_3', TutorialLessonTranslation> = {
  tut_1: {
    title: 'Botas y Estandartes',
    subtitle: 'Movimiento, Captura de Aldeas e Ingresos de Oro',
    steps: [
      'Paso 1: Haz clic en tus Espadachines iluminados para ver hasta dónde pueden moverse.',
      'Paso 2: Haz clic en la Aldea neutral iluminada para marchar sobre ella.',
      'Paso 3: Haz clic en "⚑ Capturar" para empezar a reclamar la Aldea (toma 2 turnos).',
      'Paso 4: ¿Ves la insignia ⚑10? Pulsa "Fin de Turno" para terminar de capturar en el próximo turno.',
      'Paso 5: ¡Turno 2! Haz clic de nuevo en tus Espadachines sobre la Aldea.',
      'Paso 6: ¡Haz clic en "⚑ Capturar" una vez más para reclamar la Aldea para Solaria!',
    ],
  },
  tut_2: {
    title: 'Ventajas y Auras',
    subtitle: 'Emparejamientos, Auras de Mando y Poderes de Héroe',
    steps: [
      'Paso 1: Haz clic en Wren para acercarla — ¡los aliados a 2 casillas reciben su Aura de Mando dorada!',
      'Paso 2: Mueve a Wren a la casilla iluminada junto a tus Piqueros.',
      'Paso 3: ¡Ahora haz clic en tus Piqueros! Observa el indicador verde ▲ sobre los Caballeros enemigos.',
      'Paso 4: Mueve tus Piqueros a la casilla iluminada junto a los Caballeros de práctica.',
      'Paso 5: ¡Haz clic en "⚔ Atacar a Caballeros" para golpear con Piqueros + Aura de Mando!',
      'Paso 6: ¡El combate cargó tu Valor al 100%! Pulsa el botón brillante "★ Arenga Égida" arriba.',
    ],
  },
  tut_3: {
    title: 'Cuarteles y Asedio',
    subtitle: 'Reclutar Unidades, Derribar Puertas del Castillo y Ganar',
    steps: [
      'Paso 1: Haz clic en tu Cuartel iluminado para abrir el menú de Reclutamiento.',
      'Paso 2: ¡Haz clic en "Caballeros (7,000G)" para reclutar un nuevo escuadrón de caballería!',
      'Paso 3: ¡Las Puertas enemigas bloquean tropas terrestres! Haz clic en tu Balista para asediarla.',
      'Paso 4: ¡Haz clic en la Puerta del Castillo iluminada para destrozarla con un virote de Balista!',
      'Paso 5: ¡La Puerta está abierta! Haz clic en tus Espadachines justo frente a la brecha.',
      'Paso 6: ¡Marcha a través de la Puerta abierta hacia la Ciudadela iluminada!',
      'Paso 7: ¡Haz clic en "⚑ Capturar" para tomar la Ciudadela y ganar la batalla!',
    ],
  },
};

export const TUTORIAL_PT: Record<'tut_1' | 'tut_2' | 'tut_3', TutorialLessonTranslation> = {
  tut_1: {
    title: 'Botas e Estandartes',
    subtitle: 'Movimento, Captura de Vilas e Renda de Ouro',
    steps: [
      'Passo 1: Clique nos seus Espadachins iluminados para ver até onde podem se mover.',
      'Passo 2: Clique na Vila neutra iluminada para marchar até ela.',
      'Passo 3: Clique em "⚑ Capturar" para começar a reivindicar a Vila (leva 2 turnos).',
      'Passo 4: Viu o emblema ⚑10? Clique em "Fim do Turno" para terminar a captura no próximo turno!',
      'Passo 5: Turno 2! Clique novamente nos seus Espadachins sobre a Vila.',
      'Passo 6: Clique em "⚑ Capturar" mais uma vez para conquistar a Vila para Solaria!',
    ],
  },
  tut_2: {
    title: 'Vantagens e Auras',
    subtitle: 'Confrontos de Unidades, Auras de Comando e Poderes de Herói',
    steps: [
      'Passo 1: Clique em Wren para aproximá-la — aliados a até 2 casas ganham sua Aura de Comando dourada!',
      'Passo 2: Mova Wren para a casa iluminada logo ao lado dos seus Piqueiros.',
      'Passo 3: Agora clique nos seus Piqueiros! Note o ícone verde ▲ sobre os Cavaleiros inimigos.',
      'Passo 4: Mova seus Piqueiros para a casa iluminada ao lado dos Cavaleiros de treino.',
      'Passo 5: Clique em "⚔ Atacar Cavaleiros" para golpear com Piqueiros + Aura de Comando!',
      'Passo 6: O combate carregou o Valor em 100%! Clique no botão brilhante "★ Brado da Égide" no topo!',
    ],
  },
  tut_3: {
    title: 'Quartéis e Cerco',
    subtitle: 'Recrutar Unidades, Quebrar Portões do Castelo e Vencer',
    steps: [
      'Passo 1: Clique no seu Quartel iluminado para abrir o menu de Recrutamento.',
      'Passo 2: Clique em "Cavaleiros (7,000G)" para recrutar um novo esquadrão de cavalaria!',
      'Passo 3: Portões inimigos bloqueiam tropas terrestres! Clique na sua Balista para sitiá-lo.',
      'Passo 4: Clique no Portão do Castelo iluminado para destruí-lo com um disparo de Balista!',
      'Passo 5: O Portão abriu! Clique nos seus Espadachins logo em frente à brecha.',
      'Passo 6: Marche pelo Portão aberto até a Cidadela iluminada!',
      'Passo 7: Clique em "⚑ Capturar" para tomar a Cidadela e vencer a batalha!',
    ],
  },
};

export function getLocalizedTutorialLesson(
  lesson: TutorialLesson,
  langOverride?: LanguageId
): TutorialLesson {
  const lang = langOverride ?? getLanguage();
  if (lang === 'en') return lesson;
  const tr = lang === 'es' ? TUTORIAL_ES[lesson.id] : TUTORIAL_PT[lesson.id];
  if (!tr) return lesson;
  return {
    ...lesson,
    title: tr.title,
    subtitle: tr.subtitle,
    steps: lesson.steps.map((s, idx) => ({
      ...s,
      instruction: tr.steps[idx] ?? s.instruction,
    })),
  };
}
