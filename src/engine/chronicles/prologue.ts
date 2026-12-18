import type { ChroniclesHeroId } from '@/engine/chronicles/types';
import type { LanguageId } from '@/i18n';

export interface StoryLine {
  speaker: string;
  portraitUrl: string;
  text: string;
}

type LocText = { en: string; es: string; pt: string };

const PROLOGUE_OPENING: Array<{ speaker: string; portraitUrl: string; text: LocText }> = [
  {
    speaker: 'Wren',
    portraitUrl: './portraits/wren.jpg',
    text: {
      en: 'A quiet morning in Solaria Square! Good form with the sword today, Kaelen — take a moment to stroll around and chat with the Sisters before drills.',
      es: '¡Una mañana tranquila en la Plaza de Solaria! Buena técnica con la espada hoy, Kaelen — da un paseo y charla con las Hermanas antes del entrenamiento.',
      pt: 'Uma manhã tranquila na Praça de Solaria! Boa técnica com a espada hoje, Kaelen — dê uma volta e converse com as Irmãs antes do treino.',
    },
  },
  {
    speaker: 'Kaelen',
    portraitUrl: './portraits/kaelen.jpg',
    text: {
      en: 'Thanks, Wren! Let’s check in with everyone — or head south to the town gate when we’re ready.',
      es: '¡Gracias, Wren! Hablaré con todas — o iremos hacia la puerta sur cuando estemos listos.',
      pt: 'Obrigado, Wren! Vou falar com todas — ou seguimos para o portão sul quando estivermos prontos.',
    },
  },
];

const PROLOGUE_SISTER_CHATS: Partial<
  Record<ChroniclesHeroId, { speaker: string; portraitUrl: string; text: LocText }>
> = {
  wren: {
    speaker: 'Wren',
    portraitUrl: './portraits/wren.jpg',
    text: {
      en: 'My sun-shield is polished and ready. Rumors say Ironhold patrols have been spotted near the river — stay sharp today, Kaelen.',
      es: 'Mi escudo solar está listo. Dicen que patrullas de Ironhold rondan el río — mantente alerta hoy, Kaelen.',
      pt: 'Meu escudo solar está pronto. Dizem que patrulhas de Ironhold foram vistas perto do rio — fique atento hoje, Kaelen.',
    },
  },
  tilly: {
    speaker: 'Tilly',
    portraitUrl: './portraits/tilly.jpg',
    text: {
      en: 'Thunderhoof is restless this morning! Bet I can race you to Dawnbridge and back before Mona even finishes brewing her tea!',
      es: '¡Trueno está inquieto esta mañana! ¡Apuesto a que llego a Puente del Alba y vuelvo antes de que Mona termine su té!',
      pt: 'Trovão está agitado hoje! Aposto que corro até a Ponte da Aurora e volto antes de Mona terminar o chá!',
    },
  },
  mona: {
    speaker: 'Mona',
    portraitUrl: './portraits/mona.jpg',
    text: {
      en: 'Just tuning my Blaze crystal… Wait — do you smell smoke drifting in from the south road? That’s not a bakery oven!',
      es: 'Solo afinando mi cristal de Llamarada… Espera, ¿hueles humo viniendo del camino del sur? ¡Eso no es un horno!',
      pt: 'Só ajustando meu cristal de Chama… Espera — está sentindo cheiro de fumaça vindo da estrada sul? Isso não é uma padaria!',
    },
  },
  percy: {
    speaker: 'Percy',
    portraitUrl: './portraits/percy.jpg',
    text: {
      en: 'I’m taking a quick high-altitude sweep over the eastern ridge. If anything’s moving on Dawnbridge, I’ll spot it first!',
      es: 'Haré un vuelo rápido sobre la cresta oriental. Si algo se mueve en Puente del Alba, ¡lo veré primero!',
      pt: 'Vou dar um voo rápido sobre a crista leste. Se algo se mover na Ponte da Aurora, eu aviso na hora!',
    },
  },
};

