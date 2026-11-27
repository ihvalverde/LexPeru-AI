import 'dotenv/config';
import { randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const C = {
  CIVIL: 'CIVIL',
  PENAL: 'PENAL',
  CONSTITUCION: 'CONSTITUCION',
  LABORAL: 'LABORAL',
  OTROS: 'OTROS',
};
const A = {
  CIVIL: 'CIVIL',
  PENAL: 'PENAL',
  LABORAL: 'LABORAL',
  FAMILIA: 'FAMILIA',
  CONSTITUCIONAL: 'CONSTITUCIONAL',
  ADMINISTRATIVO: 'ADMINISTRATIVO',
};

const categories = [
  {
    slug: 'civil-contratos',
    name: 'Contratos y Obligaciones',
    description: 'Incumplimiento de contratos, deudas, arrendamientos y resolución de obligaciones.',
    area: A.CIVIL,
    icon: 'file-signature',
    color: '#2563EB',
    sortOrder: 1,
  },
  {
    slug: 'civil-danos',
    name: 'Responsabilidad Civil y Daños',
    description: 'Indemnizaciones por daños materiales, personales y morales.',
    area: A.CIVIL,
    icon: 'shield-alert',
    color: '#0EA5E9',
    sortOrder: 2,
  },
  {
    slug: 'penal-patrimonio',
    name: 'Delitos Patrimoniales',
    description: 'Hurto, robo, estafa, apropiación ilícita y defensa del patrimonio.',
    area: A.PENAL,
    icon: 'gavel',
    color: '#DC2626',
    sortOrder: 3,
  },
  {
    slug: 'penal-lesiones',
    name: 'Lesiones y Violencia',
    description: 'Lesiones, violencia familiar y medidas de protección.',
    area: A.PENAL,
    icon: 'heart-pulse',
    color: '#E11D48',
    sortOrder: 4,
  },
  {
    slug: 'laboral-despido',
    name: 'Despido y Beneficios Sociales',
    description: 'Despido arbitrario, beneficios laborales, CTS, gratificaciones y vacaciones.',
    area: A.LABORAL,
    icon: 'briefcase',
    color: '#7C3AED',
    sortOrder: 5,
  },
  {
    slug: 'familia-alimentos',
    name: 'Familia, Alimentos y Tenencia',
    description: 'Pensión de alimentos, tenencia, régimen de visitas y violencia familiar.',
    area: A.FAMILIA,
    icon: 'users',
    color: '#DB2777',
    sortOrder: 6,
  },
  {
    slug: 'constitucional-amparo',
    name: 'Derechos Constitucionales y Amparo',
    description: 'Amparo, habeas corpus, debido proceso y derechos fundamentales.',
    area: A.CONSTITUCIONAL,
    icon: 'landmark',
    color: '#059669',
    sortOrder: 7,
  },
  {
    slug: 'administrativo-procedimiento',
    name: 'Procedimiento y Contencioso Administrativo',
    description: 'Actos administrativos, recursos, silencio administrativo y demanda contencioso administrativa.',
    area: A.ADMINISTRATIVO,
    icon: 'building-2',
    color: '#EA580C',
    sortOrder: 8,
  },
];

const articles = [
  // ------------------------------ CIVIL ------------------------------
  {
    code: C.CIVIL, number: '1351', category: 'civil-contratos',
    title: 'Definición de contrato',
    content: 'Por el contrato, una o varias personas consienten en declarar, de una sola vez o de manera sucesiva, una obligación de dar, hacer o no hacer, con la finalidad de crear, regular, modificar o extinguir una relación jurídica patrimonial.',
    summary: 'Define el contrato como acuerdo de voluntades generador de obligaciones patrimoniales.',
    keywords: ['contrato', 'acuerdo', 'obligacion', 'prestacion', 'voluntad'],
  },
  {
    code: C.CIVIL, number: '1361', category: 'civil-contratos',
    title: 'Obligatoriedad del contrato',
    content: 'Los contratos son obligatorios en cuanto se haya expresado en ellos. Se presume que la declaración expresada en el contrato responde a la voluntad común de las partes y quien niegue esa coincidencia debe probarla.',
    summary: 'Los contratos obligan a las partes conforme a lo pactado; la discordancia debe probarse.',
    keywords: ['contrato', 'obligatorio', 'pacto', 'voluntad', 'prueba'],
  },
  {
    code: C.CIVIL, number: '1362', category: 'civil-contratos',
    title: 'Buena fe contractual',
    content: 'Los contratos deben negociarse, celebrarse y ejecutarse según las reglas de la buena fe y común intención de las partes.',
    summary: 'Impone buena fe en la negociación, celebración y ejecución del contrato.',
    keywords: ['buena fe', 'contrato', 'negociacion', 'ejecucion'],
  },
  {
    code: C.CIVIL, number: '1428', category: 'civil-contratos',
    title: 'Resolución por incumplimiento',
    content: 'En los contratos con prestaciones recíprocas, cuando una de las partes falta al cumplimiento de su prestación, la otra puede solicitar el cumplimiento o la resolución del contrato, más el pago de la indemnización por los daños y perjuicios. La resolución se sujeta a las reglas de los artículos 1430 a 1432.',
    summary: 'Ante incumplimiento, el acreedor puede exigir cumplimiento o resolución más indemnización.',
    keywords: ['incumplimiento', 'resolucion', 'contrato', 'indemnizacion', 'prestaciones recíprocas'],
  },
  {
    code: C.CIVIL, number: '1429', category: 'civil-contratos',
    title: 'Resolución de pleno derecho',
    content: 'La resolución se produce de pleno derecho cuando la parte interesada comunica a la otra que quiere valerse de la cláusula resolutoria expresa contenida en el contrato.',
    summary: 'Regula la resolución automática cuando existe cláusula resolutoria expresa.',
    keywords: ['resolucion', 'pleno derecho', 'clausula resolutoria', 'contrato'],
  },
  {
    code: C.CIVIL, number: '1321', category: 'civil-contratos',
    title: 'Indemnización por inejecución de obligaciones',
    content: 'Queda sujeto a la indemnización de daños y perjuicios quien no ejecuta sus obligaciones por dolo, culpa inexcusable o culpa leve. El resarcimiento por culpa leve se limita a las consecuencias previsibles.',
    summary: 'Fija el deber de indemnizar cuando se incumple una obligación por dolo o culpa.',
    keywords: ['indemnizacion', 'dano', 'perjuicio', 'dolo', 'culpa', 'incumplimiento'],
  },
  {
    code: C.CIVIL, number: '1666', category: 'civil-contratos',
    title: 'Obligaciones del arrendador',
    content: 'El arrendador está obligado a entregar al arrendatario el bien arrendado, con sus accesorios, en el tiempo, lugar y estado convenidos, y a mantenerlo en condiciones de servir para el uso previsto.',
    summary: 'Establece las obligaciones principales del arrendador en el contrato de arrendamiento.',
    keywords: ['arrendamiento', 'arrendador', 'bien', 'entrega', 'alquiler'],
  },
  {
    code: C.CIVIL, number: '1969', category: 'civil-danos',
    title: 'Responsabilidad extracontractual',
    content: 'Aquel que por dolo o culpa causa un daño a otro está obligado a indemnizarlo. El descargo por falta de dolo o culpa corresponde a quien lo alega.',
    summary: 'Regla general de responsabilidad civil por daño causado con dolo o culpa.',
    keywords: ['responsabilidad civil', 'dano', 'indemnizacion', 'dolo', 'culpa', 'extracontractual'],
  },
  {
    code: C.CIVIL, number: '1970', category: 'civil-danos',
    title: 'Responsabilidad por bien o actividad riesgosa',
    content: 'Aquel que mediante un bien riesgoso o peligroso, o por el ejercicio de una actividad riesgosa o peligrosa, causa un daño a otro, está obligado a repararlo.',
    summary: 'Impone responsabilidad objetiva por daños causados mediante bienes o actividades riesgosas.',
    keywords: ['riesgo', 'peligro', 'responsabilidad', 'dano', 'reparacion'],
  },
  {
    code: C.CIVIL, number: '1984', category: 'civil-danos',
    title: 'Daño moral',
    content: 'El daño moral es indemnizado considerando su magnitud y el menoscabo producido a la víctima o a su familia.',
    summary: 'Reconoce la indemnización del daño moral conforme a su magnitud y afectación.',
    keywords: ['dano moral', 'indemnizacion', 'victima', 'familia', 'afectacion'],
  },
  {
    code: C.CIVIL, number: '1985', category: 'civil-danos',
    title: 'Contenido de la indemnización',
    content: 'La indemnización comprende las consecuencias que deriven de la acción u omisión generadora del daño, incluyendo el lucro cesante, el daño a la persona y el daño moral, siempre que exista nexo causal.',
    summary: 'Delimita los conceptos indemnizables: lucro cesante, daño personal y daño moral.',
    keywords: ['indemnizacion', 'lucro cesante', 'dano moral', 'nexo causal', 'perjuicio'],
  },
  {
    code: C.CIVIL, number: '2001', category: 'civil-danos',
    title: 'Plazos de prescripción',
    content: 'Prescriben, salvo disposición diversa de la ley: 1. A los diez años, la acción personal, la acción real, la que nace de una ejecutoria y la de nulidad del acto jurídico. 2. A los siete años, la acción de daños y perjuicios derivados para las partes de la violación de un acto simulado. 3. A los tres años, la acción para el pago de remuneraciones por servicios prestados como consecuencia de vínculo no laboral. 4. A los dos años, la acción de anulabilidad, la acción revocatoria, la acción indemnizatoria por responsabilidad extracontractual y la que corresponda contra los representantes de incapaces derivada del ejercicio del cargo. 5. A los quince años, la acción que proviene de pensión alimenticia.',
    summary: 'Fija los plazos generales de prescripción de acciones personales, reales e indemnizatorias.',
    keywords: ['prescripcion', 'plazo', 'accion personal', 'accion real', 'responsabilidad extracontractual'],
  },

  // ------------------------------ PENAL ------------------------------
  {
    code: C.PENAL, number: '185', category: 'penal-patrimonio',
    title: 'Hurto simple',
    content: 'El que para obtener provecho se apodera ilegítimamente del bien mueble total o parcialmente ajeno, sustrayéndolo del lugar donde se encuentra, será reprimido con pena privativa de libertad no menor de uno ni mayor de tres años.',
    summary: 'Tipifica el apoderamiento ilegítimo de bien mueble ajeno sin violencia contra las personas.',
    keywords: ['hurto', 'apoderamiento', 'bien mueble', 'sustraccion', 'provecho'],
  },
  {
    code: C.PENAL, number: '186', category: 'penal-patrimonio',
    title: 'Hurto agravado',
    content: 'El hurto será reprimido con pena privativa de libertad no menor de tres ni mayor de seis años cuando se realiza durante la noche, con destreza, mediante el concurso de dos o más personas, o respecto de bienes de valor relevante, entre otras circunstancias agravantes.',
    summary: 'Eleva la pena del hurto cuando concurren circunstancias agravantes previstas en la ley.',
    keywords: ['hurto agravado', 'agravante', 'noche', 'concurso', 'pena'],
  },
  {
    code: C.PENAL, number: '188', category: 'penal-patrimonio',
    title: 'Robo',
    content: 'El que se apodera ilegítimamente de un bien mueble total o parcialmente ajeno, sustrayéndolo del lugar donde se encuentra, empleando violencia contra la persona o amenazándola con un peligro inminente para su vida o integridad física, será reprimido con pena privativa de libertad no menor de tres ni mayor de ocho años.',
    summary: 'Tipifica el robo: apoderamiento con violencia o amenaza contra la persona.',
    keywords: ['robo', 'violencia', 'amenaza', 'apoderamiento', 'integridad'],
  },
  {
    code: C.PENAL, number: '189', category: 'penal-patrimonio',
    title: 'Robo agravado',
    content: 'El robo será reprimido con pena privativa de libertad no menor de doce ni mayor de veinte años cuando se comete con armas, por dos o más personas, en casa habitada, durante la noche, o cuando se causa grave daño a la integridad física de la víctima, entre otros supuestos.',
    summary: 'Incrementa severamente la pena del robo cuando concurren agravantes como armas o pluralidad de agentes.',
    keywords: ['robo agravado', 'armas', 'casa habitada', 'pluralidad', 'pena'],
  },
  {
    code: C.PENAL, number: '190', category: 'penal-patrimonio',
    title: 'Apropiación ilícita',
    content: 'El que, en su provecho o de un tercero, se apropia indebidamente de un bien mueble, una suma de dinero o un valor que ha recibido en depósito, comisión, administración u otro título semejante que produzca obligación de devolver, será reprimido con pena privativa de libertad no menor de dos ni mayor de cuatro años.',
    summary: 'Sanciona la apropiación de bienes recibidos con obligación de devolución.',
    keywords: ['apropiacion ilicita', 'deposito', 'devolucion', 'dinero', 'administracion'],
  },
  {
    code: C.PENAL, number: '196', category: 'penal-patrimonio',
    title: 'Estafa',
    content: 'Comete estafa el que procura para sí o para otro un provecho ilícito en perjuicio de tercero, induciendo o manteniendo en error al agraviado mediante engaño, astucia o abuso de confianza, y será reprimido con pena privativa de libertad no menor de uno ni mayor de seis años.',
    summary: 'Tipifica la estafa como obtención de provecho ilícito mediante engaño.',
    keywords: ['estafa', 'engano', 'provecho ilicito', 'error', 'abuso de confianza'],
  },
  {
    code: C.PENAL, number: '197', category: 'penal-patrimonio',
    title: 'Estafa agravada',
    content: 'La estafa será reprimida con pena privativa de libertad no menor de cuatro ni mayor de ocho años cuando el delito se comete mediante la utilización de tecnología, suplantación de identidad, o afectando bienes de especial valor, entre otros supuestos agravados.',
    summary: 'Agrava la estafa en supuestos como fraude digital o suplantación de identidad.',
    keywords: ['estafa agravada', 'tecnologia', 'suplantacion', 'fraude', 'pena'],
  },
  {
    code: C.PENAL, number: '121', category: 'penal-lesiones',
    title: 'Lesiones graves',
    content: 'El que causa a otro daño grave en el cuerpo o en la salud, poniendo en peligro inminente su vida o generando incapacidad para el trabajo, será reprimido con pena privativa de libertad no menor de cuatro ni mayor de ocho años.',
    summary: 'Sanciona las lesiones que ponen en peligro la vida o generan incapacidad relevante.',
    keywords: ['lesiones graves', 'salud', 'peligro', 'incapacidad', 'pena'],
  },
  {
    code: C.PENAL, number: '122', category: 'penal-lesiones',
    title: 'Lesiones leves',
    content: 'El que causa a otro un daño en el cuerpo o en la salud que requiera asistencia médica o descanso, sin configurar lesiones graves, será reprimido con pena privativa de libertad no mayor de tres años o con prestación de servicios a la comunidad.',
    summary: 'Sanciona lesiones que requieren asistencia médica sin alcanzar gravedad.',
    keywords: ['lesiones leves', 'asistencia medica', 'descanso', 'dano', 'pena'],
  },
  {
    code: C.PENAL, number: '108-B', category: 'penal-lesiones',
    title: 'Feminicidio y violencia contra la mujer',
    content: 'El que mata a una mujer por su condición de tal, en contextos de violencia familiar o de género, será reprimido con pena privativa de libertad no menor de veinte años. La ley también sanciona las lesiones y agresiones en contextos de violencia contra la mujer e integrantes del grupo familiar.',
    summary: 'Tipifica el feminicidio y agravantes por violencia de género y familiar.',
    keywords: ['feminicidio', 'violencia', 'mujer', 'genero', 'familia', 'agresion'],
  },
  {
    code: C.CONSTITUCION, number: '2.15', category: 'laboral-despido',
    title: 'Libertad de trabajo',
    content: 'Toda persona tiene derecho a elegir libremente su trabajo, a la libertad de empresa, comercio e industria, siempre que no se vulnere la ley ni los derechos de terceros.',
    summary: 'Reconoce la libertad de trabajo y de iniciativa económica.',
    keywords: ['libertad de trabajo', 'empresa', 'trabajo', 'constitucion', 'derecho'],
  },
  {
    code: C.CONSTITUCION, number: '2.23', category: 'constitucional-amparo',
    title: 'Libertad personal y derechos conexos',
    content: 'Toda persona tiene derecho a la libertad y seguridad personales, a no ser detenida arbitrariamente y a la libertad de tránsito, residencia y reunión.',
    summary: 'Protege la libertad, seguridad personal y derechos conexos frente a detenciones arbitrarias.',
    keywords: ['libertad personal', 'detencion arbitraria', 'seguridad', 'transito', 'habeas corpus'],
  },
  {
    code: C.CONSTITUCION, number: '2.2', category: 'constitucional-amparo',
    title: 'Igualdad ante la ley',
    content: 'Toda persona tiene derecho a la igualdad ante la ley. Nadie debe ser discriminado por motivo de origen, raza, sexo, idioma, religión, opinión, condición económica o de cualquier otra índole.',
    summary: 'Consagra la igualdad y prohíbe la discriminación.',
    keywords: ['igualdad', 'discriminacion', 'derechos fundamentales', 'constitucion'],
  },
  {
    code: C.CONSTITUCION, number: '24', category: 'laboral-despido',
    title: 'Derecho a la remuneración',
    content: 'El trabajador tiene derecho a una remuneración equitativa y suficiente que procure su bienestar y el de su familia. El pago de la remuneración y de los beneficios sociales tiene prioridad sobre otras obligaciones del empleador.',
    summary: 'Garantiza remuneración equitativa y prioridad de pago de beneficios sociales.',
    keywords: ['remuneracion', 'beneficios sociales', 'trabajador', 'salario', 'prioridad'],
  },
  {
    code: C.CONSTITUCION, number: '25', category: 'laboral-despido',
    title: 'Jornada de trabajo',
    content: 'La jornada ordinaria de trabajo es de ocho horas diarias o cuarenta y ocho horas semanales como máximo. Puede reducirse por convenio o por ley. El trabajo en sobretiempo se remunera con tasa adicional.',
    summary: 'Fija la jornada máxima y el derecho a remuneración por sobretiempo.',
    keywords: ['jornada', 'horas extras', 'sobretiempo', 'trabajo', 'limite'],
  },
  {
    code: C.CONSTITUCION, number: '26', category: 'laboral-despido',
    title: 'Principios del derecho laboral',
    content: 'En la relación laboral se respetan los principios de igualdad de oportunidades, irrenunciabilidad de derechos, continuidad de la relación laboral, primacía de la realidad y protección del trabajador.',
    summary: 'Consagra los principios protectores del derecho del trabajo.',
    keywords: ['principios laborales', 'irrenunciabilidad', 'primacía de la realidad', 'proteccion', 'trabajador'],
  },
  {
    code: C.CONSTITUCION, number: '27', category: 'laboral-despido',
    title: 'Protección contra el despido arbitrario',
    content: 'La ley otorga al trabajador protección adecuada contra el despido arbitrario. El despido sin causa justa o sin seguir el procedimiento legal genera derecho a la reposición o a la indemnización correspondiente.',
    summary: 'Protege al trabajador frente al despido arbitrario mediante reposición o indemnización.',
    keywords: ['despido arbitrario', 'proteccion', 'reposicion', 'indemnizacion', 'trabajador'],
  },
  {
    code: C.CONSTITUCION, number: '139.3', category: 'constitucional-amparo',
    title: 'Debido proceso',
    content: 'Son principios y derechos de la función jurisdiccional la observancia del debido proceso y la tutela jurisdiccional efectiva. Ninguna persona puede ser desviada de la jurisdicción predeterminada por la ley.',
    summary: 'Garantiza debido proceso y tutela jurisdiccional efectiva.',
    keywords: ['debido proceso', 'tutela jurisdiccional', 'juez', 'defensa', 'constitucion'],
  },
  {
    code: C.CONSTITUCION, number: '200.2', category: 'constitucional-amparo',
    title: 'Acción de amparo',
    content: 'La acción de amparo procede contra el hecho u omisión, por parte de cualquier autoridad, funcionario o persona, que vulnera o amenaza los derechos fundamentales distintos de la libertad individual y los derechos constitucionales conexos.',
    summary: 'Regula el amparo como garantía frente a vulneraciones de derechos fundamentales.',
    keywords: ['amparo', 'derechos fundamentales', 'vulneracion', 'garantia', 'constitucion'],
  },
  {
    code: C.CONSTITUCION, number: '200.4', category: 'constitucional-amparo',
    title: 'Habeas corpus',
    content: 'La acción de habeas corpus procede ante el hecho u omisión de cualquier autoridad, funcionario o persona que vulnera o amenaza la libertad individual o los derechos constitucionales conexos.',
    summary: 'Protege la libertad individual mediante el habeas corpus.',
    keywords: ['habeas corpus', 'libertad individual', 'detencion', 'garantia'],
  },
  {
    code: C.CONSTITUCION, number: '200.5', category: 'constitucional-amparo',
    title: 'Habeas data',
    content: 'La acción de habeas data procede contra el hecho u omisión de cualquier autoridad, funcionario o persona que vulnera o amenaza los derechos de acceso a la información pública, rectificación, supresión o confidencialidad de datos personales.',
    summary: 'Garantiza el acceso a la información y la protección de datos personales.',
    keywords: ['habeas data', 'datos personales', 'informacion publica', 'privacidad'],
  },

  // --------------------------- ADMINISTRATIVO ------------------------
  {
    code: C.OTROS, number: '27444, art. III', category: 'administrativo-procedimiento',
    title: 'Finalidad de la Ley del Procedimiento Administrativo General',
    content: 'La presente Ley tiene por finalidad establecer el régimen jurídico aplicable para que la actuación de la Administración Pública sirva a la protección del interés general, garantizando los derechos e intereses de los administrados y con sujeción al ordenamiento constitucional y jurídico en general.',
    summary: 'Fija la finalidad de la Ley 27444: proteger el interés general y los derechos de los administrados.',
    keywords: ['procedimiento administrativo', 'administracion publica', 'interes general', 'administrado', 'ley 27444'],
    source: 'Ley 27444, Texto Único Ordenado, artículo III',
  },
  {
    code: C.OTROS, number: '27444, art. 207', category: 'administrativo-procedimiento',
    title: 'Recursos administrativos',
    content: 'Los recursos administrativos son: a) recurso de reconsideración; b) recurso de apelación. Solo en caso de que por ley o decreto legislativo se establezca expresamente, cabe la interposición del recurso administrativo de revisión. El término para interponer los recursos es de quince (15) días perentorios y deben resolverse en el plazo de treinta (30) días, con excepción del recurso de reconsideración, que se resuelve en quince (15) días.',
    summary: 'Define los recursos de reconsideración y apelación y el plazo de quince días para interponerlos.',
    keywords: ['recurso administrativo', 'reconsideracion', 'apelacion', 'plazo', 'acto administrativo'],
    source: 'Ley 27444, Texto Único Ordenado, artículo 207',
  },
  {
    code: C.OTROS, number: '27444, art. 218', category: 'administrativo-procedimiento',
    title: 'Agotamiento de la vía administrativa',
    content: 'Los actos administrativos que agotan la vía administrativa podrán ser impugnados ante el Poder Judicial mediante el proceso contencioso administrativo. Agotan la vía, entre otros supuestos, el acto respecto del cual no proceda impugnación ante autoridad superior, el acto o silencio producido con motivo de un recurso de apelación y los actos de los tribunales o consejos administrativos regidos por leyes especiales.',
    summary: 'Determina cuándo un acto administrativo habilita acudir al proceso contencioso administrativo.',
    keywords: ['agotamiento de via', 'acto administrativo', 'silencio administrativo', 'contencioso administrativo'],
    source: 'Ley 27444, Texto Único Ordenado, artículo 218',
  },
  {
    code: C.OTROS, number: '27584, art. 1', category: 'administrativo-procedimiento',
    title: 'Finalidad del proceso contencioso administrativo',
    content: 'La acción contencioso administrativa prevista en el artículo 148 de la Constitución Política tiene por finalidad el control jurídico por el Poder Judicial de las actuaciones de la administración pública sujetas al derecho administrativo y la efectiva tutela de los derechos e intereses de los administrados.',
    summary: 'El proceso contencioso administrativo somete a control judicial las actuaciones administrativas.',
    keywords: ['contencioso administrativo', 'control judicial', 'administracion publica', 'tutela', 'ley 27584'],
    source: 'Ley 27584, Texto Único Ordenado, artículo 1',
  },
  {
    code: C.OTROS, number: '27584, art. 4', category: 'administrativo-procedimiento',
    title: 'Actuaciones impugnables',
    content: 'Procede la demanda contra toda actuación realizada en ejercicio de potestades administrativas. Son impugnables los actos administrativos y cualquier otra declaración administrativa, el silencio administrativo, la inercia y cualquier otra omisión de la administración pública, la actuación material que no se sustenta en acto administrativo y la actuación material de ejecución que transgrede el ordenamiento jurídico.',
    summary: 'Enumera las actuaciones administrativas que pueden impugnarse judicialmente.',
    keywords: ['actuacion impugnable', 'acto administrativo', 'silencio administrativo', 'omision', 'contencioso'],
    source: 'Ley 27584, Texto Único Ordenado, artículo 4',
  },
  {
    code: C.OTROS, number: '27584, art. 5', category: 'administrativo-procedimiento',
    title: 'Pretensiones del proceso contencioso administrativo',
    content: 'En el proceso contencioso administrativo se puede solicitar la declaración de nulidad, total o parcial, o la ineficacia de actos administrativos; el reconocimiento o restablecimiento del derecho o interés jurídicamente tutelado; el cese de una actuación material sin sustento en acto administrativo; que se ordene a la administración una determinada actuación a la que esté obligada; y la indemnización por el daño causado, siempre que se plantee acumulativamente a otra pretensión.',
    summary: 'Detalla las pretensiones que pueden formularse en la demanda contencioso administrativa.',
    keywords: ['pretensiones', 'nulidad', 'restablecimiento', 'indemnizacion', 'contencioso administrativo'],
    source: 'Ley 27584, Texto Único Ordenado, artículo 5',
  },

  // ----------------------------- LABORAL -----------------------------
  {
    code: C.LABORAL, number: '34', category: 'laboral-despido',
    title: 'Indemnización por despido arbitrario (LPCL)',
    content: 'El trabajador despedido arbitrariamente tiene derecho a una indemnización equivalente a una remuneración y media ordinaria mensual por cada año completo de servicios, con un máximo de doce remuneraciones. En contratos a plazo determinado la indemnización se calcula por los meses dejados de laborar.',
    summary: 'Fija la indemnización por despido arbitrario según la LPCL (D.S. 003-97-TR).',
    keywords: ['despido arbitrario', 'indemnizacion', 'remuneracion', 'lpcl', 'beneficios'],
    source: 'D.S. 003-97-TR - Ley de Productividad y Competitividad Laboral, art. 34',
  },
  {
    code: C.LABORAL, number: '22', category: 'laboral-despido',
    title: 'Periodo de prueba',
    content: 'El periodo de prueba es de tres meses y puede extenderse hasta seis meses para personal calificado o de confianza. Durante este periodo el empleador puede resolver el contrato sin expresión de causa ni pago de indemnización.',
    summary: 'Regula el periodo de prueba de tres a seis meses en el régimen laboral privado.',
    keywords: ['periodo de prueba', 'tres meses', 'contrato', 'empleador', 'trabajador'],
    source: 'D.S. 003-97-TR - LPCL, art. 22',
  },
  {
    code: C.LABORAL, number: '24', category: 'laboral-despido',
    title: 'Causas justas de despido',
    content: 'Son causas justas de despido relacionadas con la capacidad del trabajador el deficiente desempeño, la falta de aptitud o la enfermedad, y las relacionadas con su conducta: faltas graves, impuntualidad reiterada, abandono de trabajo, entre otras. El despido debe seguir el procedimiento legal.',
    summary: 'Enumera las causas justas de despido por capacidad y conducta del trabajador.',
    keywords: ['despido justificado', 'causas', 'conducta', 'capacidad', 'procedimiento'],
    source: 'D.S. 003-97-TR - LPCL, art. 24',
  },
  {
    code: C.LABORAL, number: 'D.Leg. 650', category: 'laboral-despido',
    title: 'Compensación por tiempo de servicios (CTS)',
    content: 'La CTS tiene por objeto proteger al trabajador y a su familia frente a la eventualidad de cese. Se deposita semestralmente en la entidad financiera elegida por el trabajador y se calcula sobre la remuneración computable.',
    summary: 'Explica la finalidad y depósito semestral de la CTS.',
    keywords: ['cts', 'compensacion', 'deposito', 'semestral', 'beneficios sociales'],
    source: 'D. Leg. 650, art. 1 y modificatorias',
  },
  {
    code: C.LABORAL, number: 'Ley 27735', category: 'laboral-despido',
    title: 'Gratificaciones legales',
    content: 'El trabajador tiene derecho a gratificaciones por Fiestas Patrias y Navidad, equivalentes a una remuneración mensual cada una, siempre que cumpla el tiempo de servicios requerido. Las gratificaciones no están sujetas a descuentos previsionales.',
    summary: 'Reconoce gratificaciones anuales de julio y diciembre.',
    keywords: ['gratificaciones', 'fiestas patrias', 'navidad', 'remuneracion', 'beneficios'],
    source: 'Ley 27735 y su reglamento',
  },
  {
    code: C.LABORAL, number: 'D.Leg. 713', category: 'laboral-despido',
    title: 'Descanso vacacional remunerado',
    content: 'El trabajador que cumple un año completo de servicios tiene derecho a treinta días calendario de descanso vacacional remunerado. La remuneración vacacional se calcula sobre la remuneración ordinaria del trabajador.',
    summary: 'Establece el derecho a 30 días de vacaciones tras un año de servicios.',
    keywords: ['vacaciones', 'descanso', 'treinta dias', 'remuneracion', 'beneficios'],
    source: 'D. Leg. 713 y modificatorias',
  },
  {
    code: C.LABORAL, number: 'Ley 29497', category: 'laboral-despido',
    title: 'Proceso laboral y competencia',
    content: 'Los conflictos laborales individuales se tramitan conforme a la Nueva Ley Procesal del Trabajo. Los juzgados de paz letrado conocen pretensiones de menor cuantía y los juzgados especializados las de mayor cuantía, con audiencias únicas y orales.',
    summary: 'Define la vía procesal laboral y la competencia de los juzgados.',
    keywords: ['proceso laboral', 'demanda', 'juzgado', 'competencia', 'audiencia'],
    source: 'Ley 29497 - Nueva Ley Procesal del Trabajo',
  },

  // ----------------------------- FAMILIA -----------------------------
  {
    code: C.CIVIL, number: '472', category: 'familia-alimentos',
    title: 'Concepto de alimentos',
    content: 'Se entiende por alimentos lo que es indispensable para el sustento, habitación, vestido, educación, instrucción y capacitación para el trabajo, asistencia médica y psicológica y recreación del menor. Los alimentos comprenden también los gastos del embarazo de la madre desde la concepción.',
    summary: 'Define el contenido y alcance de la obligación alimentaria.',
    keywords: ['alimentos', 'pension', 'menor', 'educacion', 'salud', 'sustento'],
  },
  {
    code: C.CIVIL, number: '474', category: 'familia-alimentos',
    title: 'Obligación alimentaria de los padres',
    content: 'Los padres están obligados a proveer al sostenimiento, protección, educación y formación de sus hijos menores, así como a brindarles asistencia cuando no puedan valerse por sí mismos.',
    summary: 'Establece el deber de los padres de sostener y educar a sus hijos menores.',
    keywords: ['alimentos', 'padres', 'hijos', 'sostenimiento', 'educacion'],
  },
  {
    code: C.CIVIL, number: '348', category: 'familia-alimentos',
    title: 'Divorcio: disolución del vínculo matrimonial',
    content: 'El divorcio disuelve el vínculo del matrimonio. Puede declararse por sentencia judicial, por resolución de alcaldía en los supuestos de separación convencional y divorcio ulterior, o por acta notarial en el divorcio municipal o notarial conforme a la ley.',
    summary: 'Establece que el divorcio disuelve el vínculo matrimonial y las vías para declararlo.',
    keywords: ['divorcio', 'vinculo matrimonial', 'disolucion', 'matrimonio', 'familia'],
  },
  {
    code: C.OTROS, number: 'Ley 31590', category: 'familia-alimentos',
    title: 'Tenencia compartida (Ley 31590)',
    content: 'La Ley 31590 promueve la tenencia compartida como alternativa cuando ambos padres están en condiciones de ejercer corresponsablemente el cuidado del menor, evaluando el interés superior del niño y la estabilidad que se le pueda brindar.',
    summary: 'Promueve la tenencia compartida y la corresponsabilidad parental.',
    keywords: ['tenencia compartida', 'corresponsabilidad', 'menor', 'ley 31590'],
    source: 'Ley 31590',
  },
  {
    code: C.PENAL, number: 'Ley 30364', category: 'penal-lesiones',
    title: 'Medidas de protección (Ley 30364)',
    content: 'La Ley 30364 establece medidas de protección inmediatas para víctimas de violencia contra la mujer e integrantes del grupo familiar, incluyendo el retiro del agresor del domicilio, prohibición de acercamiento, atención médica y medidas de protección económica.',
    summary: 'Regula medidas inmediatas de protección frente a la violencia familiar.',
    keywords: ['violencia familiar', 'medidas de proteccion', 'victima', 'agresor', 'ley 30364'],
    source: 'Ley 30364',
  },
];

const templates = {
  'civil-contratos': [
    ['Recopilar documentos y pruebas', 'Reúna el contrato, comprobantes de pago, comunicaciones y cualquier evidencia del incumplimiento. Identifique el domicilio del obligado y el monto adeudado.', 'Ciudadano', 15, 'Antes de iniciar', 'Art. 196 CPC (carga de la prueba)', false],
    ['Requerimiento notarial o carta de intimación', 'Envíe una carta notarial requiriendo el cumplimiento o la resolución del contrato, otorgando un plazo razonable. Conserve el cargo de entrega.', 'Notaría / Abogado', 7, 'Plazo razonable 5-15 días', 'Art. 1428 CC', false],
    ['Conciliación extrajudicial', 'Acuda a un centro de conciliación gratuita o privada para buscar un acuerdo. La conciliación es requisito de procedibilidad en materias conciliables.', 'Centro de Conciliación', 30, 'Hasta 30 días', 'Ley 26872', false],
    ['Demanda ante Juzgado Civil', 'Presente la demanda con los requisitos del art. 424 del CPC, ofreciendo pruebas y calculando la indemnización. Verifique el plazo de prescripción.', 'Juzgado Civil / Paz Letrado', 30, 'Prescripción: 10 años (art. 2001 CC)', 'Arts. 424 y 425 CPC', false],
    ['Audiencia y sentencia', 'El juez califica la demanda, convoca audiencia y emite sentencia. Contra la sentencia procede apelación dentro del plazo legal.', 'Juzgado Civil', 90, 'Según calendario judicial', 'Arts. 463 y 365 CPC', false],
    ['Ejecución de sentencia', 'Si no se cumple voluntariamente, solicite la ejecución forzada de la sentencia y las medidas cautelares que correspondan.', 'Juzgado Civil', 60, 'Tras sentencia firme', 'Art. 715 CPC', true],
  ],
  'civil-danos': [
    ['Documentar el daño y el nexo causal', 'Reúna fotografías, informes médicos, presupuestos, denuncias y testigos. Determine el daño emergente, lucro cesante y daño moral.', 'Ciudadano', 15, 'Inmediato', 'Art. 1985 CC', false],
    ['Identificar al responsable y su seguro', 'Determine si el daño provino de una persona, empresa o actividad riesgosa y verifique la existencia de seguros o responsabilidad solidaria.', 'Abogado', 10, 'Antes de demandar', 'Arts. 1969 y 1970 CC', false],
    ['Carta notarial de indemnización', 'Requiera el pago de la indemnización extrajudicialmente, precisando los hechos y montos. Guarde la respuesta.', 'Notaría', 7, 'Plazo 10 días', 'Art. 1969 CC', false],
    ['Conciliación extrajudicial', 'Intente un acuerdo conciliatorio. Si no hay acuerdo, el acta permitirá acreditar la controversia.', 'Centro de Conciliación', 30, 'Hasta 30 días', 'Ley 26872', false],
    ['Demanda civil de indemnización', 'Interponga demanda ante el juzgado competente, acreditando el daño, la culpa o el riesgo y el nexo causal. Cuantifique los conceptos.', 'Juzgado Civil', 30, 'Prescripción: 2 años (art. 2001, inc. 4 CC)', 'Arts. 1969, 1984 y 1985 CC', false],
    ['Audiencia, sentencia y ejecución', 'Acredite los hechos en audiencia y solicite la ejecución de la sentencia si no se paga voluntariamente.', 'Juzgado Civil', 120, 'Según proceso', 'CPC', true],
  ],
  'penal-patrimonio': [
    ['Denuncia inmediata', 'Presente la denuncia ante la comisaría o fiscalía con los datos del hecho, bienes afectados y posibles autores. Solicite copia de la denuncia.', 'Comisaría / Fiscalía', 1, 'Inmediato', 'Art. 326 CPP', false],
    ['Diligencia preliminar', 'La fiscalía realiza diligencias urgentes: entrevistas, inspección, pericias y recolección de videos o testigos. Aporte toda la evidencia disponible.', 'Fiscalía Penal', 20, 'Hasta 60 días', 'Art. 330 CPP', false],
    ['Investigación preparatoria', 'Formalizada la investigación, la fiscalía reúne pruebas y determina responsabilidades. La víctima puede constituirse en actor civil.', 'Fiscalía Penal', 120, 'Plazo legal 120 días ampliable', 'Arts. 336 y 342 CPP', false],
    ['Acusación y etapa intermedia', 'La fiscalía formula acusación o sobresee. En la etapa intermedia se controla la acusación y se admiten pruebas.', 'Juzgado de Investigación Preparatoria', 30, 'Según calendario', 'Arts. 349 y 352 CPP', false],
    ['Juicio oral', 'Se realiza el juicio oral con debate de pruebas. La víctima puede solicitar reparación civil.', 'Juzgado Penal Colegiado / Unipersonal', 90, 'Según agenda judicial', 'Arts. 356 y siguientes CPP', false],
    ['Sentencia y apelación', 'Contra la sentencia procede recurso de apelación. Si se declara fundada la reparación civil, solicite su ejecución.', 'Sala Penal Superior', 30, 'Apelación: 5 días', 'Arts. 394 y 416 CPP', true],
  ],
  'penal-lesiones': [
    ['Atención médica y certificado', 'Reciba atención médica inmediata y solicite el certificado médico legal. Documente las lesiones con fotografías y testigos.', 'Centro de Salud / IML', 1, 'Inmediato', 'Ley 30364', false],
    ['Denuncia y medidas de protección', 'Denuncie ante la comisaría o fiscalía y solicite medidas de protección inmediatas si existe riesgo. La policía debe recibir la denuncia sin demora.', 'Comisaría / Fiscalía', 1, 'Inmediato', 'Arts. 9 y 16 Ley 30364', false],
    ['Evaluación fiscal', 'La fiscalía evalúa el tipo penal (lesiones leves o graves) y dispone diligencias. Puede citarse al agresor y dictarse medidas cautelares.', 'Fiscalía Penal', 15, 'Hasta 60 días', 'Art. 121 y 122 CP', false],
    ['Proceso penal', 'Según la gravedad, el caso puede tramitarse como proceso inmediato o investigación preparatoria. La víctima puede solicitar reparación civil.', 'Juzgado Penal', 90, 'Según vía procesal', 'CPP', false],
    ['Sentencia y protección', 'Solicite el mantenimiento de las medidas de protección y la reparación civil. Coordine con la UDAVIT para acompañamiento.', 'Juzgado / UDAVIT', 30, 'Según proceso', 'Ley 30364', true],
  ],
  'laboral-despido': [
    ['Reunir pruebas de la relación laboral', 'Conserve contrato, boletas de pago, correos, registros de asistencia, mensajes y testigos. Identifique la fecha de ingreso, cargo y remuneración.', 'Trabajador', 10, 'Inmediato', 'Art. 26 Constitución', false],
    ['Carta notarial al empleador', 'Envíe carta notarial solicitando explicaciones, reposición o pago de beneficios. Deje constancia de la fecha de cese y de la deuda.', 'Notaría', 7, 'Plazo razonable 5-10 días', 'Art. 27 Constitución', false],
    ['Conciliación administrativa', 'Acuda a la oficina de conciliación del MTPE o SUNAFIL según corresponda. La conciliación puede ser requisito previo en algunos supuestos.', 'MTPE / SUNAFIL', 20, 'Hasta 30 días', 'Ley 29497', false],
    ['Demanda laboral', 'Presente demanda ante el juzgado de trabajo o paz letrado según la cuantía. Incluya indemnización, beneficios sociales e intereses.', 'Juzgado de Trabajo', 30, 'Prescripción: 4 años', 'Arts. 34 y 22 LPCL', false],
    ['Audiencia única', 'Se realiza audiencia de conciliación, juzgamiento y actuación de pruebas. Lleve todos los originales y testigos.', 'Juzgado de Trabajo', 60, 'Según calendario', 'Ley 29497', false],
    ['Sentencia y apelación', 'Contra la sentencia procede apelación. Si es favorable, solicite ejecución y pago de intereses.', 'Juzgado / Sala Laboral', 30, 'Apelación: 5 días', 'Ley 29497', true],
    ['Ejecución de la sentencia', 'Solicite embargo de cuentas o bienes del empleador si no cumple. Puede intervenir SUNAFIL en fiscalización paralela.', 'Juzgado de Trabajo', 60, 'Tras sentencia firme', 'CPC', true],
  ],
  'familia-alimentos': [
    ['Reunir información del menor y del obligado', 'Reúna partida de nacimiento, DNI, comprobantes de gastos, datos laborales y domicilio del obligado. Determine la necesidad alimentaria.', 'Ciudadano', 10, 'Antes de demandar', 'Art. 472 CC', false],
    ['Intento de acuerdo o conciliación', 'Acuda al centro de conciliación o a la Defensoría Municipal para fijar una pensión provisional. Si hay acuerdo, formalícelo.', 'Centro de Conciliación / DEMUNA', 15, 'Hasta 30 días', 'Ley 26872', false],
    ['Demanda de alimentos', 'Presente demanda ante el juzgado de paz letrado o de familia. Solicite pensión provisional desde la admisión de la demanda.', 'Juzgado de Paz Letrado / Familia', 20, 'Sin plazo de prescripción para menores', 'Arts. 472 y 474 CC', false],
    ['Audiencia única', 'Se evalúan ingresos del obligado, necesidades del menor y pruebas. El juez puede fijar una pensión provisional inmediata.', 'Juzgado de Familia', 45, 'Según calendario', 'CPC', false],
    ['Sentencia, apelación y ejecución', 'Cumplida la sentencia, solicite descuento por planilla o ejecución forzada en caso de incumplimiento.', 'Juzgado de Familia', 30, 'Apelación: 3 días', 'CPC', true],
  ],
  'constitucional-amparo': [
    ['Verificar la vulneración y el plazo', 'Identifique el derecho fundamental vulnerado y la autoridad responsable. El plazo para amparo es de 60 días desde la afectación.', 'Ciudadano / Abogado', 5, 'Plazo: 60 días', 'Art. 44 Código Procesal Constitucional', false],
    ['Agotar vías previas cuando corresponda', 'Si se trata de un acto administrativo, verifique si debe agotar la vía administrativa o si existe excepción. Reúna la documentación.', 'Entidad pública', 20, 'Según procedimiento', 'Art. 45 Código Procesal Constitucional', false],
    ['Demanda de amparo', 'Presente la demanda ante el juez constitucional con los hechos, derechos vulnerados y pretensión. Puede solicitar medida cautelar.', 'Juzgado Constitucional', 10, 'Plazo: 60 días', 'Arts. 200.2 Constitución y 44 CPConst.', false],
    ['Admisibilidad y traslado', 'El juez califica la demanda y corre traslado a la autoridad demandada. Se puede convocar audiencia única.', 'Juzgado Constitucional', 15, 'Según calendario', 'Código Procesal Constitucional', false],
    ['Audiencia y sentencia', 'Se debate la vulneración y se emite sentencia. El amparo no suspende el proceso ordinario salvo medida cautelar.', 'Juzgado Constitucional', 45, 'Según proceso', 'Art. 200.2 Constitución', false],
    ['Apelación ante el Tribunal Constitucional', 'La sentencia puede apelarse ante la Sala Superior y, en casos relevantes, llegar al Tribunal Constitucional mediante recurso extraordinario.', 'Sala Constitucional / TC', 60, 'Según plazos procesales', 'Código Procesal Constitucional', true],
  ],
  'administrativo-procedimiento': [
    ['Identificar el acto y el plazo', 'Precise la autoridad, el acto administrativo que le afecta, la fecha de notificación y el plazo de impugnación. Solicite copia del expediente.', 'Ciudadano / Abogado', 5, 'Plazo: 15 días para recursos', 'Arts. 207 y 218 Ley 27444', false],
    ['Interponer recurso administrativo', 'Presente recurso de reconsideración o apelación según corresponda, expresando el agravio y los fundamentos de hecho y derecho.', 'Entidad pública', 15, '15 días perentorios', 'Arts. 207 a 209 Ley 27444', false],
    ['Esperar resolución o silencio', 'La entidad debe resolver el recurso en el plazo legal. Si no responde, verifique el silencio administrativo y su efecto.', 'Entidad pública', 30, '30 días (reconsideración: 15)', 'Art. 207 Ley 27444', false],
    ['Agotar la vía administrativa', 'Confirme que el acto agotó la vía administrativa o que se configura un supuesto habilitante para acudir al Poder Judicial.', 'Entidad pública', 10, 'Según acto', 'Art. 218 Ley 27444', false],
    ['Demanda contencioso administrativa', 'Presente la demanda ante el juez competente, precisando la actuación impugnable y la pretensión. Evalúa medida cautelar.', 'Juzgado Contencioso Administrativo', 30, 'Plazo legal', 'Arts. 1, 4 y 5 Ley 27584', false],
    ['Audiencia, sentencia y ejecución', 'Acredite la ilegalidad o arbitrariedad del acto y solicite el cumplimiento de la sentencia favorable.', 'Juzgado Contencioso Administrativo', 90, 'Según proceso', 'Ley 27584', true],
  ],
};

async function main() {
  console.log('> Seeding LexPeru AI...');

  const categoryMap = {};
  for (const category of categories) {
    const row = await prisma.legalCategory.upsert({
      where: { slug: category.slug },
      update: category,
      create: category,
    });
    categoryMap[category.slug] = row;
  }

  for (const item of articles) {
    const category = categoryMap[item.category];
    await prisma.legalArticle.upsert({
      where: { code_articleNumber: { code: item.code, articleNumber: item.number } },
      update: {
        title: item.title,
        content: item.content,
        summary: item.summary,
        keywords: item.keywords,
        source: item.source ?? null,
        categoryId: category?.id ?? null,
      },
      create: {
        code: item.code,
        articleNumber: item.number,
        title: item.title,
        content: item.content,
        summary: item.summary,
        keywords: item.keywords,
        source: item.source ?? null,
        categoryId: category?.id ?? null,
      },
    });
  }

  await prisma.processTemplate.deleteMany();
  for (const [slug, steps] of Object.entries(templates)) {
    const category = categoryMap[slug];
    if (!category) continue;
    await prisma.processTemplate.createMany({
      data: steps.map((step, index) => ({
        categoryId: category.id,
        order: index + 1,
        title: step[0],
        description: step[1],
        authority: step[2],
        deadlineDays: step[3],
        deadlineLabel: step[4],
        legalBasis: step[5],
        isOptional: step[6],
      })),
    });
  }

  if (process.env.SEED_DEMO_USER === 'true') {
    const demoPassword = process.env.DEMO_PASSWORD || randomBytes(9).toString('base64url');
    const passwordHash = await bcrypt.hash(demoPassword, 10);
    const demo = await prisma.user.upsert({
    where: { email: 'demo@lexperu.ai' },
    update: { fullName: 'Usuario Demo', passwordHash, isActive: true },
    create: {
      email: 'demo@lexperu.ai',
      passwordHash,
      fullName: 'Usuario Demo',
      dni: '12345678',
    },
  });

  const existingCase = await prisma.case.findFirst({ where: { userId: demo.id } });
  if (!existingCase) {
    const laboral = categoryMap['laboral-despido'];
    const createdCase = await prisma.case.create({
      data: {
        reference: 'LEX-2026-DEMO01',
        userId: demo.id,
        categoryId: laboral.id,
        title: 'Despido arbitrario sin carta de preaviso',
        description: 'Trabajé tres años como asistente administrativo. La semana pasada mi empleador me comunicó verbalmente que ya no debía asistir, sin carta ni explicación. No me pagaron la indemnización ni los beneficios de julio.',
        area: 'LABORAL',
        status: 'IN_PROGRESS',
        urgency: 4,
        location: 'Lima',
        aiSummary: 'Se identifica un posible despido arbitrario por falta de causa justa y de procedimiento. Correspondería evaluar la indemnización de la LPCL, los beneficios sociales pendientes y una eventual demanda laboral.',
        confidence: 0.82,
        entities: {
          people: ['Trabajador', 'Empleador'],
          organizations: ['Empleador'],
          amounts: [],
          dates: ['semana pasada'],
          locations: ['Lima'],
          legalConcepts: ['despido arbitrario', 'indemnización', 'beneficios sociales'],
        },
        legalRoute: {
          via: 'Vía laboral - Juzgado de Trabajo',
          authority: 'Juzgado de Trabajo de Lima',
          estimatedDuration: '8 a 14 meses',
          riskLevel: 'medio',
          recommendations: [
            'Solicitar copia de boletas y contrato',
            'Enviar carta notarial al empleador',
            'Acudir a conciliación del MTPE',
          ],
        },
      },
    });

    const articleRows = await prisma.legalArticle.findMany({
      where: { OR: [{ code: 'LABORAL', articleNumber: '34' }, { code: 'CONSTITUCION', articleNumber: '27' }, { code: 'LABORAL', articleNumber: '22' }] },
    });
    for (const article of articleRows) {
      await prisma.caseArticle.create({
        data: {
          caseId: createdCase.id,
          articleId: article.id,
          relevance: article.articleNumber === '34' ? 0.92 : 0.78,
          reasoning: 'Norma directamente aplicable al supuesto de despido sin causa justa.',
        },
      });
    }

    const stepDefs = templates['laboral-despido'];
    await prisma.caseStep.createMany({
      data: stepDefs.map((step, index) => ({
        caseId: createdCase.id,
        order: index + 1,
        title: step[0],
        description: step[1],
        authority: step[2],
        deadlineDays: step[3],
        deadlineLabel: step[4],
        legalBasis: step[5],
        status: index === 0 ? 'COMPLETED' : index === 1 ? 'IN_PROGRESS' : 'PENDING',
        completedAt: index === 0 ? new Date() : null,
      })),
    });

    await prisma.caseMessage.createMany({
      data: [
        { caseId: createdCase.id, role: 'user', content: 'Mi empleador me dijo verbalmente que no vuelva. ¿Qué puedo hacer?' },
        { caseId: createdCase.id, role: 'assistant', content: 'Según la LPCL, el despido sin causa justa ni procedimiento configura despido arbitrario. Recomiendo reunir pruebas, enviar carta notarial y evaluar la conciliación y la demanda laboral. La indemnización del art. 34 de la LPCL equivale a una remuneración y media por año, con máximo de doce.' },
      ],
    });

    await prisma.document.create({
      data: {
        caseId: createdCase.id,
        userId: demo.id,
        type: 'CARTA_NOTARIAL',
        title: 'Carta notarial de requerimiento laboral',
        content: 'Lima, [FECHA]\n\nSeñor [NOMBRE DEL EMPLEADOR]\nPresente.-\n\nPor medio de la presente me dirijo a usted para requerirle el pago de la indemnización por despido arbitrario y de los beneficios sociales adeudados, así como la entrega de mi certificado de trabajo.\n\nConforme a los hechos, fui despedido verbalmente sin causa justa ni procedimiento legal. En consecuencia, solicito el pago de los montos correspondientes en un plazo de cinco (5) días hábiles, bajo apercibimiento de iniciar las acciones legales que correspondan.\n\nAtentamente,\n[NOMBRE DEL TRABAJADOR]\nDNI [DNI]',
      },
    });
  }
    console.log(`  Demo local: demo@lexperu.ai / ${demoPassword}`);
  } else {
    console.log('> Usuario demo omitido (SEED_DEMO_USER=true para crearlo en local).');
  }

  console.log('> Seed completado.');
}

main()
  .catch((error) => {
    console.error('Error en seed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
