/* ═══════════════════════════════════════════════════════════════════
   1 · RECURSOS — único lugar que hay que tocar para cambiar fotos, vídeo o enlaces.
   Cada `src` admite "#id" (imagen incluida al final de este archivo) o una URL https.
   ═══════════════════════════════════════════════════════════════════ */
const RECURSOS = {
  fotos: {
    fachada:  { src: '#p_facade',    w: 1119, h: 1405 },
    pared:    { src: '#p_wall',      w: 1448, h: 1086 },
    sala:     { src: '#p_room',      w: 1448, h: 1086 },
    maniqui:  { src: '#p_mannequin', w: 1448, h: 1086 },
    perchas:  { src: '#p_hangers',   w: 1448, h: 1086 },
    bolsa:    { src: '#p_bag',       w: 1200, h: 1600 },
    atardecer:{ src: '#p_sunset',    w: 900,  h: 1600 },
    cala:     { src: '#t_shop',      w: 1400, h: 1344 },
    playa1:   { src: '#h_1', w: 1600, h: 1000 },
    playa2:   { src: '#h_2', w: 1600, h: 1000 },
    vuelo1:   { src: '#f_1', w: 1600, h: 1000 },
    vuelo2:   { src: '#f_2', w: 1600, h: 1000 },
    vuelo3:   { src: '#f_3', w: 1600, h: 1000 }
  },
  /* Encuadres: [foto, x, y, ancho, alto] en píxeles de la foto original. */
  encuadres: {
    bolsa:     ['bolsa',   0, 505, 890, 600],
    flecos:    ['pared',   170, 300, 545, 400],
    fachada:   ['fachada', 0, 60, 1119, 830],
    vestido:   ['pared',   905, 305, 262, 600],
    blanco:    ['pared',   738, 330, 205, 510],
    bikini:    ['maniqui', 545, 60, 385, 595],
    pareo:     ['fachada', 8, 562, 218, 196],
    clutch:    ['maniqui', 838, 448, 240, 212],
    joyas:     ['maniqui', 0, 752, 212, 334],
    gafas:     ['sala',    498, 512, 192, 290],
    colgadores:['perchas', 640, 0, 808, 520],
    entrada:   ['fachada', 545, 425, 440, 370],
    collares:  ['sala',    60, 170, 235, 355],
    ventana:   ['sala',    545, 235, 380, 400],
    puerta:    ['maniqui', 0, 0, 505, 640],
    maderas:   ['maniqui', 500, 762, 745, 324],
    barca:     ['pared',   1105, 150, 215, 725],
    ojo:       ['pared',   742, 70, 235, 250],
    guirnalda: ['fachada', 178, 492, 428, 385],
    espejo:    ['sala',    1035, 195, 413, 700],
    verde:     ['pared',   236, 0, 268, 226]
  },
  /* Vídeo real de Es Vedrà desde Cala d'Hort (licencia Pexels). Se carga solo con permiso del visitante. */
  video: {
    movil:      'https://videos.pexels.com/video-files/35772032/15166094_720_1280_25fps.mp4',
    escritorio: 'https://videos.pexels.com/video-files/35772032/15166094_720_1280_25fps.mp4'
  },
  enlaces: {
    instagram: 'https://www.instagram.com/boutique_azibi_ibiza',
    mapa: 'https://maps.app.goo.gl/Wgn75B2HQYYqP8fA6'
  },
  /* Rellenar solo con datos confirmados por la propietaria: aparecerán en «Visita». */
  contacto: { telefono: '', email: '' }
};

const LOOKBOOK = [
  { id: 'vestido',    k: 'vestidos',  w: 25, wm: 62, y: 0 },
  { id: 'colgadores', k: 'coleccion', w: 41, wm: 82, y: 5 },
  { id: 'bikini',     k: 'playa',     w: 27, wm: 66, y: 1 },
  { id: 'blanco',     k: 'ibicenca',  w: 19, wm: 54, y: 3 },
  { id: 'clutch',     k: 'bolsos',    w: 23, wm: 66, y: 9 },
  { id: 'joyas',      k: 'joyeria',   w: 19, wm: 52, y: 2 },
  { id: 'pareo',      k: 'pareos',    w: 20, wm: 60, y: 10 },
  { id: 'gafas',      k: 'gafas',     w: 20, wm: 54, y: 0 }
];
const DIARIO = ['guirnalda','ojo','puerta','collares','maderas','verde','ventana','barca','entrada','espejo'];


/* ═══════════════════════════════════════════════════════════════════
   2 · TRADUCCIONES — es, ca-x-eivissa (eivissenc), en, de.
   El eivissenc es una primera versión: debe revisarla una persona nativa.
   ═══════════════════════════════════════════════════════════════════ */