const PROLOGUE_ALARM_SCENE: Array<{ speaker: string; portraitUrl: string; text: LocText }> = [
  {
    speaker: 'Percy',
    portraitUrl: './portraits/percy.jpg',
    text: {
      en: 'ALARM!! Ironhold raiders just crossed Dawnbridge — two of their scouts are right outside our South Gate, and smoke is rising over Timbermill!',
      es: '¡¡ALARMA!! ¡Incursores de Ironhold cruzaron Puente del Alba — dos exploradores están frente a nuestra Puerta Sur y sube humo de Timbermill!',
      pt: 'ALARME!! Invasores de Ironhold cruzaram a Ponte da Aurora — dois batedores estão no Portão Sul e há fumaça sobre Timbermill!',
    },
  },
  {
    speaker: 'Wren',
    portraitUrl: './portraits/wren.jpg',
    text: {
      en: 'So the rumors were true! Kaelen — take command of the Dawnblade Company! Grab your blade and march out the South Gate to Dawnbridge!',
      es: '¡Los rumores eran ciertos! Kaelen — ¡toma el mando de la Compañía del Alba! ¡Marcha por la Puerta Sur hacia Puente del Alba!',
      pt: 'Os rumores eram verdadeiros! Kaelen — assuma o comando da Companhia da Aurora! Marche pelo Portão Sul até a Ponte da Aurora!',
    },
  },
  {
    speaker: 'Kaelen',
    portraitUrl: './portraits/kaelen.jpg',
    text: {
      en: 'Everyone with me! To the South Gate — we’re taking Dawnbridge back!',
      es: '¡Todos conmigo! ¡A la Puerta Sur — recuperaremos Puente del Alba!',
      pt: 'Todos comigo! Para o Portão Sul — vamos retomar a Ponte da Aurora!',
    },
  },
];

const ACT_GOALS: Record<1 | 2 | 3 | 4 | 5, LocText> = {
  1: {
    en: 'Ironhold holds Dawnbridge. Clear the heartland and take Border Keep before Captain Varek cuts Timbermill off.',
    es: 'Ironhold controla Puente del Alba. Limpia el corazón del reino y toma el Fuerte Fronterizo antes de que el Capitán Varek aisle a Timbermill.',
    pt: 'Ironhold segura a Ponte da Aurora. Limpe o coração do reino e tome o Forte da Fronteira antes que o Capitão Varek isole Timbermill.',
  },
  2: {
    en: 'Admiral Vespera is racing the company to the Sunken Seal. Reach the temple before her fleet claims it.',
    es: 'La Almirante Vespera le gana terreno a la compañía hacia el Sello Hundido. Llega al templo antes de que su flota lo reclame.',
    pt: 'A Almirante Vespera corre contra a companhia até o Selo Submerso. Chegue ao templo antes que a frota o tome.',
  },
  3: {
    en: 'The second Seal lies past the Redrock supply road. Break Warden Garrick’s gate before that army reaches Malakor.',
    es: 'El segundo Sello está más allá de la ruta de suministros de Roca Roja. Rompe la puerta del Guardián Garrick antes de que ese ejército llegue a Malakor.',
    pt: 'O segundo Selo fica além da rota de suprimentos dos Desfiladeiros. Quebre o portão do Guardião Garrick antes que esse exército chegue a Malakor.',
  },
  4: {
    en: 'The last Seal is in Frostpeak, and High Artificer Kael is building the weapons to hold it. Climb to the Ice Spire.',
    es: 'El último Sello está en Cumbre Helada, y el Alto Artífice Kael forja las armas para retenerlo. Sube hasta la Aguja Helada.',
    pt: 'O último Selo está no Pico Gelado, e o Alto Artífice Kael forja as armas para guardá-lo. Suba até a Agulha de Gelo.',
  },
  5: {
    en: 'Malakor is on the Obsidian Throne. Cross the Ashfall Wastes and end his reign before the last Seal is turned on Solaria.',
    es: 'Malakor está en el Trono de Obsidiana. Cruza los Yermos de Ceniza y acaba su reinado antes de que el último Sello se vuelva contra Solaria.',
    pt: 'Malakor está no Trono de Obsidiana. Cruze os Ermos de Cinza e encerre o reinado dele antes que o último Selo se volte contra Solaria.',
  },
};

