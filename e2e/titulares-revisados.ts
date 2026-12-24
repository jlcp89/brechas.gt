// Titulares inventados por quienes revisaron las reglas para hacerlas fallar. Ninguno cuenta algo que haya pasado.

/** Dicen que han atacado a la entidad. */
export const abren: [titular: string, ids: string][] = [
  ['Sustraen base de datos del Renap', 'renap'],
  ['Hackers divulgan datos de la SAT', 'sat'],
  ['Brecha de seguridad en el Renap', 'renap'],
  ['Hackearon la SAT el pasado lunes', 'sat'],
  ['Usac denuncia ciberataque', 'usac'],
  ['TSE denuncia ataque cibernético', 'tse'],
  ['IGSS reporta un ciberataque', 'igss'],
  ['Ministerio de Finanzas reporta ataque informático', 'minfin'],
  ['Usac denuncia que su página fue hackeada', 'usac'],
  ['Inguat informa que su cuenta de Instagram fue hackeada', 'inguat'],
  ['Inguat advierte que su página de Facebook fue hackeada', 'inguat'],
  ['Superintendente de la SAT confirma ciberataque', 'sat'],
  ['Director del Renap confirma hackeo', 'renap'],
  ['Presidente del IGSS confirma ataque de ransomware', 'igss'],
  ['Autoridades del IGSS confirman ciberataque', 'igss'],
  ['IGSS: "Sufrimos un ciberataque"', 'igss'],
  ['"Fuimos víctimas de un ciberataque", dice el IGSS', 'igss'],
  ['"Fuimos hackeados", reconoce la SAT', 'sat'],
  ['Renap confirma: "Sí hubo hackeo"', 'renap'],
  ['Tras ciberataque, IGSS suspende atención en consultas externas', 'igss'],
  ['Por ciberataque, Renap suspende emisión de DPI', 'renap'],
  ['Luego de ciberataque, Renap restablece sus servicios', 'renap'],
  ['Renap suspende emisión de DPI por ciberataque', 'renap'],
  ['TSE suspende transmisión de resultados por ciberataque', 'tse'],
  ['Usac suspende clases virtuales por hackeo', 'usac'],
  ['Página del TSE cae por ataque DDoS', 'tse'],
  ['Portal del Renap fuera de línea por ciberataque', 'renap'],
  ['Sistema del IGSS colapsa por ciberataque', 'igss'],
  ['IGSS sigue sin sistema tras ciberataque', 'igss'],
  ['Página del Congreso amanece hackeada', 'congreso'],
  ['Página web del Mineduc permanece hackeada', 'mineduc'],
  ['Página del Congreso sigue hackeada', 'congreso'],
  ['IGSS fue atacado por hackers', 'igss'],
  ['Renap es atacado por ciberdelincuentes', 'renap'],
  ['La página del Congreso fue atacada por hackers', 'congreso'],
  ['Hackers paralizan el Renap', 'renap'],
  ['Hackers toman el control de la cuenta de X del Congreso', 'congreso'],
  ['Hackers se apoderan de la cuenta de Instagram del Inguat', 'inguat'],
  ['Hackers ingresan a los sistemas del Renap', 'renap'],
  ['Hackers infiltran los sistemas del Minex', 'minex'],
  ['Ransomware cifra los sistemas del IGSS', 'igss'],
  ['Ataque de ransomware cifró los servidores del Ministerio de Finanzas', 'minfin'],
  ['Hackers encriptan datos del IGSS y piden rescate', 'igss'],
  ['Un ransomware infectó los sistemas del IGSS', 'igss'],
  ['Hackers alteran página web del Congreso', 'congreso'],
  ['Desfiguran el sitio web de la Usac', 'usac'],
  ['Hackers publican mensaje en página del Mineduc', 'mineduc'],
  ['Hackers publican videos en la página de Facebook del Congreso', 'congreso'],
  ['Hackers filtran millones de documentos del Ejército', 'defensa'],
  ['Guacamaya filtra 5 terabytes de correos del Ministerio de la Defensa', 'defensa'],
  ['Hackers roban 500 GB de información del IGSS', 'igss'],
  ['Hackers roban un millón de registros del TSE', 'tse'],
  ['Roban datos de beneficiarios del Mides', 'mides'],
  ['Filtran datos de derechohabientes del IGSS', 'igss'],
  ['Filtran datos de maestros del Mineduc', 'mineduc'],
  ['Filtran datos de abonados de Tigo', 'tigo'],
  ['Comuna capitalina sufre ciberataque', 'muniguate'],
  ['Banco de Desarrollo Rural sufre ciberataque', 'banrural'],
  ['Ministerio de Agricultura, Ganadería y Alimentación sufre ciberataque', 'maga'],
  ['Ministerio de Comunicaciones, Infraestructura y Vivienda confirma hackeo a sus sistemas', 'civ'],
  ['Hackean nuevamente la página del Congreso', 'congreso'],
  ['Hackean otra vez la página del Congreso', 'congreso'],
  ['Hackean por segunda vez la página del Congreso', 'congreso'],
  ['Hackean anoche el sitio del Mineduc', 'mineduc'],
  ['Lo que se sabe del ciberataque que afectó al IGSS', 'igss'],
  ['El ciberataque que paralizó al Renap', 'renap'],
  ['El hackeo que sufrió la SAT', 'sat'],
  ['Hackers ofrecen datos del Renap por 10 mil dólares', 'renap'],
  ['Renap detecta intrusión en sus sistemas', 'renap'],
  ['SAT confirma acceso indebido a sus sistemas', 'sat'],
  ['Acceso no autorizado a los sistemas de la SAT', 'sat'],
  ['Ciberataques contra el Renap y la SAT', 'renap,sat'],
  ['Renap e IGSS sufren ciberataques', 'igss,renap'],
  ['IGSS confirma ataque a sus sistemas', 'igss'],
  ['Renap denuncia ataque a su página web', 'renap'],
  ['Renap fue hackeado; SAT lo niega', 'renap'],
  ['Hackean al Renap; SAT niega ataque cibernético', 'renap'],
  ['Hackean al Renap; la SAT descarta hackeo', 'renap'],
]