const TEXTOS = {
es: {
  "vuelo.nocheOn": "Ver de noche",
  "vuelo.nocheOff": "Ver de día",
  "cielo.titulo": "Por dónde cae hoy el sol",
  "cielo.texto": "El horizonte que se ve desde la puerta de la tienda, con su relieve real. Elige un día o arrastra el cielo.",
  "cielo.dia": "Día",
  "cielo.hora": "Hora",
  "cielo.hoy": "Hoy",
  "cielo.invierno": "Solsticio de invierno",
  "cielo.equi": "Equinoccio",
  "cielo.verano": "Solsticio de verano",
  "cielo.ver": "Ver la puesta",
  "cielo.f1": "Puesta de sol",
  "cielo.f2": "Luna de esa noche",
  "cielo.f3": "A la derecha de Es Vedrà",
  "cielo.tierra": "Ese día el sol se esconde tras la costa a las {h}, antes de llegar al mar.",
  "cielo.mar": "Ese día el sol se hunde directamente en el mar.",
  "cielo.nota": "Cálculo astronómico aproximado. Las nubes no las podemos prometer.",
  "cielo.fases": ["Nueva","Creciente","Creciente","Llena","Menguante","Menguante"],
  "tanit.t1": "La gran diosa de la Ibiza púnica. La leyenda que la une a Es Vedrà es moderna; su culto en la isla, muy antiguo.",
  "tanit.h2": "La luna, la fertilidad, los muertos",
  "tanit.t2": "Con todo ello la relacionan quienes la han estudiado.",
  "tanit.fase": "La luna de hoy: {f}, iluminada al {n} %.",
  "tanit.h3": "Un triángulo, una barra y un disco",
  "tanit.t3": "Su signo aparece en estelas púnicas de todo el Mediterráneo occidental. Qué representa se sigue discutiendo.",
  "tanit.h4": "Una cueva, 1907",
  "tanit.t4": "Es Culleram, al norte de la isla, guardaba más de seiscientas figuras de barro enteras. La mayoría tiene forma de campana; algunas conservan pan de oro.",
  "tanit.nota": "Interpretación gráfica, no una reproducción.",
  "tanit.girar": "Arrastra para girar la pieza",
  "tanit.g1": "el disco",
  "tanit.g2": "la barra",
  "tanit.g3": "el triángulo",
  "_": {"lang":"es","corto":"Es","nombre":"Español","og":"es_ES"},
  "meta.titulo": "aZIBI — Boutique en Cala d'Hort, Ibiza",
  "meta.desc": "Boutique de moda ibicenca, ropa de playa y complementos en Cala d'Hort, frente a Es Vedrà. Sobrevuela el islote, llega a la playa y entra en la tienda.",
  "saltarContenido": "Ir al contenido",
  "irInicio": "aZIBI, volver al inicio",
  "menu": "Menú",
  "cerrar": "Cerrar",
  "navPrincipal": "Principal",
  "idioma": "Idioma",
  "anterior": "Anterior",
  "siguiente": "Siguiente",
  "arrastra": "Arrastra",
  "nav.historia": "Historia",
  "nav.coleccion": "Colección",
  "nav.diario": "Diario",
  "nav.visita": "Visita",
  "vuelo.region": "Vuelo sobre Es Vedrà hasta la boutique",
  "vuelo.lugar": "Cala d'Hort, Ibiza",
  "vuelo.pista": "Desliza para volar",
  "vuelo.saltar": "Saltar el vuelo",
  "vuelo.sonidoOn": "Activar sonido",
  "vuelo.sonidoOff": "Quitar sonido",
  "vuelo.sobreMar": "{n} m sobre el mar",
  "vuelo.puerta": "En la puerta",
  "vuelo.dentro": "Dentro de la boutique",
  "vuelo.vedra": "382 metros de roca que salen del mar, frente a la playa.",
  "vuelo.costa": "Y al otro lado del agua, una cala.",
  "vuelo.cala": "En el centro de la playa, justo encima de las casetas de los pescadores.",
  "vuelo.pasa": "Adelante",
  "vuelo.origen": "Todo empezó con unos kimonos cosidos con viejos saris de seda y enseñados a los amigos sobre la arena.",
  "vuelo.prendas": "Prendas ligeras, para ir de la arena a la noche.",
  "vuelo.complementos": "Baño, bolsos y joyas entre puertas talladas.",
  "vuelo.perchas": "Y lo mejor: pasar las perchas sin prisa.",
  "historia.titulo": "Cuatro postes de bambú y un brocado indio",
  "coleccion.titulo": "De la arena a la noche",
  "coleccion.region": "La colección",
  "coleccion.texto": "Fotografiada en la tienda, tal como cuelga. Para tocarla y probársela hay que venir a Cala d'Hort.",
  "prendas": {"vestidos":["Vestidos","Turquesa hasta los pies"],"coleccion":["Las perchas","Todos los colores del verano"],"playa":["Ropa de playa","Bikini estampado, atado al cuello"],"ibicenca":["Moda ibicenca","Blanco, capas y volantes"],"bolsos":["Bolsos","Bordado de colores, con un ojo en el centro"],"joyeria":["Joyería","Pendientes sobre fondo azul"],"pareos":["Pareos","Tendidos al sol, junto a la entrada"],"gafas":["Gafas de sol","En su estante blanco"],"sandalias":["Sandalias",""]},
  "diario.titulo": "Diario de la cala",
  "diario.texto": "Una hoja por día, con el sol y la luna que tocan en Cala d'Hort.",
  "fotos": {"bolsa":"Bolsa de papel azul de la boutique con Es Vedrà dibujado en dorado","flecos":"Chaquetas estampadas con flecos colgadas en un armario de madera blanca","fachada":"Fachada de la boutique con percheros de ropa bajo el toldo","vestido":"Vestido largo turquesa colgado ante una pared de cañas","blanco":"Ropa blanca colgada en la tienda","bikini":"Maniquí con bikini estampado de colores","pareo":"Telas tendidas junto a la entrada","clutch":"Bolso de mano bordado con un ojo en el centro","joyas":"Pendientes y pulseras en una vitrina azul","gafas":"Estante blanco con gafas de sol","colgadores":"Filas de camisas y túnicas de colores en perchas negras","entrada":"La entrada, con su farolillo rosa","collares":"Collares colgados junto a la ventana","ventana":"Una prenda azul a contraluz","puerta":"Puerta tallada en madera y oro","maderas":"Prendas blancas en perchas de madera","barca":"Una estantería con forma de barca","ojo":"Un ojo azul sobre las cañas","guirnalda":"Guirnaldas de conchas al sol","espejo":"El espejo y los vestidos","verde":"Bañador verde y gafas de sol"},
  "alt.cartel": "Es Vedrà, es Vedranell y la costa de Ibiza desde el aire",
  "alt.atardecer": "Es Vedrà y es Vedranell al atardecer",
  "alt.cala": "Vista aérea de la playa de Cala d'Hort",
  "fija": ["Es Vedrà: 382 metros de roca que salen del mar.","Al otro lado del agua, una cala.","Cala d'Hort. La boutique está en el centro de la playa.","Adelante.","Prendas ligeras, para ir de la arena a la noche."],
  "visita.titulo": "Ven a vernos",
  "visita.texto": "La boutique está en el centro de la playa, frente a Es Vedrà.",
  "visita.isla": "Ibiza",
  "visita.llegar": "Cómo llegar",
  "visita.horario": "Último horario publicado en su Instagram (octubre de 2026): cada día de 12:00 a 20:00.",
  "visita.temporada": "La boutique abre por temporada. Antes de venir, mira Instagram.",
  "visor.region": "Fotografía ampliada",
  "visor.entera": "Ver la foto entera",
  "visor.detalle": "Volver al detalle",
  "creditos": "Relieve y ortofotografía:",
  "creditos2": "con luz recalculada",
  "creditos3": "Vídeo de Es Vedrà: Pexels",
  "legal.privacidad": "Privacidad",
  "legal.aviso": "Aviso legal",
  "legal.privacidadTexto": ["Esta página no instala cookies propias ni usa herramientas de analítica o publicidad.","Guarda en tu navegador dos preferencias: el idioma que eliges y, si lo aceptas, el permiso para cargar el vídeo.","El vídeo de Es Vedrà está alojado en Pexels. Solo se carga si lo pides, y Pexels puede usar cookies técnicas.","La postal se dibuja en tu dispositivo. Solo sale de él si tú la compartes.","Los enlaces a Instagram y Google Maps abren sus propias webs, con sus propias condiciones.","La identidad y el contacto del responsable del tratamiento están pendientes de que los facilite la propietaria."],
  "legal.avisoTexto": ["Los datos del titular de esta web (nombre o razón social, NIF, domicilio y contacto) están pendientes de que los facilite la propietaria.","Las fotografías de la boutique pertenecen a su propietaria.","El relieve y la ortofotografía del vuelo son del Instituto Geográfico Nacional y del SCNE, con licencia CC BY 4.0; la iluminación se ha recalculado. La planta de algunos edificios procede de OpenStreetMap (ODbL); sus alturas son aproximadas."],
  "legal.olvidar": "Retirar el permiso del vídeo",
  "legal.olvidado": "Permiso retirado",
  "nav.cielo": "El sol",
  "historia.hoy": "La boutique, hoy",
  "historia.recreacion": "Recreación, no la foto original",
  "historia.nota": "Recreación en 3D a partir de la historia que ha publicado la propia boutique.",
  "historia.pasos": [["Años setenta","Una pareja joven llegada de América alquila una casa en la colina, sobre la playa, y cose kimonos con viejos saris de seda. Los vende una vez por semana en el mercadillo hippy, al otro lado de la isla."],["Los primeros pases","La gente de los barcos y los vecinos piden verlos. Se suman amigos con joyas de plata, bikinis y prendas únicas."],["Hacía falta sombra","Cuatro postes de bambú en una esquina de la playa y, tendido entre ellos, un tapiz indio de brocado."],["El primer puesto","Alfombras de Afganistán y esteras de paja contra la arena. Un espejo viejo con marco de bambú. Y un armario hecho con una caja de embarque, lleno toda la temporada."],["1979","De ese año es una fotografía que ha publicado la boutique: el puesto original, sobre la arena."],["Con permiso","Llegan las licencias, y el puesto pasa a ser una tienda de verdad, de bambú y cristal."],["1989","Desde entonces está donde la encontrarás hoy: en el centro de la playa, justo encima de las casetas de los pescadores."]],
  "coleccion.pista": "Aparta la tela",
  "coleccion.mas": "En la tienda hay más. También sandalias.",
  "diario.arranca": "Arrancar la hoja",
  "diario.hoy": "Volver a hoy",
  "diario.insta": "El día a día de la tienda, en Instagram:",
  "dia.sale": "Sale a las {h}",
  "dia.pone": "Se pone a las {h}",
  "dia.luz": "{h} h {m} min de luz",
  "dia.mas": "{n} minuto{s} más que ayer",
  "dia.menos": "{n} minuto{s} menos que ayer",
  "dia.igual": "Como ayer",
  "dia.plural": "s",
  "dia.voz": "{f}. El sol sale a las {a} y se pone a las {b}. Luna: {l}.",
  "cielo.postal": "Enviarla como postal",
  "cielo.guardar": "Guardarla en mi calendario",
  "cielo.video": "Verla en vídeo",
  "cielo.evento": "Puesta de sol en Cala d'Hort",
  "postal.titulo": "Postal desde Cala d'Hort",
  "postal.texto": "Escribe algo, si quieres",
  "postal.compartir": "Compartir",
  "postal.guardar": "Guardar la imagen",
  "postal.sol": "Puesta de sol a las {h}",
  "video.nota": "El vídeo está alojado en Pexels, que puede usar cookies técnicas.",
  "video.cargar": "Cargar el vídeo",
  "video.cargando": "Cargando el vídeo…",
  "video.error": "El vídeo no se ha podido cargar. Inténtalo de nuevo.",
  "visita.mapa": "Es Vedrà y Cala d'Hort en curvas de nivel, cada 20 metros. Relieve real del IGN."
},
eivi: {
  "vuelo.nocheOn": "Mira-ho de nit",
  "vuelo.nocheOff": "Mira-ho de dia",
  "cielo.titulo": "Per on cau avui es sol",
  "cielo.texto": "S'horitzó que se veu des de sa porta de sa botiga, amb es seu relleu real. Tria un dia o arrossega es cel.",
  "cielo.dia": "Dia",
  "cielo.hora": "Hora",
  "cielo.hoy": "Avui",
  "cielo.invierno": "Solstici d'hivern",
  "cielo.equi": "Equinocci",
  "cielo.verano": "Solstici d'estiu",
  "cielo.ver": "Mira sa posta",
  "cielo.f1": "Posta de sol",
  "cielo.f2": "Lluna d'aquella nit",
  "cielo.f3": "A sa dreta des Vedrà",
  "cielo.tierra": "Aquell dia es sol s'amaga darrere sa costa a les {h}, abans d'arribar a la mar.",
  "cielo.mar": "Aquell dia es sol s'enfonsa directament dins la mar.",
  "cielo.nota": "Càlcul astronòmic aproximat. Es núvols no los podem prometre.",
  "cielo.fases": ["Nova","Creixent","Creixent","Plena","Minvant","Minvant"],
  "tanit.t1": "Sa gran deessa de s'Eivissa púnica. Sa llegenda que l'uneix amb es Vedrà és moderna; es seu culte a s'illa, molt antic.",
  "tanit.h2": "Sa lluna, sa fertilitat, es morts",
  "tanit.t2": "Amb tot això la relacionen es qui l'han estudiada.",
  "tanit.fase": "Sa lluna d'avui: {f}, il·luminada en un {n} %.",
  "tanit.h3": "Un triangle, una barra i un disc",
  "tanit.t3": "Es seu signe surt a esteles púniques de tot es Mediterrani occidental. Què representa encara se discuteix.",
  "tanit.h4": "Una cova, 1907",
  "tanit.t4": "Es Culleram, as nord de s'illa, guardava més de sis-centes figures de fang senceres. Sa majoria té forma de campana; algunes conserven pa d'or.",
  "tanit.nota": "Interpretació gràfica, no una reproducció.",
  "tanit.girar": "Arrossega per girar sa peça",
  "tanit.g1": "es disc",
  "tanit.g2": "sa barra",
  "tanit.g3": "es triangle",
  "_": {"lang":"ca-x-eivissa","corto":"Eiv","nombre":"Eivissenc","og":"ca_ES"},
  "meta.titulo": "aZIBI — Botiga a Cala d'Hort, Eivissa",
  "meta.desc": "Botiga de moda eivissenca, roba de platja i complements a Cala d'Hort, davant es Vedrà. Vola damunt s'illot, arriba a sa platja i entra dins sa botiga.",
  "saltarContenido": "Vés an es contingut",
  "irInicio": "aZIBI, torna an es començament",
  "menu": "Menú",
  "cerrar": "Tanca",
  "navPrincipal": "Principal",
  "idioma": "Llengua",
  "anterior": "Anterior",
  "siguiente": "Següent",
  "arrastra": "Arrossega",
  "nav.historia": "Història",
  "nav.coleccion": "Col·lecció",
  "nav.diario": "Diari",
  "nav.visita": "Visita",
  "vuelo.region": "Vol damunt es Vedrà fins a sa botiga",
  "vuelo.lugar": "Cala d'Hort, Eivissa",
  "vuelo.pista": "Llisca per volar",
  "vuelo.saltar": "Bota es vol",
  "vuelo.sonidoOn": "Posa es so",
  "vuelo.sonidoOff": "Lleva es so",
  "vuelo.sobreMar": "{n} m damunt la mar",
  "vuelo.puerta": "A sa porta",
  "vuelo.dentro": "Dins sa botiga",
  "vuelo.vedra": "382 metres de roca que surten de la mar, davant sa platja.",
  "vuelo.costa": "I a s'altra banda de s'aigua, una cala.",
  "vuelo.cala": "Enmig de sa platja, just damunt ses casetes des pescadors.",
  "vuelo.pasa": "Passau",
  "vuelo.origen": "Tot va començar amb uns quimonos cosits amb saris de seda vells i ensenyats an ets amics damunt s'arena.",
  "vuelo.prendas": "Roba fresca, per anar de s'arena a sa nit.",
  "vuelo.complementos": "Banyadors, bosses i joies entre portes tallades.",
  "vuelo.perchas": "I lo millor: passar ses perxes sense pressa.",
  "historia.titulo": "Quatre pals de bambú i un brocat indi",
  "coleccion.titulo": "De s'arena a sa nit",
  "coleccion.region": "Sa col·lecció",
  "coleccion.texto": "Fotografiada dins sa botiga, tal com penja. Per tocar-la i emprovar-se-la s'ha de venir a Cala d'Hort.",
  "prendas": {"vestidos":["Vestits","Turquesa fins an es peus"],"coleccion":["Ses perxes","Tots es colors de s'estiu"],"playa":["Roba de platja","Biquini estampat, fermat an es coll"],"ibicenca":["Moda eivissenca","Blanc, capes i volants"],"bolsos":["Bosses","Brodat de colors, amb un ull enmig"],"joyeria":["Joieria","Arracades damunt blau"],"pareos":["Pareos","Estesos an es sol, devora s'entrada"],"gafas":["Ulleres de sol","An es seu prestatge blanc"],"sandalias":["Sandàlies",""]},
  "diario.titulo": "Diari de sa cala",
  "diario.texto": "Un full per dia, amb es sol i sa lluna que toquen a Cala d'Hort.",
  "fotos": {"bolsa":"Bossa de paper blava de sa botiga amb es Vedrà dibuixat en daurat","flecos":"Jaquetes estampades amb serrells penjades dins un armari de fusta blanca","fachada":"Façana de sa botiga amb penjadors de roba davall es tendal","vestido":"Vestit llarg turquesa penjat davant una paret de canyes","blanco":"Roba blanca penjada dins sa botiga","bikini":"Maniquí amb biquini estampat de colors","pareo":"Teles esteses devora s'entrada","clutch":"Bossa de mà brodada amb un ull enmig","joyas":"Arracades i polseres dins una vitrina blava","gafas":"Prestatge blanc amb ulleres de sol","colgadores":"Fileres de camises i túniques de colors en perxes negres","entrada":"S'entrada, amb so fanalet rosa","collares":"Collars penjats devora sa finestra","ventana":"Una peça blava a contrallum","puerta":"Porta tallada en fusta i or","maderas":"Roba blanca en perxes de fusta","barca":"Una prestatgeria en forma de barca","ojo":"Un ull blau damunt ses canyes","guirnalda":"Garlandes de petxines an es sol","espejo":"Es mirall i es vestits","verde":"Banyador verd i ulleres de sol"},
  "alt.cartel": "Es Vedrà, es Vedranell i sa costa d'Eivissa des de s'aire",
  "alt.atardecer": "Es Vedrà i es Vedranell quan es pon es sol",
  "alt.cala": "Vista aèria de sa platja de Cala d'Hort",
  "fija": ["Es Vedrà: 382 metres de roca que surten de la mar.","A s'altra banda de s'aigua, una cala.","Cala d'Hort. Sa botiga és enmig de sa platja.","Passau.","Roba fresca, per anar de s'arena a sa nit."],
  "visita.titulo": "Vine a veure-mos",
  "visita.texto": "Sa botiga és enmig de sa platja, davant es Vedrà.",
  "visita.isla": "Eivissa",
  "visita.llegar": "Com arribar-hi",
  "visita.horario": "Darrer horari publicat en es seu Instagram (octubre de 2026): cada dia de 12:00 a 20:00.",
  "visita.temporada": "Sa botiga obri per temporada. Abans de venir, mira Instagram.",
  "visor.region": "Fotografia ampliada",
  "visor.entera": "Mira sa foto sencera",
  "visor.detalle": "Torna an es detall",
  "creditos": "Relleu i ortofotografia:",
  "creditos2": "amb sa llum recalculada",
  "creditos3": "Vídeo d'es Vedrà: Pexels",
  "legal.privacidad": "Privacitat",
  "legal.aviso": "Avís legal",
  "legal.privacidadTexto": ["Aquesta pàgina no instal·la galetes pròpies ni fa servir eines d'analítica o publicitat.","Guarda an es teu navegador dues preferències: sa llengua que tries i, si ho acceptes, es permís per carregar es vídeo.","Es vídeo d’es Vedrà és a Pexels. Només es carrega si ho demanes, i Pexels pot fer servir galetes tècniques.","Sa postal es dibuixa an es teu dispositiu. Només en surt si tu la comparteixes.","Ets enllaços a Instagram i Google Maps obrin ses seues webs, amb ses seues condicions.","Sa identitat i es contacte des responsable des tractament estan pendents que els faciliti sa propietària."],
  "legal.avisoTexto": ["Ses dades des titular d'aquesta web (nom o raó social, NIF, domicili i contacte) estan pendents que les faciliti sa propietària.","Ses fotografies de sa botiga són de sa propietària.","Es relleu i s'ortofotografia des vol són de s'Instituto Geográfico Nacional i des SCNE, amb llicència CC BY 4.0; sa il·luminació s'ha recalculat. Sa planta d'alguns edificis ve d'OpenStreetMap (ODbL); ses altures són aproximades."],
  "legal.olvidar": "Retira es permís des vídeo",
  "legal.olvidado": "Permís retirat",
  "nav.cielo": "Es sol",
  "historia.hoy": "Sa botiga, avui",
  "historia.recreacion": "Recreació, no sa foto original",
  "historia.nota": "Recreació en 3D a partir de sa història que ha publicat sa mateixa botiga.",
  "historia.pasos": [["Anys setanta","Una parella jove vinguda d'Amèrica lloga una casa an es puig, damunt sa platja, i cus quimonos amb saris de seda vells. Els ven un cop per setmana an es mercat hippy, a s'altra banda de s'illa."],["Es primers passis","Sa gent de ses barques i es veïnats demanen de veure-los. S’hi afegeixen amics amb joies de plata, biquinis i peces úniques."],["Feia falta ombra","Quatre pals de bambú an un racó de sa platja i, estès entre ells, un tapís indi de brocat."],["Es primer lloc","Catifes de s'Afganistan i estores de palla contra s'arena. Un mirall vell amb marc de bambú. I un armari fet amb una caixa d'embarcar, ple tota sa temporada."],["1979","D'aquell any és una fotografia que ha publicat sa botiga: es lloc original, damunt s'arena."],["Amb permís","Arriben ses llicències, i aquell lloc passa a ser una botiga de veritat, de bambú i vidre."],["1989","D'ençà d'aquell any és allà on la trobareu avui: enmig de sa platja, just damunt ses casetes des pescadors."]],
  "coleccion.pista": "Aparta sa tela",
  "coleccion.mas": "A sa botiga n'hi ha més. També sandàlies.",
  "diario.arranca": "Arranca es full",
  "diario.hoy": "Torna a avui",
  "diario.insta": "Es dia a dia de sa botiga, a Instagram:",
  "dia.sale": "Surt a les {h}",
  "dia.pone": "Es pon a les {h}",
  "dia.luz": "{h} h {m} min de llum",
  "dia.mas": "{n} minut{s} més que ahir",
  "dia.menos": "{n} minut{s} menys que ahir",
  "dia.igual": "Com ahir",
  "dia.plural": "s",
  "dia.voz": "{f}. Es sol surt a les {a} i es pon a les {b}. Lluna: {l}.",
  "cielo.postal": "Envia-la com a postal",
  "cielo.guardar": "Guarda-la an es meu calendari",
  "cielo.video": "Mira-la en vídeo",
  "cielo.evento": "Posta de sol a Cala d'Hort",
  "postal.titulo": "Postal des de Cala d'Hort",
  "postal.texto": "Escriu alguna cosa, si vols",
  "postal.compartir": "Comparteix",
  "postal.guardar": "Guarda sa imatge",
  "postal.sol": "Posta de sol a les {h}",
  "video.nota": "Es vídeo és a Pexels, que pot fer servir galetes tècniques.",
  "video.cargar": "Carrega es vídeo",
  "video.cargando": "Carregant es vídeo…",
  "video.error": "Es vídeo no s'ha pogut carregar. Torna-ho a provar.",
  "visita.mapa": "Es Vedrà i Cala d'Hort en corbes de nivell, cada 20 metres. Relleu real de l'IGN."
},
en: {
  "vuelo.nocheOn": "See it by night",
  "vuelo.nocheOff": "See it by day",
  "cielo.titulo": "Where the sun goes down today",
  "cielo.texto": "The horizon as seen from the shop door, drawn from the real terrain. Pick a day or drag the sky.",
  "cielo.dia": "Day",
  "cielo.hora": "Time",
  "cielo.hoy": "Today",
  "cielo.invierno": "Winter solstice",
  "cielo.equi": "Equinox",
  "cielo.verano": "Summer solstice",
  "cielo.ver": "Watch the sunset",
  "cielo.f1": "Sunset",
  "cielo.f2": "Moon that night",
  "cielo.f3": "To the right of Es Vedrà",
  "cielo.tierra": "That day the sun slips behind the coast at {h}, before it reaches the sea.",
  "cielo.mar": "That day the sun sinks straight into the sea.",
  "cielo.nota": "Approximate astronomical calculation. We can't promise anything about the clouds.",
  "cielo.fases": ["New","Waxing","Waxing","Full","Waning","Waning"],
  "tanit.t1": "The great goddess of Punic Ibiza. The legend linking her to Es Vedrà is modern; her worship on the island is very old.",
  "tanit.h2": "The moon, fertility, the dead",
  "tanit.t2": "Those who have studied her connect her with all three.",
  "tanit.fase": "Tonight's moon: {f}, {n}% lit.",
  "tanit.h3": "A triangle, a bar and a disc",
  "tanit.t3": "Her sign appears on Punic stelae across the western Mediterranean. What it stands for is still debated.",
  "tanit.h4": "A cave, 1907",
  "tanit.t4": "Es Culleram, in the north of the island, held more than six hundred complete clay figures. Most are bell-shaped; some still carry gold leaf.",
  "tanit.nota": "An artistic interpretation, not a reproduction.",
  "tanit.girar": "Drag to turn the piece",
  "tanit.g1": "the disc",
  "tanit.g2": "the bar",
  "tanit.g3": "the triangle",
  "_": {"lang":"en","corto":"En","nombre":"English","og":"en_GB"},
  "meta.titulo": "aZIBI — Boutique in Cala d'Hort, Ibiza",
  "meta.desc": "Ibizan fashion, beachwear and accessories in Cala d'Hort, facing Es Vedrà. Fly over the island, reach the beach and step inside the shop.",
  "saltarContenido": "Skip to content",
  "irInicio": "aZIBI, back to top",
  "menu": "Menu",
  "cerrar": "Close",
  "navPrincipal": "Main",
  "idioma": "Language",
  "anterior": "Previous",
  "siguiente": "Next",
  "arrastra": "Drag",
  "nav.historia": "Story",
  "nav.coleccion": "Collection",
  "nav.diario": "Diary",
  "nav.visita": "Visit",
  "vuelo.region": "Flight over Es Vedrà to the boutique",
  "vuelo.lugar": "Cala d'Hort, Ibiza",
  "vuelo.pista": "Scroll to fly",
  "vuelo.saltar": "Skip the flight",
  "vuelo.sonidoOn": "Turn sound on",
  "vuelo.sonidoOff": "Turn sound off",
  "vuelo.sobreMar": "{n} m above the sea",
  "vuelo.puerta": "At the door",
  "vuelo.dentro": "Inside the boutique",
  "vuelo.vedra": "382 metres of rock rising straight from the sea, facing the beach.",
  "vuelo.costa": "And across the water, a cove.",
  "vuelo.cala": "In the middle of the beach, just above the fishermen's huts.",
  "vuelo.pasa": "Come in",
  "vuelo.origen": "It all began with kimonos sewn from old silk saris and shown to friends on the sand.",
  "vuelo.prendas": "Light clothes, from the sand into the night.",
  "vuelo.complementos": "Swimwear, bags and jewellery among carved doors.",
  "vuelo.perchas": "And the best part: going through the rails, unhurried.",
  "historia.titulo": "Four bamboo poles and an Indian brocade",
  "coleccion.titulo": "From the sand into the night",
  "coleccion.region": "The collection",
  "coleccion.texto": "Photographed in the shop, just as it hangs. To touch it and try it on, come to Cala d'Hort.",
  "prendas": {"vestidos":["Dresses","Turquoise down to the ground"],"coleccion":["The rails","Every colour of summer"],"playa":["Beachwear","Printed bikini, tied at the neck"],"ibicenca":["Ibizan fashion","White, layers and ruffles"],"bolsos":["Bags","Bright embroidery, with an eye at its centre"],"joyeria":["Jewellery","Earrings on blue"],"pareos":["Sarongs","Hung in the sun, by the entrance"],"gafas":["Sunglasses","On their white shelf"],"sandalias":["Sandals",""]},
  "diario.titulo": "Diary of the cove",
  "diario.texto": "One sheet a day, with the sun and the moon as they are in Cala d'Hort.",
  "fotos": {"bolsa":"Blue paper bag from the boutique with Es Vedrà drawn in gold","flecos":"Printed jackets with tassels in a white wooden wardrobe","fachada":"Front of the boutique with rails of clothes under the awning","vestido":"Long turquoise dress hanging on a cane wall","blanco":"White clothes hanging in the shop","bikini":"Mannequin in a colourful printed bikini","pareo":"Fabrics hanging by the entrance","clutch":"Embroidered clutch with an eye at its centre","joyas":"Earrings and bracelets in a blue display case","gafas":"White shelf with sunglasses","colgadores":"Rows of colourful shirts and tunics on black hangers","entrada":"The entrance, with its pink lantern","collares":"Necklaces hanging by the window","ventana":"A blue garment against the light","puerta":"Door carved in wood and gold","maderas":"White clothes on wooden hangers","barca":"Shelves in the shape of a boat","ojo":"A blue eye on the cane wall","guirnalda":"Garlands of shells in the sun","espejo":"The mirror and the dresses","verde":"Green swimsuit and sunglasses"},
  "alt.cartel": "Es Vedrà, Es Vedranell and the coast of Ibiza from the air",
  "alt.atardecer": "Es Vedrà and Es Vedranell at sunset",
  "alt.cala": "Aerial view of the beach at Cala d'Hort",
  "fija": ["Es Vedrà: 382 metres of rock rising from the sea.","Across the water, a cove.","Cala d'Hort. The boutique is in the middle of the beach.","Come in.","Light clothes, from the sand into the night."],
  "visita.titulo": "Come and see us",
  "visita.texto": "The boutique is in the middle of the beach, facing Es Vedrà.",
  "visita.isla": "Ibiza",
  "visita.llegar": "Get directions",
  "visita.horario": "Latest hours posted on Instagram (October 2026): daily, 12:00 to 20:00.",
  "visita.temporada": "The boutique opens seasonally. Check Instagram before you come.",
  "visor.region": "Enlarged photograph",
  "visor.entera": "See the whole photo",
  "visor.detalle": "Back to the detail",
  "creditos": "Terrain and aerial imagery:",
  "creditos2": "relit",
  "creditos3": "Es Vedrà video: Pexels",
  "legal.privacidad": "Privacy",
  "legal.aviso": "Legal notice",
  "legal.privacidadTexto": ["This page sets no cookies of its own and uses no analytics or advertising tools.","It stores two preferences in your browser: the language you choose and, if you accept, permission to load the video.","The Es Vedrà video is hosted by Pexels. It loads only if you ask for it, and Pexels may use technical cookies.","The postcard is drawn on your device. It only leaves it if you share it.","Links to Instagram and Google Maps open their own websites, under their own terms.","The identity and contact details of the data controller are still to be provided by the owner."],
  "legal.avisoTexto": ["The details of the owner of this website (name or company name, tax number, address and contact) are still to be provided by the owner.","The photographs of the boutique belong to its owner.","The terrain and aerial imagery in the flight are from the Instituto Geográfico Nacional and SCNE, licensed CC BY 4.0; the lighting has been recalculated. The footprints of some buildings come from OpenStreetMap (ODbL); their heights are approximate."],
  "legal.olvidar": "Withdraw permission for the video",
  "legal.olvidado": "Permission withdrawn",
  "nav.cielo": "The sun",
  "historia.hoy": "The boutique today",
  "historia.recreacion": "A recreation, not the original photo",
  "historia.nota": "A 3D recreation based on the history the boutique itself has published.",
  "historia.pasos": [["The seventies","A young couple from America rent a house on the hill above the beach and sew kimonos from old silk saris. Once a week they sell them at the hippy market, on the other side of the island."],["The first showings","The boat people and the locals ask to see them. Friends join in with silver jewellery, bikinis and one-off pieces."],["They needed shade","Four bamboo poles in a corner of the beach and, strung between them, a brocaded Indian tapestry."],["The first stall","Rugs from Afghanistan and straw mats to keep the sand out. An old mirror framed in bamboo. And a wardrobe made from a shipping crate, full all season."],["1979","That is the year of a photograph the boutique has published: the original stall, on the sand."],["With a permit","The licences arrive, and the stall becomes a real shop, built of bamboo and glass."],["1989","Since then it has been where you will find it today: in the middle of the beach, just above the fishermen's huts."]],
  "coleccion.pista": "Pull the cloth aside",
  "coleccion.mas": "There is more in the shop. Sandals too.",
  "diario.arranca": "Tear off the sheet",
  "diario.hoy": "Back to today",
  "diario.insta": "Day to day in the shop, on Instagram:",
  "dia.sale": "Rises at {h}",
  "dia.pone": "Sets at {h}",
  "dia.luz": "{h} h {m} min of light",
  "dia.mas": "{n} minute{s} more than yesterday",
  "dia.menos": "{n} minute{s} less than yesterday",
  "dia.igual": "Same as yesterday",
  "dia.plural": "s",
  "dia.voz": "{f}. The sun rises at {a} and sets at {b}. Moon: {l}.",
  "cielo.postal": "Send it as a postcard",
  "cielo.guardar": "Save it to my calendar",
  "cielo.video": "Watch it on video",
  "cielo.evento": "Sunset in Cala d'Hort",
  "postal.titulo": "Postcard from Cala d'Hort",
  "postal.texto": "Write something, if you like",
  "postal.compartir": "Share",
  "postal.guardar": "Save the image",
  "postal.sol": "Sunset at {h}",
  "video.nota": "The video is hosted by Pexels, which may use technical cookies.",
  "video.cargar": "Load the video",
  "video.cargando": "Loading the video…",
  "video.error": "The video could not be loaded. Please try again.",
  "visita.mapa": "Es Vedrà and Cala d'Hort as contour lines, every 20 metres. Real terrain from the IGN."
},
de: {
  "vuelo.nocheOn": "Bei Nacht sehen",
  "vuelo.nocheOff": "Bei Tag sehen",
  "cielo.titulo": "Wo heute die Sonne untergeht",
  "cielo.texto": "Der Horizont, wie man ihn von der Ladentür aus sieht, nach dem echten Gelände. Wähle einen Tag oder zieh am Himmel.",
  "cielo.dia": "Tag",
  "cielo.hora": "Uhrzeit",
  "cielo.hoy": "Heute",
  "cielo.invierno": "Wintersonnenwende",
  "cielo.equi": "Tagundnachtgleiche",
  "cielo.verano": "Sommersonnenwende",
  "cielo.ver": "Sonnenuntergang ansehen",
  "cielo.f1": "Sonnenuntergang",
  "cielo.f2": "Mond in dieser Nacht",
  "cielo.f3": "Rechts von Es Vedrà",
  "cielo.tierra": "An diesem Tag verschwindet die Sonne um {h} hinter der Küste, noch bevor sie das Meer erreicht.",
  "cielo.mar": "An diesem Tag versinkt die Sonne direkt im Meer.",
  "cielo.nota": "Ungefähre astronomische Berechnung. Für die Wolken können wir nichts versprechen.",
  "cielo.fases": ["Neumond","Zunehmend","Zunehmend","Vollmond","Abnehmend","Abnehmend"],
  "tanit.t1": "Die große Göttin des punischen Ibiza. Die Legende, die sie mit Es Vedrà verbindet, ist modern; ihr Kult auf der Insel ist sehr alt.",
  "tanit.h2": "Der Mond, die Fruchtbarkeit, die Toten",
  "tanit.t2": "Mit all dem bringen sie jene in Verbindung, die sie erforscht haben.",
  "tanit.fase": "Der Mond heute: {f}, zu {n} % beleuchtet.",
  "tanit.h3": "Ein Dreieck, ein Balken und eine Scheibe",
  "tanit.t3": "Ihr Zeichen findet sich auf punischen Stelen im ganzen westlichen Mittelmeerraum. Was es darstellt, ist bis heute umstritten.",
  "tanit.h4": "Eine Höhle, 1907",
  "tanit.t4": "Es Culleram im Norden der Insel barg mehr als sechshundert vollständige Tonfiguren. Die meisten sind glockenförmig; einige tragen noch Blattgold.",
  "tanit.nota": "Eine künstlerische Interpretation, keine Nachbildung.",
  "tanit.girar": "Ziehen, um das Stück zu drehen",
  "tanit.g1": "die Scheibe",
  "tanit.g2": "der Balken",
  "tanit.g3": "das Dreieck",
  "_": {"lang":"de","corto":"De","nombre":"Deutsch","og":"de_DE"},
  "meta.titulo": "aZIBI — Boutique in Cala d'Hort, Ibiza",
  "meta.desc": "Ibizenkische Mode, Strandkleidung und Accessoires in Cala d'Hort, gegenüber von Es Vedrà. Flieg über die Insel, lande am Strand und tritt in den Laden ein.",
  "saltarContenido": "Zum Inhalt",
  "irInicio": "aZIBI, zurück zum Anfang",
  "menu": "Menü",
  "cerrar": "Schließen",
  "navPrincipal": "Hauptnavigation",
  "idioma": "Sprache",
  "anterior": "Zurück",
  "siguiente": "Weiter",
  "arrastra": "Ziehen",
  "nav.historia": "Geschichte",
  "nav.coleccion": "Kollektion",
  "nav.diario": "Tagebuch",
  "nav.visita": "Besuch",
  "vuelo.region": "Flug über Es Vedrà bis zur Boutique",
  "vuelo.lugar": "Cala d'Hort, Ibiza",
  "vuelo.pista": "Scrollen und losfliegen",
  "vuelo.saltar": "Flug überspringen",
  "vuelo.sonidoOn": "Ton einschalten",
  "vuelo.sonidoOff": "Ton ausschalten",
  "vuelo.sobreMar": "{n} m über dem Meer",
  "vuelo.puerta": "An der Tür",
  "vuelo.dentro": "In der Boutique",
  "vuelo.vedra": "382 Meter Fels, die gegenüber vom Strand aus dem Meer ragen.",
  "vuelo.costa": "Und auf der anderen Seite des Wassers: eine Bucht.",
  "vuelo.cala": "Mitten am Strand, gleich oberhalb der Fischerhütten.",
  "vuelo.pasa": "Komm herein",
  "vuelo.origen": "Alles begann mit Kimonos, genäht aus alten Seidensaris und Freunden im Sand gezeigt.",
  "vuelo.prendas": "Leichte Kleidung, vom Strand bis in die Nacht.",
  "vuelo.complementos": "Bademode, Taschen und Schmuck zwischen geschnitzten Türen.",
  "vuelo.perchas": "Und das Schönste: in Ruhe durch die Bügel stöbern.",
  "historia.titulo": "Vier Bambuspfähle und ein indischer Brokat",
  "coleccion.titulo": "Vom Strand in die Nacht",
  "coleccion.region": "Die Kollektion",
  "coleccion.texto": "Im Laden fotografiert, so wie alles hängt. Zum Anfassen und Anprobieren komm nach Cala d'Hort.",
  "prendas": {"vestidos":["Kleider","Türkis bis zum Boden"],"coleccion":["Die Bügel","Alle Farben des Sommers"],"playa":["Strandmode","Gemusterter Bikini, im Nacken gebunden"],"ibicenca":["Ibiza-Mode","Weiß, Lagen und Volants"],"bolsos":["Taschen","Bunte Stickerei mit einem Auge in der Mitte"],"joyeria":["Schmuck","Ohrringe auf Blau"],"pareos":["Pareos","In der Sonne, neben dem Eingang"],"gafas":["Sonnenbrillen","Auf ihrem weißen Regal"],"sandalias":["Sandalen",""]},
  "diario.titulo": "Tagebuch der Bucht",
  "diario.texto": "Ein Blatt pro Tag, mit Sonne und Mond, wie sie in Cala d'Hort stehen.",
  "fotos": {"bolsa":"Blaue Papiertüte der Boutique mit Es Vedrà in Gold","flecos":"Gemusterte Jacken mit Quasten in einem weißen Holzschrank","fachada":"Vorderseite der Boutique mit Kleiderständern unter dem Vordach","vestido":"Langes türkisfarbenes Kleid vor einer Schilfwand","blanco":"Weiße Kleidung im Laden","bikini":"Schaufensterpuppe mit bunt gemustertem Bikini","pareo":"Aufgehängte Tücher neben dem Eingang","clutch":"Bestickte Clutch mit einem Auge in der Mitte","joyas":"Ohrringe und Armreifen in einer blauen Vitrine","gafas":"Weißes Regal mit Sonnenbrillen","colgadores":"Reihen bunter Hemden und Tuniken auf schwarzen Bügeln","entrada":"Der Eingang mit seiner rosa Laterne","collares":"Halsketten am Fenster","ventana":"Ein blaues Kleidungsstück im Gegenlicht","puerta":"Geschnitzte Tür in Holz und Gold","maderas":"Weiße Kleidung auf Holzbügeln","barca":"Ein Regal in Form eines Bootes","ojo":"Ein blaues Auge an der Schilfwand","guirnalda":"Muschelgirlanden in der Sonne","espejo":"Der Spiegel und die Kleider","verde":"Grüner Badeanzug und Sonnenbrillen"},
  "alt.cartel": "Es Vedrà, Es Vedranell und die Küste Ibizas aus der Luft",
  "alt.atardecer": "Es Vedrà und Es Vedranell bei Sonnenuntergang",
  "alt.cala": "Luftaufnahme des Strandes von Cala d'Hort",
  "fija": ["Es Vedrà: 382 Meter Fels, die aus dem Meer ragen.","Auf der anderen Seite des Wassers: eine Bucht.","Cala d'Hort. Die Boutique liegt mitten am Strand.","Komm herein.","Leichte Kleidung, vom Strand bis in die Nacht."],
  "visita.titulo": "Komm uns besuchen",
  "visita.texto": "Die Boutique liegt mitten am Strand, gegenüber von Es Vedrà.",
  "visita.isla": "Ibiza",
  "visita.llegar": "Route planen",
  "visita.horario": "Zuletzt auf Instagram veröffentlichte Zeiten (Oktober 2026): täglich 12:00 bis 20:00 Uhr.",
  "visita.temporada": "Die Boutique öffnet saisonal. Schau vor deinem Besuch auf Instagram.",
  "visor.region": "Vergrößerte Aufnahme",
  "visor.entera": "Ganzes Foto zeigen",
  "visor.detalle": "Zurück zum Detail",
  "creditos": "Gelände und Luftbilder:",
  "creditos2": "mit neu berechnetem Licht",
  "creditos3": "Video von Es Vedrà: Pexels",
  "legal.privacidad": "Datenschutz",
  "legal.aviso": "Impressum",
  "legal.privacidadTexto": ["Diese Seite setzt keine eigenen Cookies und nutzt keine Analyse- oder Werbewerkzeuge.","Sie speichert zwei Einstellungen in deinem Browser: die gewählte Sprache und, falls du zustimmst, die Erlaubnis, das Video zu laden.","Das Video von Es Vedrà liegt bei Pexels. Es wird nur geladen, wenn du es anforderst; Pexels kann technische Cookies verwenden.","Die Postkarte wird auf deinem Gerät gezeichnet. Sie verlässt es nur, wenn du sie teilst.","Links zu Instagram und Google Maps öffnen deren eigene Websites mit eigenen Bedingungen.","Name und Kontakt der verantwortlichen Stelle werden von der Inhaberin noch ergänzt."],
  "legal.avisoTexto": ["Die Angaben zur Inhaberin dieser Website (Name oder Firma, Steuernummer, Anschrift und Kontakt) werden von ihr noch ergänzt.","Die Fotografien der Boutique gehören ihrer Inhaberin.","Gelände und Luftbilder des Fluges stammen vom Instituto Geográfico Nacional und SCNE, Lizenz CC BY 4.0; das Licht wurde neu berechnet. Die Grundrisse einiger Gebäude stammen von OpenStreetMap (ODbL); ihre Höhen sind Näherungswerte."],
  "legal.olvidar": "Erlaubnis für das Video zurückziehen",
  "legal.olvidado": "Erlaubnis zurückgezogen",
  "nav.cielo": "Die Sonne",
  "historia.hoy": "Die Boutique heute",
  "historia.recreacion": "Eine Nachbildung, nicht das Originalfoto",
  "historia.nota": "3D-Nachbildung nach der Geschichte, die die Boutique selbst veröffentlicht hat.",
  "historia.pasos": [["Siebzigerjahre","Ein junges Paar aus Amerika mietet ein Haus auf dem Hügel über dem Strand und näht Kimonos aus alten Seidensaris. Einmal pro Woche verkaufen sie sie auf dem Hippiemarkt, auf der anderen Seite der Insel."],["Die ersten Vorführungen","Die Leute von den Booten und die Nachbarn wollen sie sehen. Freunde kommen dazu, mit Silberschmuck, Bikinis und Einzelstücken."],["Es fehlte Schatten","Vier Bambuspfähle in einer Ecke des Strandes und dazwischen gespannt ein indischer Brokatbehang."],["Der erste Stand","Teppiche aus Afghanistan und Strohmatten gegen den Sand. Ein alter Spiegel mit Bambusrahmen. Und ein Schrank aus einer Transportkiste, die ganze Saison gefüllt."],["1979","Aus diesem Jahr stammt ein Foto, das die Boutique veröffentlicht hat: der ursprüngliche Stand auf dem Sand."],["Mit Genehmigung","Die Genehmigungen kommen, und aus dem Stand wird ein richtiger Laden aus Bambus und Glas."],["1989","Seitdem steht sie dort, wo du sie heute findest: mitten am Strand, gleich oberhalb der Fischerhütten."]],
  "coleccion.pista": "Zieh das Tuch zur Seite",
  "coleccion.mas": "Im Laden gibt es mehr. Auch Sandalen.",
  "diario.arranca": "Blatt abreißen",
  "diario.hoy": "Zurück zu heute",
  "diario.insta": "Der Alltag im Laden, auf Instagram:",
  "dia.sale": "Aufgang {h}",
  "dia.pone": "Untergang {h}",
  "dia.luz": "{h} Std. {m} Min. Licht",
  "dia.mas": "{n} Minute{s} mehr als gestern",
  "dia.menos": "{n} Minute{s} weniger als gestern",
  "dia.igual": "Wie gestern",
  "dia.plural": "n",
  "dia.voz": "{f}. Sonnenaufgang um {a}, Sonnenuntergang um {b}. Mond: {l}.",
  "cielo.postal": "Als Postkarte senden",
  "cielo.guardar": "In meinem Kalender speichern",
  "cielo.video": "Im Video ansehen",
  "cielo.evento": "Sonnenuntergang in Cala d'Hort",
  "postal.titulo": "Postkarte aus Cala d'Hort",
  "postal.texto": "Schreib etwas, wenn du magst",
  "postal.compartir": "Teilen",
  "postal.guardar": "Bild speichern",
  "postal.sol": "Sonnenuntergang um {h}",
  "video.nota": "Das Video liegt bei Pexels, das technische Cookies verwenden kann.",
  "video.cargar": "Video laden",
  "video.cargando": "Video wird geladen…",
  "video.error": "Das Video konnte nicht geladen werden. Bitte versuche es noch einmal.",
  "visita.mapa": "Es Vedrà und Cala d'Hort als Höhenlinien, alle 20 Meter. Echtes Gelände des IGN."
}
};

