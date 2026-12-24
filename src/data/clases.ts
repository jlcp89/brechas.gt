// Las clases en que se reparten las palabras de un titular. Lo que no está aquí es una palabra desconocida, y
// una de esas entre el ataque y el nombre basta para no creerlo.

/** «supuest[oa]s?» son cuatro palabras; «mexic*», todas las que empiezan así. */
export const palabras = {
  // Enlaces.
  a: 'a al contra hacia',
  en: 'en',
  de: 'de del',
  el: 'el la los las',
  un: 'un una unos unas',
  su: 'sus?',
  lo: 'lo',
  se: 'se ya tambien',
  y: 'y e',
  que: 'que',
  por: 'por ante con',
  sobre: 'sobre acerca',
  tras: 'tras luego despues',
  conector: 'pero aunque mientras durante desde',
  segun: 'segun',
  como: 'como cuando donde asi',
  si: 'si',
  este: 'este estos estas',
  vez: 'vez',
  para: 'para',
  no: 'no nunca nadie jamas tampoco',
  ni: 'ni',
  sin: 'sin',
  // Lo que matiza.
  duda: 'posibles? supuest[oa]s? presunt[oa]s? aparentes? graves? gran masiv[oa]s? simultane[oa]s? fuertes? recientes? coordinad[oa]s? sofisticad[oa]s?',
  otro: 'nuev[oa]s? otr[oa]s? segund[oa] tercer tercer[oa]',
  vario: 'vari[oa]s algun[oa]s parte',
  ningun: 'algun ningun ninguna cualquier tipo',
  cantidad:
    'mil miles cientos decenas millon millones mas menos casi dos tres cuatro cinco seis siete ocho nueve diez',
  unidad: 'gb tb mb gigas? gigabytes? terabytes? teras?',
  // Lo que se ataca.
  pagina: 'paginas? sitios?',
  web: 'web',
  sistema: 'sistemas?',
  servidor: 'servidor servidores',
  portal: 'portal portales',
  cosa: 'plataformas? red redes sociales infraestructura aplicacion aplicaciones app correos? perfil perfiles equipos? cuenta',
  servicio: 'servicios?',
  cuentas: 'cuentas',
  redes: 'x twitter facebook instagram youtube tiktok whatsapp telegram',
  /** «Hackean las computadoras de…» es un ataque; «roban las computadoras de…», un robo. */
  aparato: 'computador[ae]s? laptops? celulares? telefonos? tabletas? discos?',
  mensaje: 'mensajes? videos fotos? imagen imagenes',
  control: 'control',
  datos: 'datos bases?',
  clave: 'credenciales contrasenas nominas',
  informacion: 'informacion',
  registro:
    'registros? archivos? documentos? expedientes? nomina firmas? pasaportes? licencias? dpi pedidos?',
  rasgo:
    'intern[oa]s? institucional institucionales oficial oficiales virtual virtuales linea identidad pagos citas gestion consultas? facturacion recaudacion armas empleo tramites notas calificaciones inscripcion inscripciones matriculas? placas multas remisiones planillas becas vacunacion operaciones atencion',
  digital: 'digital digitales',
  secreto: 'personales confidencial confidenciales sensibles? privad[oa]s?',
  bancario: 'bancari[oa]s? financier[oa]s?',
  medico: 'medic[oa]s? clinic[oa]s?',
  delicado: 'vehiculares sanitari[oa]s? electronic[oa]s?',
  personal: 'personal',
  gente:
    'abonad[oa]s afiliad[oa]s agentes alumn[oa]s asociad[oa]s aspirantes beneficiari[oa]s catedratic[oa]s ciudadan[oa]s clientes contribuyentes cuentahabientes derechohabientes docentes electores emplead[oa]s empadronad[oa]s estudiantes funcionari[oa]s guatemaltec[oa]s jubilad[oa]s maestr[oa]s menores migrantes pacientes pensionad[oa]s personas policias suscriptores trabajador[ea]s usuari[oa]s votantes',
  // El ataque.
  hackeo: 'hackeo jaqueo ransomware ciberataque ciberincidente',
  hackeos: 'hackeos jaqueos ciberataques ciberincidentes',
  golpe: 'ataque',
  golpes: 'ataques incidentes intrusiones vulneraciones',
  incidente: 'incidente',
  vulneracion: 'vulneracion intrusion',
  amenaza: 'amenaza',
  robo: 'robo hurto',
  fuga: 'filtracion fuga secuestro',
  fugas: 'robos filtraciones fugas brechas',
  brecha: 'brecha',
  extraccion: 'extraccion',
  ilegal: 'ilegal ilicit[oa] indebid[oa] autorizad[oa]',
  cibernetico: 'cibernetic[oa]s? informatic[oa]s?',
  ciberseguridad: 'ciberseguridad',
  seguridad: 'seguridad',
  ddos: 'ddos denegacion',
  // También por su nombre los grupos más conocidos, salvo los que son palabras corrientes, como Play.
  hackers:
    'hackers? ciberdelincuentes? cibercriminales anonymous guacamaya lockbit alphv blackcat qilin akira medusa rhysida clop dragonforce ransomhub safepay conti avoslocker krybit',
  /** Sin «informáticos» detrás, un atacante puede llevar pistola. */
  pirata: 'piratas? atacantes? delincuentes? criminales?',
  grupo: 'grupos? banda colectivo',
  malware: 'malware troyano',
  virus: 'virus',
  hackean: 'hackean? hackearon jaquean? jaquearon',
  hackeado: 'hackead[oa]s? jaquead[oa]s?',
  roban: 'roban? robaron',
  filtran: 'filtran? filtraron sustraen? sustrajeron divulgan? divulgaron',
  venden: 'venden? ofrecen? ofrecio',
  desfigura: 'desfiguran? desfiguraron desfiguro',
  cifra: 'cifran? cifro cifraron encriptan? encripto encriptaron infectan? infecto infectaron',
  toma: 'toman? tomaron tomo',
  vulneran: 'vulneran? vulneraron',
  expone: 'exponen? expusieron expuso',
  tumba: 'tumban? tumbaron',
  accede:
    'atacan? atacaron extraen? extrajeron extraido acceden? accedieron accedido publican? publicaron publicado difunden? difundieron secuestran? secuestraron ingresan? ingresaron infiltran? infiltraron apoderan? apoderaron alteran? alteraron modifican? modificaron bloquearon',
  atacada: 'atacad[oa]s?',
  filtrado: 'filtrad[oa]s? robad[oa]s? sustraid[oa]s?',
  vulnerado: 'vulnerad[oa]s?',
  expuesto: 'expuest[oa]s?',
  venta: 'venta',
  adjudica: 'adjudican? adjudicaron atribuyen? atribuyeron',
  reivindica: 'reivindican? reivindicaron',
  podria: 'podrian? pueden? intentan? intentaron quieren buscan amenazan',
  falla: 'falla fallo error descuido vulnerabilidad',
  // Quien lo cuenta.
  confirma:
    'confirman? confirmo confirmaron reconocen? reconocio reconocieron admiten? admitio admitieron',
  confirmado:
    'confirmad[oa]s? reconocid[oa]s? reportad[oa]s? detectad[oa]s? investigad[oa]s? registrad[oa]s? denunciad[oa]s?',
  alerta: 'alertas? alertan alertaron advierten? advirtio advirtieron',
  detecta: 'detectan? detecto detectaron',
  investiga: 'investigan? verifican? identifican? identifico analizan?',
  asegura:
    'revelan? revelo revelaron aseguran? aseguro aseguraron afirman? afirmo anuncian? senalan? senalo',
  denuncia: 'denuncian? denuncias denuncio denunciaron informan? informo informaron notifican? avisan?',
  reporta: 'reportan? reporto reportaron reportes?',
  explica:
    'evaluan? presentan? presento detallan? detallo aclaran? aclaro aclararon reaccionan? responden? respondio dicen? dijo dijeron atienden? indican? indico explican? explico sostienen? pronuncian? pronuncio pronunciarse',
  asunto: 'analisis preliminar preliminares investigacion ocurrido sucedido existencia',
  obliga: 'obligan? obligo',
  suspende: 'suspenden? suspendio cancelan? cancelo posponen? pospuso',
  parar: 'suspender cerrar cancelar desconectar apagar interrumpir posponer',
  consta: 'registran? registraron descubren? descubrieron evidencian sospechan? sabe sabemos',
  ocurre: 'ocurren? ocurrio suceden? sucedio produjo',
  hubo: 'hubo hay existe existio',
  haber: 'haber haya hayan hubiera hubieran hubiese fueran',
  niega:
    'niegan? nego negaron descartan? descarto descartaron desmienten? desmintio desmintieron rechazan? rechazo',
  descartado: 'descartad[oa]s? desmentid[oa]s? negad[oa]s? inexistentes?',
  /** Los que hablan por una entidad o por el Estado. */
  cargo:
    'superintendente director directora gerente rector rectora presidente presidenta ministr[oa] viceministr[oa] vocer[oa] portavoz autoridades',
  quien: 'gobierno expertos especialistas investigadores periodistas medios policia fiscalia',
  // Quien lo sufre.
  fue: 'fue es era esta ha habria resulta resulto queda quedo',
  fueron: 'fueron son eran estan han habrian resultaron quedan quedaron',
  sido: 'sido',
  sufre: 'sufre sufrio recibe recibio',
  sufren: 'sufren sufrieron reciben recibieron',
  sufrido: 'sufrido sufrir recibido',
  sufrimos: 'sufrimos recibimos',
  fuimos: 'fuimos',
  enfrenta: 'enfrentan?',
  victima: 'victimas? blanco objeto objetivo',
  golpea:
    'afectan? afecto golpean? golpeo paralizan? paralizo comprometen? comprometio impactan? alcanzan? interrumpen? interrumpio inhabilitan?',
  golpear: 'afectar golpear comprometer exponer paralizar',
  deja: 'dejan? dejo',
  fuera: 'fuera',
  acceso: 'acceso',
  caido: 'afectad[oa]s? comprometid[oa]s? suspendid[oa]s? interrumpid[oa]s? caid[oa]s?',
  cae: 'caen? cayo colapsan? colapso',
  sigue: 'siguen? continuan? permanecen? amanecen? amanecio amanecieron',
  restablece: 'restablecen? reanudan? recuperan? normalizan? rehabilitan?',
  circula: 'circulan? aparecen? aparecio aparecieron',
  internet: 'internet dark deep foros?',
  // Lo que lo niega.
  prueba: 'evidencias? indicios pruebas? senales rastros? confirmar confirmacion',
  falso: 'fals[oa]s? mentira',
  noticia: 'noticias? versiones',
  alarma: 'alarma',
  bulo: 'bulo fake desinformacion montaje',
  cierto: 'cierto verdad real reales',
  integra: 'integr[oa]s? intact[oa]s?',
  encuentra: 'encuentran? encontro',
  trata: 'trata trato debe debio',
  afectacion: 'afectacion afectaciones danos? consecuencias perjuicios?',
  intento: 'intentos?',
  frustra:
    'frustran? frustro bloquean? bloqueo repelen? repelio neutralizan? evitan? evito impiden? impidio',
  frustrado: 'frustrad[oa]s? bloquead[oa]s? repelid[oa]s? neutralizad[oa]s? evitad[oa]s?',
  contenido: 'contenid[oa]s? controlad[oa]s? superad[oa]s?',
  exito: 'exito efecto',
  // Lo que hace dudar del titular.
  ajeno:
    'opinion columna editorial simulacros? simula* ejercicio rumor rumores broma inocentes? hackaton aniversario pelicula documental novela videojuego libro cuento ficcion trama netflix pasaria ocurriria imagina* hipotetic* ladrones asalt* bodegas? etic[oa]s? reto concurso competencia demostracion ensayo diplomado seminario',
  /** Deja el ataque en el aire. */
  conjetura:
    'dudan dudaron hipotesis teorias? mitos? rumora* invent[oa]s? excusas? susto confusion narrativa especula* inminentes? improbables? cuestion',
  /** «Las mafias hackearon la justicia» no habla de computadoras. */
  figurado: 'mafias? corrupcion corrupt[oa]s? coopt* democracia politic[oa]s?',
  /** Con esto cerca, un robo es de los de siempre. */
  fisico:
    'armad[oa]s? mudanza archivador* basurer[oa]s? mensajer[oa]s? vehiculos? camion* motos? motocicletas? oficinas?',
  riesgo: 'temor miedo peligro riesgo',
  estafa:
    'malicios[oa]s? suplant* estaf* phishing engan* copias? haciendose nombre clon* skimming cajeros? gasolineras?',
  suplantacion: 'suplantacion',
  fraude: 'fraude*',
  consejo: 'evitar* preven* protege* consejos? recom* capacit* taller* cursos? charlas? conferencia*',
  aumenta: 'aument* crec* increment* suben? subio bajan? diari[oa]s? represent*',
  cada: 'cada',
  bajo: 'bajo',
  // Lo que habla de otro momento.
  antiguo:
    'cumplen? captur* deten* detien* arrest* conden* sentenci* extradit* absuel* juicio prision imputad[oa]s? acusad[oa]s? ley leyes iniciativa decreto reformas? decada recuento',
  pasado: 'pasad[oa]',
  hace: 'hace',
  anos: 'anos? mes meses',
  dias: 'dias? semanas? horas? minutos? segundos',
  aviso: 'ultim[oa] urgente ahora exclusiv[oa]',
  atras: 'atras tarde',
  tiempo:
    'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre lunes martes miercoles jueves viernes sabado domingo hoy ayer anoche madrugada',
  // Lo que habla de otro sitio. «Rica», «rico» y «unidos» son de Costa Rica, Puerto Rico y Estados Unidos.
  pais: 'mexic* hondur* costarricens* nicaragu* panam* colombi* ecuad* ecuator* bolivi* argentin* paragua* urugua* venez* dominican* salvador* peru* chile* brasil* espan* estadounidens* rica rico unidos? eeuu cuba belice francia ucrania rusia israel iran corea china taiwan japon alemania italia portugal canada india australia europa bogota quito tegucigalpa managua caracas lima medellin sheinbaum bukele boluarte milei noboa sedena shcp curp osiptel conatel mintic sugef ccss cecot',
  gentilicio:
    'rus[oa]s? chino chinos chinas ucranian[oa]s? italian[oa]s? australian[oa]s? canadiens* cuban[oa]s? surcorean[oa]s? norcorean[oa]s? europe[oa]s? britanic[oa]s? filipin[oa]s? latin[oa]s? israelis? irani* frances* aleman* japones* portugues*',
  guatemala: 'guatemala guatemaltec[oa]',
  nacion: 'republica nacion',
  embajada: 'embajada',
  marca: 'sports video music florida miami usa',
  empresa: 'empresas? entidad entidades institucion instituciones proveedor proveedores',
}