export function getActGoal(act: number, lang: LanguageId): string | null {
  if (!(act in ACT_GOALS)) return null;
  return ACT_GOALS[act as 1 | 2 | 3 | 4 | 5][lang];
}

const ACT_INTERLUDES: Record<2 | 3 | 4 | 5, Array<{ speaker: string; portraitUrl: string; text: LocText }>> = {
  2: [
    {
      speaker: 'Rowan',
      portraitUrl: './portraits/rowan.jpg',
      text: {
        en: 'Salt air ahead… and black sails on the horizon. Ironhold’s fleet has already reached Stormport Harbor!',
        es: 'Aire salado adelante… y velas negras en el horizonte. ¡La flota de Ironhold ya llegó a Puerto Tormenta!',
        pt: 'Ar salgado à frente… e velas negras no horizonte. A frota de Ironhold já chegou a Porto Tempestade!',
      },
    },
    {
      speaker: 'Kaelen',
      portraitUrl: './portraits/kaelen.jpg',
      text: {
        en: 'We can’t let Admiral Vespera claim the Sunken Seal! Rally at Stormport and push to the temple!',
        es: '¡No dejaremos que la Almirante Vespera tome el Sello Hundido! ¡Reúnanse en Puerto Tormenta y avancemos al templo!',
        pt: 'Não podemos deixar a Almirante Vespera tomar o Selo Submerso! Reúnam-se em Porto Tempestade e avancemos ao templo!',
      },
    },
    {
      speaker: 'Wren',
      portraitUrl: './portraits/wren.jpg',
      text: {
        en: 'The Sunken Seal is the first of three. Lose the harbor, and we lose the Seal with it.',
        es: 'El Sello Hundido es el primero de tres. Si perdemos el puerto, perdemos el Sello con él.',
        pt: 'O Selo Submerso é o primeiro de três. Se perdermos o porto, perdemos o Selo junto.',
      },
    },
  ],
  3: [
    {
      speaker: 'Elder Aldric',
      portraitUrl: './portraits/sage.jpg',
      text: {
        en: 'Beyond these sun-baked mesas lies Ironhold’s main supply road through the Redrock Canyons. Our strongest tests lie ahead!',
        es: 'Tras estas mesetas abrasadoras corre la ruta de suministros de Ironhold por los Cañones Rojos. ¡Nuestras pruebas más duras nos aguardan!',
        pt: 'Além destes planaltos escaldantes corre a rota de suprimentos de Ironhold pelos Desfiladeiros Rubros. Nossos maiores desafios nos aguardam!',
      },
    },
    {
      speaker: 'Wren',
      portraitUrl: './portraits/wren.jpg',
      text: {
        en: 'The second Seal is past this supply road. If Garrick’s gate holds, that army reaches Malakor intact.',
        es: 'El segundo Sello está más allá de esta ruta. Si la puerta de Garrick resiste, ese ejército llega intacto ante Malakor.',
        pt: 'O segundo Selo fica além desta rota. Se o portão de Garrick resistir, esse exército chega inteiro até Malakor.',
      },
    },
  ],
  4: [
    {
      speaker: 'Kaelen',
      portraitUrl: './portraits/kaelen.jpg',
      text: {
        en: 'Snow is already whipping across Frostpeak Pass — somewhere up in these frozen peaks lies High Artificer Kael’s golem foundry.',
        es: 'La nieve ya azota el Paso de Cumbre Helada — allá arriba en estas cumbres se oculta la fundición de gólems del Alto Artífice Kael.',
        pt: 'A neve já açoita o Passo do Pico Gelado — lá no alto destes picos fica a fundição de golens do Alto Artífice Kael.',
      },
    },
    {
      speaker: 'Mona',
      portraitUrl: './portraits/mona.jpg',
      text: {
        en: 'Good thing I brought Blaze magic! Let’s warm up those icy ridges and see who’s waiting at Frostpeak Pass!',
        es: '¡Qué suerte que traje magia de Llamarada! ¡Calentemos esas crestas heladas y veamos quién espera en el paso!',
        pt: 'Ainda bem que trouxe magia de Chama! Vamos aquecer essas cristas geladas e ver quem nos espera no passo!',
      },
    },
    {
      speaker: 'Warden Garrick',
      portraitUrl: './portraits/garrick.jpg',
      text: {
        en: 'Malakor’s orders in this snow are no longer orders I will follow. If he turns those weapons on a village, he will find my shield in front of it.',
        es: 'Las órdenes de Malakor en esta nieve ya no son órdenes que yo siga. Si vuelve esas armas contra una aldea, encontrará mi escudo delante.',
        pt: 'As ordens de Malakor nesta neve já não são ordens que eu siga. Se ele virar essas armas contra uma vila, encontrará meu escudo na frente.',
      },
    },
  ],
  5: [
    {
      speaker: 'Warden Garrick',
      portraitUrl: './portraits/garrick.jpg',
      text: {
        en: 'The sky burns crimson above Malakor’s Obsidian Citadel. Every mile we marched has led to these volcanic gates.',
        es: 'El cielo arde carmesí sobre la Ciudadela de Obsidiana de Malakor. Cada paso que dimos nos trajo hasta estas puertas volcánicas.',
        pt: 'O céu arde em carmesim sobre a Cidadela de Obsidiana de Malakor. Cada passo que demos nos trouxe até estes portões vulcânicos.',
      },
    },
    {
      speaker: 'Kaelen',
      portraitUrl: './portraits/kaelen.jpg',
      text: {
        en: 'All eleven heroes together — let’s cross the Ashfall Wastes and end High Regent Malakor’s reign once and for all!',
        es: '¡Los once héroes juntos — crucemos los Yermos de Ceniza y pongamos fin al reinado de Malakor!',
        pt: 'Todos os onze heróis juntos — vamos cruzar os Ermos de Cinza e encerrar o reinado de Malakor de uma vez por todas!',
      },
    },
    {
      speaker: 'Elder Aldric',
      portraitUrl: './portraits/sage.jpg',
      text: {
        en: 'The Obsidian Seal is the last of the three, and Malakor has held it since this company was formed. End his reign before he turns it on Solaria.',
        es: 'El Sello de Obsidiana es el último de los tres, y Malakor lo ha tenido desde que se formó esta compañía. Acaba su reinado antes de que lo vuelva contra Solaria.',
        pt: 'O Selo de Obsidiana é o último dos três, e Malakor o guarda desde que esta companhia se formou. Encerre o reinado dele antes que o volte contra Solaria.',
      },
    },
  ],
};