/* ═══════════════════════════════════════════════════════════════════
   3 · INTERFAZ
   ═══════════════════════════════════════════════════════════════════ */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const raiz = document.documentElement;
const guarda = { lee(k) { try { return localStorage.getItem(k) } catch { return null } }, pon(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v) } catch {} } };
const QUIETO = matchMedia('(prefers-reduced-motion: reduce)').matches;
const RATON = matchMedia('(hover:hover) and (pointer:fine)').matches;
const APP = window.APP = { RECURSOS, LOOKBOOK, DIARIO, idioma: 'es', t: (k) => TEXTOS[APP.idioma][k] ?? TEXTOS.es[k] ?? '', alCambiar: [], estatico: false };
if (QUIETO) { raiz.classList.add('estatico'); APP.estatico = true }
/* luz sobre el papel de la bolsa y sobre el cobre de la estampación: la misma en la entrada y en el pie. p en píxeles de página, L la luz, g la pendiente */
APP.GL_PAPEL = `float Dg(float nh,float r){ float a=r*r; a*=a; float d=nh*nh*(a-1.)+1.; return a/(3.14159265*d*d); }
  vec3 gam(vec3 c){ c=max(c,vec3(0.)); return mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(vec3(.0031308),c)); }
  vec3 luzPapel(vec2 g,vec2 p,vec3 l,float cu,float fi){ vec3 n=normalize(vec3(-g,1.)),L=vec3(l.xy-p,l.z); float r2=dot(L.xy,L.xy); L=normalize(L); float at=mix(.84,1.10,exp(-r2/(2.*l.z*l.z*.62))); float sh=dot(n,L)/max(L.z,.42); sh=sh<1.?max(mix(1.,sh,.95),.30):1.+.62*(1.-exp(-(sh-1.)*1.25)); vec3 H=normalize(L+vec3(0.,0.,1.)),R=reflect(vec3(0.,0.,-1.),n); vec3 c=vec3(.352,.510,.585)*(.43+.57*sh*at); c*=1.+clamp(-cu*1.5,-.24,.16); c=mix(c,vec3(.66,.77,.81)*at,smoothstep(.09,.30,-cu)*.38); c*=.972+.056*fi; float nh=max(dot(n,H),0.); c+=at*(Dg(nh,.52)*.018+Dg(nh,.27)*.0042)*vec3(1.,.97,.92); return c+.030*smoothstep(-.2,.9,-R.y)*vec3(.8,.9,1.); }
  vec3 luzCobre(vec2 g,vec2 p,vec3 l){ vec3 L=vec3(l.xy-p,l.z); float at=mix(.84,1.10,exp(-dot(L.xy,L.xy)/(2.*l.z*l.z*.62))); L=normalize(L); vec3 m=normalize(vec3(-g,1.)),V=vec3(0.,0.,1.),r=reflect(-V,m),H=normalize(L+V); float nh=max(dot(m,H),0.); /* lo que refleja el metal: cielo claro arriba, arena abajo y dos ventanas de luz */ float cie=smoothstep(-.35,.75,-r.y),ve=smoothstep(.13,.05,abs(r.x-.30+r.y*.35))+.7*smoothstep(.10,.03,abs(r.x+.42+r.y*.2)); vec3 en=mix(vec3(.105,.085,.075),vec3(.30,.29,.29),cie)+ve*vec3(.36,.33,.30); return vec3(.90,.475,.245)*(en*.80+at*(Dg(nh,.30)*.034+Dg(nh,.60)*.15)*L.z); }`;

