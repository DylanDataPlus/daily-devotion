/* Daily ideas and history suggestions. No network, UI or permissions here. */
globalThis.BetterHusbandDaily = (() => {
  const actions = [
    { id:'coquetear', kind:'message', i:'heart', tag:'COQUETEA', minutes:'Un momento', title:'Procura coquetearle más', desc:'Un cumplido sincero. Una mirada cómplice. Que sepa que te sigue gustando.', tone:'gold' },
    { id:'detalle', kind:'gift', i:'gift', tag:'TEN UN DETALLE', minutes:'Una acción concreta', title:'Si pasas a la tienda, piensa en su antojo favorito.', desc:'Algo que le guste. El detalle empieza por conocerla.', tone:'gold' },
    { id:'mensaje', kind:'message', i:'message', tag:'CONECTA', minutes:'10 segundos', title:'Hazle saber que estás pensando en ella.', desc:'Un mensaje concreto. Un reconocimiento sincero.', tone:'slate' },
    { id:'escucha', kind:'listen', i:'headphones', tag:'ESCUCHA', minutes:'5 minutos', title:'Escucha para entender, no para responder.', desc:'Si algo le molesta, es una oportunidad para mejorar juntos.', tone:'' },
    { id:'agua', kind:'care', i:'water', tag:'CUIDA', minutes:'Un momento', title:'¿Una pausa para tomar agua juntos?', desc:'Acércale un vaso y regálense un respiro.', tone:'' },
    { id:'introspeccion', kind:'listen', i:'leaf', tag:'CRECE', minutes:'5 minutos', title:'Antes de preguntar qué pasa, mira hacia dentro.', desc:'¿Qué puedes escuchar mejor o hacer distinto hoy?', tone:'gold' },
    { id:'agradece', kind:'message', i:'message', tag:'AGRADECE', minutes:'10 segundos', title:'Agradece algo que sueles dar por hecho.', desc:'Lo cotidiano también merece un «gracias por eso».', tone:'slate' },
    { id:'iniciativa', kind:'care', i:'home', tag:'RESUELVE', minutes:'Una tarea', title:'Hazte cargo de algo sin esperar a que te lo pida.', desc:'Elige una tarea de casa y resuélvela de principio a fin.', tone:'' },
    { id:'cita', kind:'date', i:'calendar', tag:'SACA EL PLAN', minutes:'5 minutos', title:'Propón la próxima cita con un plan concreto.', desc:'Piensa en un lugar, una hora y algo que disfruten los dos.', tone:'gold' },
    { id:'respiro', kind:'care', i:'moon', tag:'DA ESPACIO', minutes:'Un momento', title:'Pregúntale qué le haría más ligero el día.', desc:'Escucha su respuesta y ofrece ayuda que puedas cumplir.', tone:'slate' },
    { id:'abrazo', kind:'care', i:'heart', tag:'ACÉRCATE', minutes:'Sin prisa', title:'Si le apetece, regálale un abrazo sin prisas.', desc:'Deja el teléfono y presta atención a cómo está.', tone:'' },
    { id:'acuerdo', kind:'care', i:'check', tag:'CUMPLE', minutes:'Un pendiente', title:'Retoma un acuerdo que quedó pendiente.', desc:'Cumplir lo que dijiste también es una forma de cuidar la relación.', tone:'gold' },
    { id:'cafe', kind:'gift', i:'cup', tag:'CONÓCELA', minutes:'Un detalle', title:'Prepárale algo como a ella le gusta.', desc:'Su café, una cena sencilla o ese antojo que te contó.', tone:'slate' },
    { id:'sin-pantallas', kind:'date', i:'users', tag:'TIEMPO JUNTOS', minutes:'20 minutos', title:'Hagan una pausa juntos, sin pantallas.', desc:'Un paseo o una conversación. Lo importante es estar ahí.', tone:'' },
    { id:'celebra', kind:'message', i:'spark', tag:'RECONOCE', minutes:'Un momento', title:'Celebra algo que haya logrado recientemente.', desc:'Dile qué admiras de su esfuerzo, sin comparaciones.', tone:'gold' },
    { id:'pregunta', kind:'listen', i:'headphones', tag:'INTERÉSATE', minutes:'5 minutos', title:'Retoma algo importante que te haya contado.', desc:'Pregúntale cómo le fue y escucha con atención.', tone:'slate' }
  ];

  function dayNumber(value) {
    if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
      const [y,m,d] = value.split('-').map(Number);
      return Math.floor(Date.UTC(y,m-1,d)/86400000);
    }
    const d = new Date(value);
    return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000);
  }
  function choose(day, origin, offset=0) {
    const elapsed = Math.max(0,dayNumber(day)-dayNumber(origin));
    const start = ((elapsed+Math.max(0,Number(offset)||0))*2)%actions.length;
    return [actions[start],actions[(start+1)%actions.length]];
  }
  function historyNudge({history=[],reminders=[],seen={},excludedIds=[],today,now=new Date()}) {
    const copy = {
      flower:['le diste flores','Sería un buen detalle sorprenderla de nuevo, sin esperar una ocasión.','Llevarle flores a mi pareja.'],
      gift:['tuviste un detalle con ella','¿Qué tal elegir hoy algo que vaya con sus gustos?','Elegir un detalle que le guste.'],
      date:['tuvieron una cita','Sería un buen momento para reservar otro rato para ustedes.','Organizar nuestra próxima cita.'],
      message:['le escribiste algo bonito','Tómate unos segundos para decirle algo que aprecias de ella.','Escribirle un mensaje con intención.']
    };
    // Keep one relevant occurrence per category. The prior version filtered the
    // entire reminder list once for every possible suggestion; these lookups are
    // now O(1), so this stays responsive as a personal history grows.
    const pendingFollowUps = new Set(reminders.filter(r=>!r.done&&r.sourceId).map(r=>r.sourceId));
    const excluded = new Set(excludedIds);
    const latest = new Map();
    for(const entry of history) {
      const stamp = new Date(entry.at);
      if(!copy[entry.kind] || !Number.isFinite(stamp.getTime()) || stamp>now || entry.cycle)continue;
      const previous = latest.get(entry.kind);
      if(!previous || new Date(previous.at)<stamp)latest.set(entry.kind,entry);
    }
    let entry = null;
    for(const candidate of latest.values()){
      const stamp = new Date(candidate.at);
      const age = dayNumber(now)-dayNumber(stamp);
      const alreadySeen = seen[candidate.id] && seen[candidate.id]!==today;
      if(age<10 || age>45 || alreadySeen || pendingFollowUps.has(candidate.id) || excluded.has(candidate.id))continue;
      if(!entry || new Date(entry.at)<stamp)entry=candidate;
    }
    if(!entry)return null;
    const age = dayNumber(now)-dayNumber(new Date(entry.at));
    const [label,body,preset] = copy[entry.kind];
    return {id:entry.id,sourceId:entry.id,age,kind:entry.kind,title:`Hace ${age} días ${label}.`,body,preset};
  }
  function validTime(value){return typeof value==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(value);}
  function schedule(value={}){
    const morning=validTime(value?.morning)?value.morning:'09:00';
    let evening=validTime(value?.evening)?value.evening:'17:00';
    if(morning===evening)evening=morning==='17:00'?'09:00':'17:00';
    return [{id:'morning',time:morning},{id:'evening',time:evening}];
  }
  function dueSlot(now,configured,delivered={}){
    const minute=now.getHours()*60+now.getMinutes();
    const today=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
    const ids=delivered.day===today&&Array.isArray(delivered.ids)?delivered.ids:[];
    return schedule(configured).find(slot=>{const [h,m]=slot.time.split(':').map(Number);return minute===h*60+m&&!ids.includes(slot.id);})||null;
  }
  return Object.freeze({actions,dayNumber,choose,historyNudge,validTime,schedule,dueSlot});
})();