export function getPrologueOpeningLines(lang: LanguageId): StoryLine[] {
  return PROLOGUE_OPENING.map((l) => ({
    speaker: l.speaker,
    portraitUrl: l.portraitUrl,
    text: l.text[lang],
  }));
}

export function getPrologueSisterChat(heroId: ChroniclesHeroId, lang: LanguageId): StoryLine | null {
  const entry = PROLOGUE_SISTER_CHATS[heroId];
  if (!entry) return null;
  return {
    speaker: entry.speaker,
    portraitUrl: entry.portraitUrl,
    text: entry.text[lang],
  };
}

export function getPrologueAlarmLines(lang: LanguageId): StoryLine[] {
  return PROLOGUE_ALARM_SCENE.map((l) => ({
    speaker: l.speaker,
    portraitUrl: l.portraitUrl,
    text: l.text[lang],
  }));
}

export function getActInterludeLines(act: number, lang: LanguageId): StoryLine[] {
  if (act <= 1 || !(act in ACT_INTERLUDES)) return [];
  return ACT_INTERLUDES[act as 2 | 3 | 4 | 5].map((l) => ({
    speaker: l.speaker,
    portraitUrl: l.portraitUrl,
    text: l.text[lang],
  }));
}

const TOWN_CHATTER: Partial<
  Record<
    ChroniclesHeroId,
    {
      speaker: string;
      portraitUrl: string;
      byAct: Partial<Record<1 | 2 | 3 | 4 | 5, LocText>>;
      fallback: LocText;
    }
  >