/* — datos (relieve, fotos, texturas): incrustados al final del archivo o, en la versión publicada, en la carpeta «datos» — */
/* en la carpeta viaja también una copia en WebP para los navegadores de antes de 2022, que no leen AVIF; solo ellos la descargan */
APP.dato = (() => { const c = {}; let directo = true; const avif = window.DATOS && new Promise(r => { const i = new Image(); i.onload = () => r(i.width > 0); i.onerror = () => r(false); i.src = 'data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADrbWV0YQAAAAAAAAAhaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAAAAAAAOcGl0bQAAAAAAAQAAAB5pbG9jAAAAAEQAAAEAAQAAAAEAAAETAAAAJAAAAChpaW5mAAAAAAABAAAAGmluZmUCAAAAAAEAAGF2MDFDb2xvcgAAAABqaXBycAAAAEtpcGNvAAAAFGlzcGUAAAAAAAAAAgAAAAIAAAAQcGl4aQAAAAADCAgIAAAADGF2MUOBAAwAAAAAE2NvbHJuY2x4AAEADQAGgAAAABdpcG1hAAAAAAAAAAEAAQQBAoMEAAAALG1kYXQSAAoIGAA2iAhoNCAyFhrHh4XhzDDDAoAAAJA1jjx+sgw3ZkA=' });
  const suelto = async id => { const u = DATOS[id]; return u.endsWith('.avif') && !await avif ? fetch(u.replace('datos/', 'datos/alt/').replace('.avif', '.webp')) : window.DATOS_P?.[id] ?? fetch(u) };
  return id => c[id] ??= (window.DATOS ? suelto(id) : (async () => { const n = document.getElementById(id), t = n.textContent.trim(), m = n.dataset.mime; n.remove(); if (directo) try { return await fetch(`data:${m};base64,${t}`) } catch { directo = false /* hay visores que no dejan pedir direcciones data: */ } { const x = atob(t), b = new Uint8Array(x.length); for (let i = 0; i < b.length; i++) b[i] = x.charCodeAt(i); return new Response(b, { headers: { 'Content-Type': m } }) } })()).then(r => { if (!r.ok) throw new Error(`No se ha podido cargar ${id}`); return r.blob() }) })();