/** No abren un caso, salvo el de la entidad que se admite. */
const porDia = [
  {
    dia: '2026-12-23',
    admite: '',
    titulares: `
      Hackean su cuenta de Banrural y le roban sus ahorros
      Hackearon su cuenta del BAC y le vaciaron los ahorros
      Minfin fue hackeado en gobierno anterior, revela ministro
      Ministerio de Salud sufrió hackeo en la pandemia
      Vicepresidenta recuerda que el Minex fue hackeado
      El día que Anonymous hackeó al Congreso
      Cae hacker que robó datos del Renap
      Hackean al Congreso en Lima
      SAT sufre hackeo, confirma Sheinbaum`,
  },
  {
    dia: '2026-12-23',
    admite: '',
    titulares: `
      Hackeo a la SAT, ¿mito o realidad?
      Hackeo a la SAT no es posible, asegura el superintendente
      Hackeo a la SAT, descartado por las autoridades
      Hackeo a la SAT nunca ocurrió, aclaran fuentes oficiales
      Hackeo a la SAT queda descartado tras revisión técnica
      Hackeo a la SAT fue solo un susto, según técnicos
      Hackeo a la SAT no pasó de un intento
      Ciberataque contra la SAT fue bloqueado a tiempo
      Ciberataque contra el Renap fue neutralizado por técnicos
      Hackeo al TSE es solo una hipótesis, dice el magistrado
      Hackeo al TSE: lo que se rumora en redes
      Hackeo al TSE es un mito, afirma el presidente del tribunal
      Expertos: hackeo a la SAT es cuestión de tiempo
      Expertos: hackeo al Renap es solo cuestión de tiempo
      Según expertos, un ciberataque al TSE es inminente
      Ante un posible hackeo a la SAT, recomiendan cambiar contraseñas
      Por un hackeo al TSE, ¿se podría anular la elección?
      De haber un hackeo al TSE, los resultados no cambiarían
      Que haya un hackeo al TSE es improbable, dicen técnicos
      Un hackeo a la SAT cada hora, revela informe de ciberseguridad
      Un ciberataque al Banguat cada segundo: así se protege el banco central
      Un robo de datos en el IGSS cada semana, según denuncias de afiliados
      Robo de datos de clientes de Banrural creció 30 % este año
      Robo de datos de usuarios de Tigo aumenta un 40 %
      Robo de datos de clientes de Tigo sube 25 % en el último trimestre
      Robo de datos de afiliados del IGSS, un delito en aumento
      Robo de datos en el IGSS representa el 60 % de las denuncias
      Robo de datos de afiliados del IGSS, la denuncia más común en el MP
      El TSE es blanco de un hackeo cada minuto, según magistrado
      La Usac es blanco de un ataque informático por día, revela estudio
      La SAT, objetivo de un hackeo, según hipótesis de expertos
      Aseguran que hackearon la SAT, pero no hay pruebas
      Hackers aseguran haber vulnerado el portal de la SAT, pero no presentan pruebas
      'Hackearon al Renap', dice tuitero sin pruebas
      Tuitero dice que hackearon al Renap, sin aportar pruebas
      'Hackeo' al TSE: diputado presenta teoría sin pruebas
      Ataque de hackers al TSE, la teoría del candidato perdedor
      Hackeo al TSE, la excusa favorita de los perdedores
      Hackeo al IGSS, ¿realidad o excusa para no dar citas?
      Hackeo al Renap no ocurrió, afirma el director ante diputados
      Ciberataque al Mineduc nunca existió, según auditoría
      Ciberataque al Mineduc fue un invento para justificar compra de equipo, acusa sindicato
      Ciberataque contra la Usac, la excusa para cancelar exámenes, según estudiantes
      Hackeo al Renap fue en realidad una falla eléctrica
      Hackeo a la SAT resultó ser error humano
      Hackeo al Congreso resultó ser una falla del proveedor de internet
      Ciberataque a la SAT: técnicos dudan que haya ocurrido
      Hackeo a la SAT, al Renap y al IGSS: lo que dicen los expertos que podría pasar
      Hackeo a la SAT: qué ocurre con sus datos si llega a pasar
      Hackeo de hackers vinculados al Ejército contra periodistas
      Ciberataque de hackers ligados al Ministerio de Gobernación golpea a medios independientes
      Hackeo de un grupo cercano al TSE a cuentas de opositores
      Hackeo de un grupo afín al Mingob contra activistas ambientales
      Ciberataque de atacantes vinculados al Congreso contra periodistas de investigación
      Hackeo de la PNC hacia teléfonos de activistas
      Robo de datos de la PNC en contra de periodistas
      Hackeo a Tigo en Honduras afecta a usuarios guatemaltecos
      Ciberataque a BAC en Costa Rica preocupa a clientes guatemaltecos
      Hackeo a Claro en El Salvador deja sin servicio a guatemaltecos en la frontera
      Ciberataque contra Banco Industrial en El Salvador alerta a guatemaltecos
      Hackeo a Tigo en Panamá preocupa a usuarios guatemaltecos
      Hackeo a BAC Credomatic en Nicaragua alarma a guatemaltecos con cuentas en el extranjero
      Tras hackeo a Tigo en Honduras, usuarios guatemaltecos cambian contraseñas
      Intento de hackeo a Claro en El Salvador alerta a guatemaltecos
      Descartan hackeo a BAC en Costa Rica; clientes guatemaltecos, tranquilos
      Banguat confirma ciberataque contra el sistema bancario
      Banguat confirma ciberataque contra el sistema financiero
      Banguat confirma ataque informático contra el sistema financiero, sin daños a bancos
      SAT denuncia hackeo a páginas web y redes de contadores
      Renap investiga hackeo a plataforma digital que vendía datos
      Banrural alerta sobre hackeo a correos y redes sociales
      Banrural alerta sobre hackeo a perfiles y redes sociales de sus clientes
      Banco Industrial confirma hackeo, pero solo a cuentas de clientes
      BAC confirma hackeo, pero a cuentas de usuarios particulares
      TSE confirma hackeo, pero a partido político
      SAT confirma hackeo el lunes a su proveedor de facturas
      SAT confirma hackeo para robar datos de contribuyentes mediante correos
      Mineduc confirma hackeo para robar datos de maestros mediante mensajes de WhatsApp
      Tigo confirma hackeo a su red de distribuidores
      Claro confirma hackeo a su red de agentes autorizados
      Banrural alerta de hackeo a su app de terceros
      Banguat detecta ciberataque en su red de corresponsales
      Tigo restablece el servicio tras ciberataque, que afectó a Microsoft
      Datos personales del Renap expuestos a hackeos, alerta experto
      Datos personales de afiliados del IGSS expuestos a riesgos por falta de protección
      PDH expone datos sensibles sobre desnutrición infantil
      PDH expone datos sensibles sobre violaciones a derechos de migrantes
      INE expone datos sensibles sobre pobreza en el área rural
      Contraloría expone datos confidenciales sobre plazas fantasma
      Contraloría expone datos personales de alcaldes en su informe anual
      Contraloría expone datos sensibles sobre compras del Ministerio de Salud
      Diputado expone datos personales de funcionarios de la CC
      Diputado expone datos personales de funcionarios del MP en plena sesión
      Periodista expone datos sensibles de la SAT en reportaje
      Documentos confidenciales robados del MP aparecen en un basurero
      Roban documentos confidenciales del MP de un vehículo estacionado
      Robo de documentos confidenciales del Renap en Escuintla
      Roban documentos confidenciales del Minex durante mudanza de oficinas
      Robo de documentos confidenciales del Congreso: se llevan archivadores
      Robo de información en la SAT: se llevan tres computadoras
      Hurto de información en el MP: se llevaron laptops de fiscales
      Roban información de la SAT a mensajero en la zona 9
      Robo de datos en el Mineduc: maestros denuncian que les quitaron sus celulares
      Robo de credenciales del Congreso a periodistas acreditados
      Roban credenciales del Congreso a periodistas en la Plaza de la Constitución
      Atacantes acceden al MP y roban computadoras
      Atacantes armados acceden al Hospital Roosevelt
      Atacantes secuestran a médico del Hospital Roosevelt
      Atacantes secuestran a médicos del IGSS en Escuintla
      Atacantes tumban la red de la PNC en Zona 18
      Filtran información confidencial del MP sobre caso de corrupción
      Filtración de información confidencial del MP revela nombres de testigos
      Filtran información confidencial del Congreso sobre plazas a medios digitales
      Filtración de datos del Congreso: revelan plazas fantasma
      Filtran datos del INE sobre el censo antes de su publicación
      Filtración de datos de la Usac: estudiantes reciben respuestas del examen
      Crimen organizado 'hackeó' al Congreso, afirma analista
      El Congreso fue hackeado por las mafias, según analista
      La CC fue hackeada por el pacto de corruptos, dice exmagistrado
      TSE sufre 'hackeo' político, dice magistrado suplente
      Congreso sufre un hackeo institucional por parte del Ejecutivo, según analista
      El TSE, 'hackeado' por la corrupción, según columnista invitado
      Hackeo a la CC: así cooptaron las mafias la elección de magistrados
      El hackeo al MP: cómo la corrupción tomó la Fiscalía
      El 'hackeo' del Congreso sobre el presupuesto, según economistas
      El 'hackeo' de la SAT para declarar el IVA en minutos
      Usac sufre 'hackeo' en la cancha y pierde 3-0 ante Xelajú
      Robo de datos de votantes en el TSE, la nueva narrativa del fraude
      Ciberataque a congreso médico en la capital
      Hackean congreso virtual de odontólogos
      Hackean congreso virtual de abogados en plena conferencia
      Hackean congreso juvenil evangélico en Mixco
      Hackeo de claro tinte político contra diputados
      Ciberataque en claro desafío a la SIB
      Hackeo en claro mensaje al Gobierno
      Robo de datos de claro valor para el crimen organizado
      Hackean perfiles del ejército digital del oficialismo
      URL hackeada roba datos de usuarios
      Roban datos de clientes de Banrural mediante mensajes de texto
      Roban datos de usuarios de Tigo con mensajes de premios
      Roban datos de afiliados del IGSS con llamadas telefónicas
      Roban datos de contribuyentes de la SAT con correos que piden actualizar información
      Roban datos de cuentahabientes de Banco Industrial a través de WhatsApp
      URL maliciosa roba datos de clientes de Banrural
      Roban datos bancarios de clientes de BAC en restaurantes de la zona 10
      Roban datos bancarios de clientes de Bantrab con préstamos inexistentes
      Hackean cuentas bancarias de clientes de Banrural
      Hackean cuentas bancarias de afiliados del IGSS que cobran pensión
      Venden datos de clientes de Tigo en Facebook
      Venden datos de clientes de Banrural obtenidos en redes sociales
      Venden datos de votantes del TSE recopilados en mítines
      Hackers publican datos del Renap que ya eran públicos
      Ciberdelincuentes difunden datos del TSE ya publicados en su web
      Robo de datos personales de funcionarios del Congreso por agencia de cobros
      Hackers éticos vulneran el sistema de la SAT en una prueba autorizada
      Estudiantes de la Usac vulneran los servidores del Mineduc en competencia de ciberseguridad
      Hackers éticos vulneran el portal del Mineduc en reto organizado por la Usac
      Hackers éticos acceden a la página del TSE en concurso universitario
      Hackers de la UVG hackean la SAT en demostración académica
      Ciberataque al TSE, solo un ensayo previo a las elecciones
      Hackeo al Banguat fue parte de una prueba programada
      Hackeo al Banguat, trama de nueva serie guatemalteca
      Diplomado: hackeo a la SAT como caso de estudio
      Foro: robo de datos en el IGSS y cómo evitarlo
      Punto de vista: el hackeo a la SAT que viene
      INE reconoce brecha de datos sobre población indígena
      Brecha de datos en el Mineduc impide medir la deserción escolar
      Brecha de datos en el Ministerio de Salud dificulta el conteo de casos de dengue
      Brecha de datos en el INE retrasa el censo agropecuario
      Incidente en servidores del IGSS por corto circuito
      Incidente en el servidor del Renap por apagón en la zona 1
      Incidente en la página web del TSE: se cae por exceso de visitas
      Amenaza cibernética a la página web de la SAT, advierte experto
      Expertos alertan de amenaza cibernética al portal del TSE
      Amenaza cibernética a la página web del Banguat, alerta informe regional
      PDH denuncia vulneración de datos personales en el Renap
      Hackeo a la SAT durante el gobierno de Giammattei sigue sin culpables
      Durante el gobierno de Jimmy Morales hackearon al Minex
      Hace meses hackearon al Renap, recuerda diputado
      El año pasado hackearon la SAT, recuerda exfuncionario
      La vez que hackearon la SAT
      Aquella vez que hackearon al Banguat y nadie se enteró
      Hacker que vulneró la SAT da conferencia en la Usac
      Hackeo al Minex: MP pide prisión para exempleado
      En una década, la SAT ha sufrido un hackeo y diez intentos
      Hackearon al TSE?
      Periodistas piden investigar por el hackeo de hackers ligados al Ejército
      Frustran hackeo de hackers ligados al Ejército a periodistas
      Usac reacciona por el hackeo y ofrece expertos a la SAT
      TSE responde por el ciberataque y presta servidores al Renap
      Supuesto hackeo al Renap fue una falla técnica
      Hackeo al Renap resultó ser una falla técnica
      Hackeo al TSE, una teoría sin pruebas
      Hackeo al Renap fue un error humano, dice director
      Ciberataque contra la SAT fue frustrado
      Ciberataque contra la SAT fue bloqueado
      Ciberataque contra la SAT fue neutralizado a tiempo
      Hackeo a la SAT fue descartado por expertos
      Ciberataque contra el IGSS fue contenido sin daños
      Candidato denuncia hackeo al TSE
      Diputado asegura que hackearon al TSE
      Influencer asegura que hackearon el Renap
      Usuario denuncia hackeo a la página del Renap en redes
      SAT reporta hackeo de cuentas de contribuyentes
      Diaco denuncia ciberataque
      Banrural denuncia robo de datos
      Banrural advierte que su cuenta puede ser hackeada
      PNC explica qué hacer si su cuenta fue hackeada
      Banrural: qué hacer si su cuenta fue hackeada
      Exdirector del Renap dice que hubo hackeo
      Presidente del Congreso confirma hackeo
      "Hubo un ciberataque", dice experto sobre el IGSS
      Tras hackeos en el país, SAT suspende su portal
      Tras ciberataque a proveedor, SAT suspende pagos
      SAT suspende el servicio de pagos en bancos por ciberataque
      Portal de la SAT colapsa por ciberataque a su proveedor
      Página del Congreso aparece en lista de sitios vulnerables
      Sede del MP fue atacada por manifestantes
      Hackers toman control de cuentas de clientes de Banrural
      Banrural alerta de malware que roba datos de sus cuentas
      Mineduc publica mensaje en su página
      Ciberdelincuentes roban Q20 millones a Bantrab
      Roban 2 millones de quetzales a Banrural
      El ciberataque que temía la SAT
      El hackeo que podría sufrir el IGSS
      Intrusión en las instalaciones del Renap
      SAT sufre miles de ciberataques al día
      IGSS confirma ataque a su sede
      Hackeo a la SAT nunca ocurrió
      Hackeo a la SAT no ocurrió
      El hackeo a la SAT no existió
      Hackeo a la SAT no sucedió
      Hackeo al Renap no se produjo
      Ciberataque al TSE no es real
      Ciberataque al TSE, inexistente
      Supuesto hackeo a la SAT no fue real
      Hackeo a la SAT fue un invento
      Hackeo a la SAT fue una confusión
      Hackeo a la SAT fue descartado
      Hackeo a la SAT queda descartado
      Hackeo a la SAT, descartado por el MP
      Hackeo a la SAT: Gobierno desmiente
      Hackeo al TSE: magistrados descartan
      Hackeo a la SAT resultó ser una falla técnica
      Supuesto hackeo al TSE era una prueba interna
      Hackeo a la SAT no se confirma
      Hackeo a la SAT no ha sido confirmado
      Hackeo a la SAT sin confirmar
      Hackeo a la SAT, sin confirmación oficial
      Hackeo al TSE aún no ha sido comprobado
      Hackeo a la SAT: MP no encontró evidencia
      Hackeo a la SAT: no hay evidencia
      Hackeo a la SAT, sin pruebas
      Supuesto hackeo al TSE: ni rastro
      Hackeo a la SAT no pasó de un susto
      Investigan si hubo hackeo a la SAT
      No se sabe si hubo hackeo a la SAT
      Dudas sobre si hubo hackeo a la SAT
      MP determinará si hubo hackeo al TSE
      Diputados preguntan si hubo hackeo al Renap
      Nadie sabe si hubo hackeo al Renap
      Expertos dudan que haya hackeo al TSE
      SAT investiga si sus sistemas fueron hackeados
      Ciberataque a la SAT fue repelido
      Ciberataque al Renap fue bloqueado
      Ciberataque al Renap fue frustrado
      Ciberataque al Renap fue neutralizado
      Hackeo a la SAT fue solo un intento
      Ciberataque al Renap no tuvo éxito
      Ciberataque contra el IGSS no tuvo efecto
      SAT niega que sus sistemas hayan sido hackeados
      Ministro niega que la SAT haya sido hackeada
      Ministro niega que hubiera hackeo a la SAT
      TSE niega que fuera hackeado
      IGSS desmiente que datos de afiliados fueran robados
      PGN aclara que no sufrió ningún hackeo
      PGN aclara que no fue hackeada
      Renap desmiente noticia de hackeo
      Renap rechaza versiones de hackeo
      Hackean congreso estudiantil
      Hackean el congreso juvenil de ciberseguridad
      Hackean al Instituto Nacional de Estadística y Censos
      URL, víctima de un ciberataque
      URL hackeada roba datos`,
  },
  {
    dia: '2026-12-23',
    admite: 'mixco',
    titulares: `
      Renap confirma hackeo, pero en la Municipalidad de Mixco`,
  },
  {
    dia: '2026-12-23',
    admite: 'bac',
    titulares: `
      Banrural suspende su app por precaución tras ciberataque, que afectó a BAC`,
  },
  {
    dia: '2026-12-23',
    admite: 'cemaco',
    titulares: `
      Ciberataque a Cemaco y la SIB, en alerta
      Hackeo a Cemaco, Diaco y la SIB, en alerta
      Hackeo a Cemaco y la SIB: qué dice el regulador`,
  },
  {
    dia: '2026-12-23',
    admite: 'banrural',
    titulares: `
      Hackeo a Banrural y la SIB, que ya investiga`,
  },
  {
    dia: '2026-12-23',
    admite: 'claro,tigo',
    titulares: `
      Hackeo a Claro, Tigo y la SIT, en el centro del debate`,
  },
  {
    dia: '2026-12-23',
    admite: 'claro',
    titulares: `
      Ataque DDoS a Claro y la SIT, preocupada, convoca a operadores`,
  },
  {
    dia: '2026-12-23',
    admite: 'usac',
    titulares: `
      Ciberataque de claro corte político golpea a la Usac`,
  },
  {
    dia: '2026-12-23',
    admite: 'igss',
    titulares: `
      Hackean contraloría interna del IGSS`,
  },
  {
    dia: '2026-12-30',
    admite: '',
    titulares: `
      Recuento del año: hackeo a la SAT y al Renap
      Lo que dejó el 2026: hackeo a la SAT`,
  },
  {
    dia: '2026-04-20',
    admite: '',
    titulares: `
      Hackeo a la SAT de enero sigue sin culpables
      Hackeo a la SAT en enero dejó pérdidas millonarias`,
  },
]
export const noAbren = porDia.flatMap(({ dia, admite, titulares }) =>
  titulares
    .trim()
    .split(/\n\s*/)
    .map((titular) => ({ dia, admite: admite.split(','), titular })),
)