> = {
  wren: {
    speaker: 'Wren',
    portraitUrl: './portraits/wren.jpg',
    byAct: {
      1: {
        en: 'Dawnbridge was only the opening skirmish, Kaelen. Keep the squad close — we’ll drive Ironhold clean out of the heartland!',
        es: 'Puente del Alba fue solo el comienzo, Kaelen. Mantén unido al escuadrón — ¡expulsaremos a Ironhold del corazón del reino!',
        pt: 'A Ponte da Aurora foi só o começo, Kaelen. Mantenha o esquadrão unido — vamos expulsar Ironhold do coração do reino!',
      },
      5: {
        en: 'We’ve come so far together, Kaelen. One last push into the Obsidian Citadel and Solaria will know peace again.',
        es: 'Hemos llegado muy lejos juntos, Kaelen. Un último empujón a la Ciudadela de Obsidiana y Solaria conocerá la paz.',
        pt: 'Chegamos tão longe juntos, Kaelen. Um último avanço à Cidadela de Obsidiana e Solaria conhecerá a paz.',
      },
    },
    fallback: {
      en: 'My shield stands beside yours, Kaelen. Whenever you’re ready to march, head to the War Tent!',
      es: 'Mi escudo está a tu lado, Kaelen. Cuando estés listo para marchar, ¡vamos a la Tienda de Guerra!',
      pt: 'Meu escudo está ao seu lado, Kaelen. Quando estiver pronto para marchar, vamos à Tenda de Guerra!',
    },
  },
  tilly: {
    speaker: 'Tilly',
    portraitUrl: './portraits/tilly.jpg',
    byAct: {
      1: {
        en: 'Did you see Thunderhoof clear that bridge?! Point us at Timbermill Square next — those raiders won’t know what hit them!',
        es: '¡¿Viste cómo cruzó Trueno ese puente?! ¡Apúntanos a Timbermill ahora — no sabrán qué los golpeó!',
        pt: 'Viu como o Trovão atravessou aquela ponte?! Aponte para Timbermill agora — eles nem vão ver o que os atingiu!',
      },
      3: {
        en: 'Wide desert mesas! Finally enough open ground for a proper cavalry charge!',
        es: '¡Amplias mesetas del desierto! ¡Por fin espacio suficiente para una carga de caballería de verdad!',
        pt: 'Planaltos amplos do deserto! Finalmente espaço de sobra para uma carga de cavalaria de verdade!',
      },
    },
    fallback: {
      en: 'Thunderhoof is rested and my lance is gleaming! Say the word and I’ll lead the charge!',
      es: '¡Trueno descansó y mi lanza brilla! ¡Di la palabra y lidero la carga!',
      pt: 'Trovão descansou e minha lança brilha! Dê a ordem e eu lidero a investida!',
    },
  },
  mona: {
    speaker: 'Mona',
    portraitUrl: './portraits/mona.jpg',
    byAct: {
      1: {
        en: 'My Blaze crystal is practically humming! Whenever Ironhold lines up their heavy armor, leave them to me!',
        es: '¡Mi cristal de Llamarada casi vibra solo! ¡Cuando Ironhold forme con armadura pesada, déjamelos a mí!',
        pt: 'Meu cristal de Chama está quase vibrando sozinho! Quando Ironhold alinhar armaduras pesadas, deixe comigo!',
      },
      4: {
        en: 'Brrr… good thing I brought fire magic to Frostpeak! Anyone need their boots warmed up?',
        es: 'Brrr… ¡qué suerte que traje magia de fuego a Cumbre Helada! ¿Alguien quiere calentarse las botas?',
        pt: 'Brrr… ainda bem que trouxe magia de fogo ao Pico Gelado! Alguém quer aquecer as botas?',
      },
    },
    fallback: {
      en: 'I’ve been sketching new spell patterns by the fire. Just keep the frontliners busy while I line up the shot!',
      es: 'Estuve trazando nuevos patrones mágicos junto al fuego. ¡Mantén ocupada la vanguardia mientras apunto!',
      pt: 'Estive testando novos padrões mágicos perto do fogo. Só mantenha a vanguarda ocupada enquanto miro!',
    },
  },
  percy: {
    speaker: 'Percy',
    portraitUrl: './portraits/percy.jpg',
    byAct: {
      1: {
        en: 'Just finished a quick sweep over the treeline — Ironhold’s scouts are regrouping near Timbermill. Say when and we’ll swoop in!',
        es: 'Acabo de sobrevolar los árboles — los exploradores de Ironhold se reagrupan cerca de Timbermill. ¡Di cuándo y atacamos!',
        pt: 'Acabei de sobrevoar as árvores — os batedores de Ironhold estão se reagrupando perto de Timbermill. É só dar o sinal!',
      },
      2: {
        en: 'Sea wind feels amazing on the wings! I spotted Vespera’s banners all along the harbor docks.',
        es: '¡La brisa marina se siente genial en las alas! Vi los estandartes de Vespera por todos los muelles.',
        pt: 'A brisa do mar é ótima nas asas! Avistei os estandartes de Vespera por todas as docas do porto.',
      },
    },
    fallback: {
      en: 'No wall or river can slow us down from the skies. I’ve got your flank covered, Kaelen!',
      es: 'Ningún muro ni río puede frenarnos desde el cielo. ¡Cubro tu flanco, Kaelen!',
      pt: 'Nenhuma muralha ou rio nos para nos céus. Estou cobrindo seu flanco, Kaelen!',
    },
  },
  sera: {
    speaker: 'Sera',
    portraitUrl: './portraits/sera.jpg',
    byAct: {},
    fallback: {
      en: 'Everyone looks in good spirits today! Don’t hesitate to push forward — my staff and prayers will keep the company standing.',
      es: '¡Todos se ven con gran ánimo hoy! Avancen sin miedo — mi bastón y mis plegarias mantendrán en pie a la compañía.',
      pt: 'Todos parecem animados hoje! Avancem sem medo — meu cajado e minhas preces manterão a companhia de pé.',
    },
  },
  rowan: {
    speaker: 'Rowan',
    portraitUrl: './portraits/rowan.jpg',
    byAct: {},
    fallback: {
      en: 'Fletched a fresh quiver of arrows by the campfire. If any enemy wyverns show their wings, they’re mine.',
      es: 'Preparé un carcaj nuevo junto al fuego. Si algún guiverno enemigo asoma las alas, es mío.',
      pt: 'Preparei uma aljava nova perto da fogueira. Se algum wyvern inimigo aparecer, é meu.',
    },
  },
  bram: {
    speaker: 'Bram',
    portraitUrl: './portraits/bram.jpg',
    byAct: {},
    fallback: {
      en: 'Haha! Nothing beats a warm fire after a good scrap! Just point this battleaxe at the biggest tin-can on the next field!',
      es: '¡Jaja! ¡Nada supera una buena fogata tras un combate! ¡Solo señala al enemigo más acorazado del próximo campo!',
      pt: 'Haha! Nada supera uma boa fogueira depois da luta! Só aponte este machado para o maior blindado da próxima batalha!',
    },
  },
  aldric: {
    speaker: 'Elder Aldric',
    portraitUrl: './portraits/sage.jpg',
    byAct: {},
    fallback: {
      en: 'Wisdom and patience win long campaigns, young Kaelen. Never forget to rest at the shrines and rally beside your allies.',
      es: 'La sabiduría y la paciencia ganan las campañas largas, joven Kaelen. Mantengan la unidad en cada batalla.',
      pt: 'Sabedoria e paciência vencem longas campanhas, jovem Kaelen. Mantenham a união em cada batalha.',
    },
  },
  lyra: {
    speaker: 'Lyra',
    portraitUrl: './portraits/lyra.jpg',
    byAct: {},
    fallback: {
      en: 'My blade is honed and chilled to perfection. Travelling with the Dawnblade Company is far warmer than watching the pass alone.',
      es: 'Mi estoque está afilado y helado a la perfección. Viajar con la Compañía del Alba es mucho más cálido que vigilar el paso sola.',
      pt: 'Meu florete está afiado e gélido à perfeição. Viajar com a Companhia da Aurora é bem mais caloroso do que vigiar o passo sozinha.',
    },
  },
  garrick: {
    speaker: 'Warden Garrick',
    portraitUrl: './portraits/garrick.jpg',
    byAct: {},
    fallback: {
      en: 'An old soldier couldn’t ask for finer company. Wherever our enemies stand, my hammer and shield are yours.',
      es: 'Un viejo soldado no podría pedir mejor compañía. Donde estén nuestros enemigos, mi martillo y escudo son tuyos.',
      pt: 'Um velho soldado não poderia pedir companhia melhor. Onde estiverem nossos inimigos, meu martelo e escudo são seus.',
    },
  },
  vespera: {
    speaker: 'Admiral Vespera',
    portraitUrl: './portraits/vespera.jpg',
    byAct: {},
    fallback: {
      en: 'Thalassor’s storms are ancient, Kaelen — but together with Elder Aldric, my lightning will tear through his tide.',
      es: 'Las tormentas de Thalassor son antiguas, Kaelen — pero junto a Aldric, mi rayo rasgará su marea.',
      pt: 'As tempestades de Thalassor são antigas, Kaelen — mas junto a Aldric, meu raio rasgará sua maré.',
    },
  },
  corvus: {
    speaker: 'Captain Corvus',
    portraitUrl: './portraits/corvus.jpg',
    byAct: {},
    fallback: {
      en: 'Give me open water and a sharp cutlass — I’ll flank straight through the reef channels while you hold the center!',
      es: 'Dame agua abierta y un sable afilado — ¡flanquearé por los canales mientras ustedes sostienen el centro!',
      pt: 'Dê-me mar aberto e um sabre afiado — flanquearei pelos canais enquanto vocês seguram o centro!',
    },
  },
  naya: {
    speaker: 'Sister Naya',
    portraitUrl: './portraits/naya.jpg',
    byAct: {},
    fallback: {
      en: 'Calm waters run deepest. Whether you need a swift strike or a healing breath, I stand ready.',
      es: 'Las aguas tranquilas son las más profundas. Ya necesites un golpe veloz o sanación, estoy lista.',
      pt: 'Águas calmas são as mais profundas. Seja para um golpe veloz ou cura, estou pronta.',
    },
  },
  drakon: {
    speaker: 'Sir Drakon',
    portraitUrl: './portraits/drakon.jpg',
    byAct: {},
    fallback: {
      en: 'A thousand years of slumber, broken to fly beside the Dawnblade! The skies belong to Solaria once more.',
      es: '¡Mil años de sueño rotos para volar junto al Alba! Los cielos pertenecen a Solaria una vez más.',
      pt: 'Mil anos de sono rompidos para voar ao lado da Aurora! Os céus pertencem a Solaria novamente.',
    },
  },
  solaris: {
    speaker: 'Oracle Aurelia',
    portraitUrl: './portraits/solaris.jpg',
    byAct: {},
    fallback: {
      en: 'The light of the First Dawn shines brightest in mortal hearts. When we face Thalassor again, his eclipse will break.',
      es: 'La luz del Primer Alba brilla más en corazones mortales. Cuando enfrentemos a Thalassor de nuevo, su eclipse caerá.',
      pt: 'A luz da Primeira Aurora brilha mais em corações mortais. Quando enfrentarmos Thalassor novamente, seu eclipse cairá.',
    },
  },
  valen: {
    speaker: 'Bastion Valen',
    portraitUrl: './portraits/valen.jpg',
    byAct: {},
    fallback: {
      en: 'SUN-FORGED ARMOR AT 100%. POINT THIS SHIELD TOWARD THE ECLIPSE CITADEL, COMMANDER.',
      es: 'ARMADURA SOLAR AL 100%. APUNTA ESTE ESCUDO HACIA LA CIUDADELA DEL ECLIPSE, COMANDANTE.',
      pt: 'ARMADURA SOLAR EM 100%. APONTE ESTE ESCUDO PARA A CIDADELA DO ECLIPSE, COMANDANTE.',
    },
  },
};

export function getHeroTownDialogue(
  heroId: ChroniclesHeroId,
  act: number,
  lang: LanguageId
): StoryLine | null {
  const entry = TOWN_CHATTER[heroId];
  if (!entry) return null;
  const line = entry.byAct[act as 1 | 2 | 3 | 4 | 5] ?? entry.fallback;
  return {
    speaker: entry.speaker,
    portraitUrl: entry.portraitUrl,
    text: line[lang],
  };
}