/* — imágenes: del bloque de datos del final del archivo, o de una URL — */
const cacheFotos = {};
function urlFoto(clave) {
  if (cacheFotos[clave]) return cacheFotos[clave];
  const f = RECURSOS.fotos[clave]; if (!f) return Promise.resolve('');
  return cacheFotos[clave] = f.src[0] !== '#' ? Promise.resolve(f.src) : (async () => {
    if (document.readyState === 'loading') await new Promise(r => document.addEventListener('DOMContentLoaded', r, { once: true }));
    try { return URL.createObjectURL(await APP.dato(f.src.slice(1))) } catch { return '' }
  })();
}
APP.urlFoto = urlFoto; APP.sinTelas = () => montaFotos();
const perezosas = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; perezosas.unobserve(e.target); const im = e.target;
  urlFoto(im.dataset.src).then(u => { if (!u) return; im.onload = () => im.classList.add('ok'); im.src = u });
}), { rootMargin: '900px 600px' });

function montaMarco(btn, id, clavePie) {
  const [foto, x, y, w, h] = RECURSOS.encuadres[id], F = RECURSOS.fotos[foto];
  btn.classList.add('marco'); if (btn.tagName === 'BUTTON') btn.type = 'button'; btn.dataset.abrir = id; btn.style.aspectRatio = `${w}/${h}`;
  const s = document.createElement('span'), im = document.createElement('img');
  im.width = F.w; im.height = F.h; im.decoding = 'async'; im.dataset.src = foto; im.dataset.altFoto = id; im.draggable = false;
  Object.assign(im.style, { width: F.w / w * 100 + '%', left: -x / w * 100 + '%', top: -y / h * 100 + '%', transformOrigin: `${(x + w / 2) / F.w * 100}% ${(y + h / 2) / F.h * 100}%` });
  s.append(im); btn.append(s); if (clavePie) btn.dataset.pie = clavePie; perezosas.observe(im);
}

/* — construcción de listas a partir de la configuración — */
$$('[data-foto]').forEach(b => montaMarco(b, b.dataset.foto));
$$('img[data-src]:not([data-alt-foto])').forEach(i => perezosas.observe(i));
/* fotos de la colección en versión sencilla (sin WebGL o con movimiento reducido) */
function montaFotos() { if (!$('.pue-f')) [['playa1', '.pue-l', 'beforebegin'], ['playa2', '.pue-n', 'beforebegin']].forEach(([k, q, d]) => { const i = document.createElement('img'); i.className = 'pue-f'; i.dataset.src = k; i.width = 1600; i.height = 1000; i.alt = ''; $(q).insertAdjacentElement(d, i); perezosas.observe(i) });
  $$('#par-l button').forEach(b => { if (!$('.marco,span', b)) { const m = document.createElement('span'); m.className = 'hueco'; b.prepend(m); montaMarco(m, b.dataset.abrir); delete m.dataset.abrir; const im = $('img', m); im.alt = TEXTOS[APP.idioma].fotos[b.dataset.abrir] } });
  const F = $('#par-f'); if (!F.children.length) DIARIO.slice(0, 6).forEach(id => { const b = document.createElement('button'); montaMarco(b, id); F.append(b) }); $$('#par-f img').forEach(i => i.alt = TEXTOS[APP.idioma].fotos[i.dataset.altFoto]) }
if (RECURSOS.contacto.telefono) $('#contacto').insertAdjacentHTML('beforeend', `<br><a class="lk" href="tel:${RECURSOS.contacto.telefono.replace(/[^+\d]/g, '')}">${RECURSOS.contacto.telefono}</a>`);
if (RECURSOS.contacto.email) $('#contacto').insertAdjacentHTML('beforeend', `<br><a class="lk" href="mailto:${RECURSOS.contacto.email}">${RECURSOS.contacto.email}</a>`);
$$('[data-enlace]').forEach(a => a.href = RECURSOS.enlaces[a.dataset.enlace]); $('#v-ig').href = RECURSOS.enlaces.instagram;
$('#anyo').textContent = new Date().getFullYear();
$$('[data-idiomas]').forEach(c => Object.entries(TEXTOS).forEach(([k, t]) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.idioma = k; b.lang = t._.lang; b.textContent = c.dataset.idiomas ? t._.nombre : t._.corto; b.setAttribute('aria-label', t._.nombre); if (c.dataset.idiomas) { const li = document.createElement('li'); li.append(b); c.append(li) } else c.append(b); b.onclick = () => ponIdioma(k, true) }));

/* tramos de la historia: desde, hasta (en pasos de la escena) y lado del texto */
const PUE = [[.86, 1.62, 'izq'], [1.90, 2.50, 'der'], [2.64, 3.36, 'izq'], [3.58, 4.56, 'der'], [4.96, 5.58, 'izq'], [5.88, 6.80, 'izq'], [6.98, 9, 'izq']];

/* — idioma — */
function ponIdioma(k, usuario) {
  if (!TEXTOS[k]) k = 'es'; APP.idioma = k; const T = TEXTOS[k], t = APP.t;
  raiz.lang = T._.lang; document.title = t('meta.titulo');
  $('meta[name=description]').content = t('meta.desc'); $('meta[property="og:title"]').content = t('meta.titulo'); $('meta[property="og:description"]').content = t('meta.desc'); $('meta[property="og:locale"]').content = T._.og;
  $$('[data-i18n]').forEach(e => { e.innerHTML = t(e.dataset.i18n);  });
  $$('[data-i18n-attr]').forEach(e => e.dataset.i18nAttr.split(';').forEach(p => { const [a, c] = p.split(':'); e.setAttribute(a, t(c)) }));
  $$('[data-alt-foto]').forEach(i => i.alt = T.fotos[i.dataset.altFoto]);
  $('#pue-l').innerHTML = T['historia.pasos'].map(([a, b], i) => `<li class="pue-r ${PUE[i][2]}" data-de="${PUE[i][0]}" data-a="${PUE[i][1]}"><h3>${a}</h3><p class="lg">${b}</p></li>`).join('');
  $('#par-l').innerHTML = LOOKBOOK.map((p, i) => `<li><button type="button" data-abrir="${p.id}" data-i="${i}"><b>${T.prendas[p.k][0]}</b><i>${T.prendas[p.k][1]}</i></button></li>`).join('');
  $('#fija').innerHTML = ''; if (APP.estatico) { montaFija(); montaFotos() }
  $$('[data-idioma]').forEach(b => b.setAttribute('aria-pressed', b.dataset.idioma === k));
  const son = $('#sonido'); $('span', son).textContent = t(son.getAttribute('aria-pressed') === 'true' ? 'vuelo.sonidoOff' : 'vuelo.sonidoOn');
  if (usuario) { guarda.pon('aziba-idioma', k); const u = new URL(location.href); u.searchParams.set('lang', k === 'eivi' ? 'eiv' : k); try { history.replaceState(null, '', u) } catch {} }
  const noc = $('#noche'); $('span', noc).textContent = t(noc.getAttribute('aria-pressed') === 'true' ? 'vuelo.nocheOff' : 'vuelo.nocheOn');
  APP.alCambiar.forEach(f => f()); if (window.ScrollTrigger) requestAnimationFrame(() => ScrollTrigger.refresh());
}
function montaFija() {
  const t = TEXTOS[APP.idioma].fija, F = $('#fija'); F.innerHTML = '';
  ['vuelo1', 'vuelo2', 'vuelo3', 'sala', 'pared'].forEach((f, i) => { const g = document.createElement('figure'), im = document.createElement('img'), c = document.createElement('figcaption'); im.dataset.src = f; im.width = RECURSOS.fotos[f].w; im.height = RECURSOS.fotos[f].h; im.alt = ''; c.textContent = t[i]; g.append(im, c); F.append(g); perezosas.observe(im) });
}
APP.pasaAEstatico = () => { if (APP.estatico) return; APP.estatico = true; raiz.classList.add('estatico'); montaFija(); montaFotos(); window.ScrollTrigger?.refresh() };
/* La gráfica puede quedarse sin sitio, sobre todo en el teléfono al cambiar de aplicación. Si pasa en segundo plano o lejos de la vista, la página se recarga al volver ahí y el navegador recuerda por dónde ibas; si pasa a la vista, la sección enseña su versión sencilla */
{ let volvio = -1e9, yendo = false; document.addEventListener('visibilitychange', () => { if (!document.hidden) volvio = performance.now() });
  const otra = f => { if (yendo) return; try { if (Date.now() - (+sessionStorage.getItem('azibi-r') || 0) < 2e4) return f(); sessionStorage.setItem('azibi-r', Date.now()); const e = $$('main>section, main>footer, #vuelo, #historia, #tanit, #coleccion, #cielo, #visita').filter(e => e.id && e.getBoundingClientRect().top <= innerHeight / 2).pop(); if (e) sessionStorage.setItem('azibi-y', JSON.stringify([e.id, -e.getBoundingClientRect().top / Math.max(1, e.offsetHeight - innerHeight)])) } catch { return f() } yendo = true; location.reload() };
  APP.repon = () => { try { const q = JSON.parse(sessionStorage.getItem('azibi-y')); sessionStorage.removeItem('azibi-y'); const e = q && document.getElementById(q[0]); if (e) scrollTo(0, e.getBoundingClientRect().top + scrollY + q[1] * Math.max(1, e.offsetHeight - innerHeight)) } catch { } };
  APP.perdida = (f, el) => { if (document.hidden) { const v = () => { if (document.hidden) return; document.removeEventListener('visibilitychange', v); otra(f) }; return document.addEventListener('visibilitychange', v) }
    if (performance.now() - volvio < 5000) return otra(f); const r = el?.getBoundingClientRect(); if (!r || (r.bottom > 0 && r.top < innerHeight)) return f();
    new IntersectionObserver((e, o) => { if (e.at(-1).isIntersecting) { o.disconnect(); otra(f) } }, { rootMargin: '300px' }).observe(el) } }
const pedido = { eiv: 'eivi', ca: 'eivi' }, qp = new URLSearchParams(location.search).get('lang'), nav = (navigator.language || 'es').slice(0, 2);
ponIdioma((qp && (pedido[qp] || qp)) || guarda.lee('aziba-idioma') || (/bot|crawl|spider|slurp|lighthouse/i.test(navigator.userAgent) ? 'es' : pedido[nav] || (TEXTOS[nav] ? nav : 'en')));

/* — cabecera y menú — */
const cab = $('#cab'), menu = $('#menu'), vuelo = $('#vuelo'); let yAnt = scrollY;
/* medidas guardadas: leerlas en cada scroll obligaba a recalcular la página entera */
let finV = 0, finP = 1, leido = '', ZON = [], alto = innerHeight;
const mideC = () => { alto = innerHeight; const q = e => { let y = 0; while (e) { y += e.offsetTop; e = e.offsetParent } return y }; finV = q(vuelo) + vuelo.offsetHeight - alto * (APP.estatico ? .1 : 1.6); finP = raiz.scrollHeight - alto; ZON = $$('[data-tono]').map(e => [q(e), e.offsetHeight, e.dataset.tono === 'oscuro']); APP.alMedir?.forEach(f => f()) };
APP.alMedir = [];
function cabecera() {
  const y = scrollY, dentro = y < finV, m = y + 34; const mm = y + alto / 2; let osc = false, oscM = false; for (const [a, h, o] of ZON) { if (m >= a && m < a + h) osc = o; if (mm >= a && mm < a + h) oscM = o }
  cab.classList.toggle('tinta', osc); if (APP.estatico) cab.classList.toggle('sin-marca', y < alto * .4); if (Math.abs(y - yAnt) > 6) { cab.classList.toggle('oculta', !dentro && y > yAnt && !raiz.classList.contains('abierto')); yAnt = y }
  raiz.classList.toggle('fuera-vuelo', !dentro); raiz.classList.toggle('sobre-claro', oscM);
  const l = Math.min(1, Math.max(0, (y - finV) / (finP - finV))).toFixed(4); if (l !== leido) { leido = l; $('#signo').style.setProperty('--leido', l) }
}
addEventListener('scroll', cabecera, { passive: true }); mideC(); cabecera(); new ResizeObserver(() => { mideC(); cabecera() }).observe(document.body); addEventListener('resize', () => { mideC(); cabecera() });
function abreMenu(v) { raiz.classList.toggle('abierto', v); menu.setAttribute('aria-expanded', v); menu.textContent = APP.t(v ? 'cerrar' : 'menu'); document.body.style.overflow = v ? 'hidden' : ''; if (v) $('#panel a').focus({ preventScroll: true }) }
menu.onclick = () => abreMenu(!raiz.classList.contains('abierto')); APP.alCambiar.push(() => abreMenu(false));
addEventListener('keydown', e => { if (e.key === 'Escape' && raiz.classList.contains('abierto')) { abreMenu(false); menu.focus() } });
matchMedia('(min-width:961px)').addEventListener('change', () => abreMenu(false));
$('#signo').onclick = () => APP.cortina(() => irA(document.body));
const irA = (el) => { const y = el === document.body ? 0 : el.getBoundingClientRect().top + scrollY + (el.id === 'historia' ? APP.trasElArco?.() || 0 : 0); /* la historia empieza cuando el arco del vuelo ya se ha cerrado */ const lejos = Math.abs(y - scrollY) > innerHeight * 3; if (APP.lenis) return APP.lenis.scrollTo(y, { immediate: lejos, force: true, duration: 1.3 }); scrollTo({ top: y, behavior: QUIETO || lejos ? 'instant' : 'smooth' }) };
APP.cortina = (f) => { if (!window.gsap || APP.estatico) return f(); const c = document.createElement('div'); c.className = 'velo'; c.append($('#signo svg:last-child').cloneNode(true)); document.body.append(c); const tr = $$('svg>*', c);
  gsap.timeline({ onComplete: () => c.remove() }).fromTo(c, { clipPath: 'inset(100% 0 0% 0)' }, { clipPath: 'inset(0% 0 0% 0)', duration: .6, ease: 'power3.inOut' }).to(tr, { strokeDashoffset: 0, duration: .62, stagger: .1, ease: 'power2.inOut' }, .28).add(f, .62).to(c, { clipPath: 'inset(0% 0 100% 0)', duration: .75, ease: 'power3.inOut' }, 1.12) };
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return; const id = a.getAttribute('href').slice(1), el = id === 'inicio' ? document.body : document.getElementById(id); if (!el) return;
  e.preventDefault(); if (raiz.classList.contains('abierto')) abreMenu(false);
  const y = el === document.body ? 0 : el.getBoundingClientRect().top + scrollY;
  Math.abs(y - scrollY) > innerHeight * 3 ? APP.cortina(() => irA(el)) : irA(el);
  if (id !== 'inicio') { el.tabIndex = -1; el.focus({ preventScroll: true }) }
});
$('#saltar').onclick = () => { const h = $('#historia'); APP.cortina(() => irA(h)); h.tabIndex = -1; h.focus({ preventScroll: true }) };
const vistas = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) $$('.cab nav a').forEach(a => a.setAttribute('aria-current', a.getAttribute('href') === '#' + e.target.id)) }), { rootMargin: '-45% 0px -50%' });
['vuelo', 'historia', 'tanit', 'coleccion', 'cielo', 'visita'].forEach(i => vistas.observe(document.getElementById(i)));

/* — visor a pantalla completa: zoom, arrastre, pellizco, teclado — */
const visor = $('#visor'), lz = $('#v-lienzo'), vi = $('#v-img'); let V = { i: 0, s: 1, x: 0, y: 0, lista: [], entera: false }, dedos = new Map(), vuelve = null;
const LISTAS = [LOOKBOOK.map(p => p.id), DIARIO, ['fachada', 'flecos', 'entrada']];
function pinta(suave) { vi.style.transition = suave && !QUIETO ? 'transform .7s cubic-bezier(.19,.7,.16,1)' : 'none'; const W = lz.clientWidth, H = lz.clientHeight, w = vi.width * V.s, h = vi.height * V.s; V.x = w <= W ? (W - w) / 2 : Math.min(0, Math.max(W - w, V.x)); V.y = h <= H ? (H - h) / 2 : Math.min(0, Math.max(H - h, V.y)); vi.style.transform = `translate(${V.x}px,${V.y}px) scale(${V.s})` }
function encaja(suave) { const [f, x, y, w, h] = RECURSOS.encuadres[V.lista[V.i]], F = RECURSOS.fotos[f], W = lz.clientWidth, H = lz.clientHeight - $('.barra-v', visor).offsetHeight; const [X, Y, A, B] = V.entera ? [0, 0, F.w, F.h] : [x, y, w, h]; V.s = Math.min(W / A, H / B); V.x = W / 2 - (X + A / 2) * V.s; V.y = H / 2 - (Y + B / 2) * V.s; const ww = vi.width * V.s, hh = vi.height * V.s; vi.style.transition = suave && !QUIETO ? 'transform .8s cubic-bezier(.19,.7,.16,1)' : 'none'; if (ww <= W) V.x = (W - ww) / 2; else V.x = Math.min(0, Math.max(W - ww, V.x)); if (hh <= H) V.y = (H - hh) / 2; else V.y = Math.min(0, Math.max(H - hh, V.y)); vi.style.transform = `translate(${V.x}px,${V.y}px) scale(${V.s})`; $('#v-zoom').textContent = APP.t(V.entera ? 'visor.detalle' : 'visor.entera') }
async function muestraFoto(suave) { const id = V.lista[V.i], [f] = RECURSOS.encuadres[id], F = RECURSOS.fotos[f]; V.entera = false; vi.width = F.w; vi.height = F.h; vi.style.width = F.w + 'px'; vi.style.height = F.h + 'px'; const mismo = vi.dataset.f === f; vi.dataset.f = f; const u = await urlFoto(f); if (vi.src !== u) vi.src = u; vi.alt = TEXTOS[APP.idioma].fotos[id]; $('#v-pie').textContent = vi.alt; encaja(suave && mismo) }
function abreVisor(id) { V.lista = LISTAS.find(l => l.includes(id)) || [id]; V.i = V.lista.indexOf(id); vuelve = document.activeElement; visor.showModal(); document.body.style.overflow = 'hidden'; muestraFoto(false); if (window.gsap && !QUIETO) gsap.fromTo(lz, { clipPath: 'inset(12% 22% 12% 22%)', opacity: 0 }, { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, duration: .8, ease: 'power3.out' }) }
const giraV = d => { V.i = (V.i + d + V.lista.length) % V.lista.length; muestraFoto(true) };
document.addEventListener('click', e => { const b = e.target.closest('[data-abrir]'); if (b) abreVisor(b.dataset.abrir) });
$('#v-ant').onclick = () => giraV(-1); $('#v-sig').onclick = () => giraV(1); $('#v-zoom').onclick = () => { V.entera = !V.entera; encaja(true) };
visor.addEventListener('close', () => { document.body.style.overflow = ''; vuelve?.focus?.({ preventScroll: true }) });
visor.addEventListener('keydown', e => { if (e.key === 'ArrowRight') giraV(1); if (e.key === 'ArrowLeft') giraV(-1); if (e.key === '+' || e.key === '-') zoomEn(lz.clientWidth / 2, lz.clientHeight / 2, e.key === '+' ? 1.35 : .74, true) });
function zoomEn(px, py, k, suave) { const min = Math.min(lz.clientWidth / vi.width, lz.clientHeight / vi.height), s = Math.min(6, Math.max(min, V.s * k)); V.x = px - (px - V.x) * s / V.s; V.y = py - (py - V.y) * s / V.s; V.s = s; pinta(suave) }
lz.addEventListener('wheel', e => { e.preventDefault(); zoomEn(e.clientX, e.clientY, Math.exp(-e.deltaY * .0016)) }, { passive: false });
lz.addEventListener('dblclick', e => zoomEn(e.clientX, e.clientY, 1.9, true));
lz.addEventListener('pointerdown', e => { lz.setPointerCapture(e.pointerId); dedos.set(e.pointerId, [e.clientX, e.clientY]); lz.classList.add('mueve') });
lz.addEventListener('pointermove', e => { const a = dedos.get(e.pointerId); if (!a) return; const b = [e.clientX, e.clientY]; if (dedos.size === 1) { V.x += b[0] - a[0]; V.y += b[1] - a[1]; pinta() } else { const o = [...dedos].find(([k]) => k !== e.pointerId)[1], d0 = Math.hypot(a[0] - o[0], a[1] - o[1]), d1 = Math.hypot(b[0] - o[0], b[1] - o[1]); zoomEn((b[0] + o[0]) / 2, (b[1] + o[1]) / 2, d1 / d0) } dedos.set(e.pointerId, b) });
['pointerup', 'pointercancel'].forEach(t => lz.addEventListener(t, e => { dedos.delete(e.pointerId); if (!dedos.size) lz.classList.remove('mueve') }));
addEventListener('resize', () => visor.open && encaja());

/* — hojas legales — */
const hoja = $('#hoja'); let cualH = null;
function pintaHoja() { if (!cualH) return; $('#hoja-t').textContent = APP.t('legal.' + cualH); $('#hoja-c').innerHTML = APP.t(`legal.${cualH}Texto`).map(p => `<p>${p}</p>`).join('') + (cualH === 'privacidad' && guarda.lee('aziba-video') ? `<p><button class="lk" id="olvida">${APP.t('legal.olvidar')}</button></p>` : ''); const o = $('#olvida'); if (o) o.onclick = () => { guarda.pon('aziba-video', null); o.replaceWith(APP.t('legal.olvidado')) } }
$$('[data-hoja]').forEach(b => b.onclick = () => { cualH = b.dataset.hoja; pintaHoja(); hoja.showModal(); document.body.style.overflow = 'hidden' });
hoja.addEventListener('click', e => { if (e.target === hoja) hoja.close() }); hoja.addEventListener('close', () => document.body.style.overflow = '');
$$('[data-cerrar]').forEach(b => b.onclick = () => b.closest('dialog').close());

/* — movimiento, cuando GSAP está listo — */
document.addEventListener('DOMContentLoaded', () => {
  if (!window.gsap || !window.ScrollTrigger) { APP.pasaAEstatico(); return }
  gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });
  if (QUIETO || APP.estatico) return;
  /* desplazamiento con inercia para rueda y panel táctil; el dedo conserva el gesto nativo */
  if (RATON && window.Lenis) { const l = APP.lenis = new Lenis({ lerp: .115, wheelMultiplier: 1, prevent: () => document.body.style.overflow === 'hidden' }); l.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => l.raf(t * 1000)); gsap.ticker.lagSmoothing(0) }

  $$('[data-sube]').forEach(p => gsap.from(p, { y: 30, opacity: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: p, start: 'top 90%', once: true } }));

  /* botones magnéticos y cursor */
  if (RATON) {
    $$('[data-iman]').forEach(b => { const x = gsap.quickTo(b, 'x', { duration: .7, ease: 'power3' }), y = gsap.quickTo(b, 'y', { duration: .7, ease: 'power3' }); b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * .22); y((e.clientY - r.top - r.height / 2) * .3) }); b.addEventListener('pointerleave', () => { x(0); y(0) }) });
    const p = $('#punto'), px = gsap.quickTo(p, 'x', { duration: .45, ease: 'power3' }), py = gsap.quickTo(p, 'y', { duration: .45, ease: 'power3' }); addEventListener('pointermove', e => { px(e.clientX); py(e.clientY) }, { passive: true }); APP.punto = t => { if (t) $('span', p).textContent = t; p.classList.toggle('on', !!t) };
  }
});

/* — vídeo real de Es Vedrà (Pexels): se abre aparte y solo se carga si se pide — */
(() => {
  const d = $('#cine'), caja = $('#cine-v'), nota = $('#cine-p'), bt = $('#cine-si'); let v = null;
  function carga() {
    if (v) return v.play?.().catch(() => { }); v = document.createElement('video'); Object.assign(v, { muted: true, loop: true, playsInline: true, controls: true, preload: 'auto', src: innerWidth > 820 ? RECURSOS.video.escritorio : RECURSOS.video.movil });
    $('p', nota).textContent = APP.t('video.cargando'); bt.hidden = true;
    v.addEventListener('error', () => { v.remove(); v = null; $('p', nota).textContent = APP.t('video.error'); bt.hidden = false });
    v.addEventListener('loadeddata', () => { caja.append(v); nota.hidden = true; guarda.pon('aziba-video', '1'); v.play().catch(() => { }); requestAnimationFrame(() => v.classList.add('ok')) }, { once: true }); v.load()
  }
  $('#ver-video').onclick = () => { d.showModal(); document.body.style.overflow = 'hidden'; if (guarda.lee('aziba-video')) carga() }; bt.onclick = carga;
  d.addEventListener('close', () => { document.body.style.overflow = ''; v?.pause() }); d.addEventListener('click', e => { if (e.target === d) d.close() });
})();

/* — entrada: el papel de la bolsa. Se retira cuando la primera imagen está lista; debajo, el mismo papel ya se está estampando — */
(() => {
  const tel = $('#intro'); if (!tel) return; let fue = false; const t0 = performance.now(), fin = () => { raiz.classList.remove('con-intro'); raiz.classList.add('abre'); tel.remove() };
  if (QUIETO || /[?&]manual\b/.test(location.search) || location.hash.length > 1) { fue = true; fin(); return }
  const fuera = () => { if (fue) return; fue = true; if (APP.telon) { tel.classList.add('fuera'); APP.telon({ color: () => tel.classList.add('blanca'), fin }) } else { raiz.classList.add('sin-grabado'); tel.classList.add('fuera', 'sale'); raiz.classList.remove('con-intro'); raiz.classList.add('abre'); setTimeout(() => tel.remove(), 1400) } };
  const mira = () => { const t = performance.now() - t0; if (((APP.listo || APP.estatico) && t > 1500) || t > (/[?&]lento\b/.test(location.search) ? 1e6 : 10000)) { APP.repon(); fuera() } else setTimeout(mira, 60) }; mira()
})();
