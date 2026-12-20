/* Spanish pass for the account hub (?lang=es). Exact-match dictionary plus a few number patterns, applied to text nodes
   and aria-label / placeholder / title attributes as they are added. Draft translations: Spanish review is still an open item. */
const D = {
  'Add money': 'Agregar dinero', 'Home': 'Inicio', 'My climb': 'Mi ascenso', 'Accounts': 'Cuentas', 'Your climb': 'Tu ascenso',
  'Base camp. Your climb starts here.': 'Campamento base. Tu ascenso empieza aquí.', 'Everest: Debt freedom': 'Everest: libertad de deudas',
  'debts resolved': 'deudas resueltas', 'resolved so far': 'resuelto hasta ahora', 'estimated to go': 'estimado restante',
  'Your next step': 'Tu siguiente paso', 'Sign your welcome documents': 'Firma tus documentos de bienvenida', 'Two short forms': 'Dos formularios cortos',
  'Your plan': 'Tu plan', 'See it clearly': 'Míralo con claridad', 'Look over your debts': 'Revisa tus deudas', 'See everything you owe in one place before we plan.': 'Mira todo lo que debes en un solo lugar antes de planear.',
  'See all six stages': 'Ver las seis etapas', 'Is now the time': '¿Es el momento?', 'Start light. Your debt plan stays first.': 'Empieza con poco. Tu plan de deudas va primero.',
  'Where do you want to live?': '¿Dónde quieres vivir?', 'Other goals': 'Otras metas', 'Add a goal': 'Agregar una meta', 'Resolution account': 'Cuenta de resolución',
  'Next deposit': 'Próximo depósito', 'Enrolled debt': 'Deuda inscrita', 'Debts remaining': 'Deudas restantes', 'Make your first deposit to start your streak': 'Haz tu primer depósito para empezar tu racha',
  'Deposits and activity': 'Depósitos y actividad', 'Finish sooner': 'Terminar antes', 'Next up the mountain': 'Lo siguiente en la montaña', 'Building funds': 'Reuniendo fondos', 'In negotiation': 'En negociación',
  'Your first deposit starts the clock. We begin once there are enough funds to make a strong offer.': 'Tu primer depósito pone en marcha el reloj. Empezamos cuando haya fondos suficientes para una oferta sólida.',
  'Quick actions': 'Acciones rápidas', 'Transfer': 'Transferir', 'Deposit a check': 'Depositar un cheque', 'Add a bank': 'Agregar un banco', 'Upload a document': 'Subir un documento',
  'Why you are climbing': 'Por qué estás subiendo', 'First thing after:': 'Lo primero después:', 'Your commitment:': 'Tu compromiso:', 'Your next steps': 'Tus siguientes pasos',
  'Download the app': 'Descarga la app', 'Your climb and alerts in your pocket': 'Tu ascenso y alertas en tu bolsillo', 'Start budgeting': 'Empieza tu presupuesto', 'See where your money goes each month': 'Mira a dónde va tu dinero cada mes',
  'Connect your other banks': 'Conecta tus otros bancos', 'See everything in one place': 'Mira todo en un solo lugar', 'Book your welcome call': 'Agenda tu llamada de bienvenida', '15 minutes with your success team': '15 minutos con tu equipo de éxito',
  'Upload any collection letters': 'Sube cartas de cobranza', 'If you have received any': 'Si recibiste alguna', 'Your money': 'Tu dinero', 'All accounts': 'Todas las cuentas', 'Across your accounts': 'En todas tus cuentas',
  'When is my first settlement? What happens if a creditor calls?': '¿Cuándo es mi primer acuerdo? ¿Qué pasa si llama un acreedor?', 'AI assistant': 'Asistente de IA',
  'Details': 'Detalles', 'Later': 'Después', 'Close': 'Cerrar', 'Back': 'Atrás', 'Edit': 'Editar', 'Delete': 'Eliminar', 'Cancel': 'Cancelar', 'Save': 'Guardar', 'Done': 'Listo', 'Continue': 'Continuar', 'Move up': 'Subir', 'Move down': 'Bajar',
  'Your milestones': 'Tus hitos', 'Best estimated order': 'Mejor orden estimado', 'Debt free': 'Libre de deudas', 'Reach the summit sooner': 'Llega antes a la cima', 'A little extra each month can take months off your climb.': 'Un poco extra cada mes puede quitarle meses a tu ascenso.',
  'Your goals': 'Tus metas', 'Get out of debt': 'Salir de las deudas', 'Debt relief program': 'Programa de alivio de deudas', 'Open your plan': 'Abre tu plan', 'Your plan goal': 'Tu meta del plan', 'Your goal': 'Tu meta', 'Draft plan': 'Plan en borrador',
  'Monthly deposit': 'Depósito mensual', 'Deposits made': 'Depósitos hechos', 'Total deposited': 'Total depositado', 'Every deposit is a step up': 'Cada depósito es un paso hacia arriba', 'Recent activity': 'Actividad reciente', 'See all': 'Ver todo', 'Show less': 'Ver menos',
  'Your deposits and milestones will show up here': 'Tus depósitos e hitos aparecerán aquí', 'Nothing yet for this goal': 'Aún no hay nada para esta meta', 'When is my first settlement?': '¿Cuándo es mi primer acuerdo?',
  'Debt relief is always your top priority while you are in the program. Finishing it frees up everything else.': 'El alivio de deudas es siempre tu máxima prioridad mientras estés en el programa. Terminarlo libera todo lo demás.',
  'Total across accounts': 'Total en todas las cuentas', 'Your accounts': 'Tus cuentas', 'Set aside for your settlements': 'Reservado para tus acuerdos', 'Direct deposit, employer': 'Depósito directo, empleador', 'Spending': 'Gastos',
  'Spent in the last 30 days': 'Gastado en los últimos 30 días', 'Select a category to see its share.': 'Elige una categoría para ver su parte.', 'Your budget, in one place': 'Tu presupuesto, en un solo lugar',
  'Documents': 'Documentos', 'Vault': 'Bóveda', 'Profile and settings': 'Perfil y ajustes', 'Explore': 'Explorar', 'Help and support': 'Ayuda y soporte', 'Log out': 'Cerrar sesión', 'Notifications': 'Notificaciones',
  'Served with legal papers?': '¿Te entregaron documentos legales?', 'Resolution account agreement': 'Acuerdo de la cuenta de resolución', 'Needs your signature': 'Necesita tu firma', 'Review and sign': 'Revisar y firmar',
  'Authorization to settle on your behalf': 'Autorización para negociar en tu nombre', 'Your uploads': 'Tus archivos', 'Your uploaded documents will appear here.': 'Tus documentos subidos aparecerán aquí.',
  'Best time to reach you': 'Mejor hora para contactarte', 'Deposits and banks': 'Depósitos y bancos', 'Your success team': 'Tu equipo de éxito', 'Two-step verification': 'Verificación en dos pasos', 'A code by text when you sign in': 'Un código por mensaje al iniciar sesión',
  'Offers and tips': 'Ofertas y consejos', 'Your private vault': 'Tu bóveda privada', 'Choose what to forget': 'Elige qué olvidar', 'Terms of use': 'Términos de uso', 'How the program works': 'Cómo funciona el programa', 'How we use your information': 'Cómo usamos tu información',
  'Review what you agreed to': 'Revisa lo que aceptaste', 'Change or pause my program': 'Cambiar o pausar mi programa', 'Talk with a specialist': 'Hablar con un especialista', 'Statements and updates': 'Estados de cuenta y novedades', 'Deposits, offers and your climb': 'Depósitos, ofertas y tu ascenso',
  'Keep your plan on track': 'Mantén tu plan en marcha', 'Your next peaks': 'Tus próximas cumbres', 'What are you looking forward to after debt?': '¿Qué esperas con ilusión después de las deudas?', 'Explore my plan': 'Explorar mi plan', 'Open an account': 'Abrir una cuenta', 'Home loan': 'Préstamo hipotecario',
  'Save for a down payment': 'Ahorra para el enganche', 'Save for your next ride': 'Ahorra para tu próximo auto', 'Career move': 'Cambio de carrera', 'Plan for more free time': 'Planea tener más tiempo libre', 'Take a dream trip': 'Haz el viaje de tus sueños', 'Celebrate': 'Celebrar', 'New car': 'Auto nuevo', 'Buy a home': 'Comprar una casa', 'Retirement': 'Jubilación',
  'Chat with Liv': 'Chatear con Liv', 'Walk through your plan together': 'Repasen tu plan juntos', 'Your program, step by step': 'Tu programa, paso a paso', 'Money basics': 'Conceptos básicos de dinero', 'Budgeting and building credit': 'Presupuesto y cómo construir crédito', 'Short and friendly': 'Breve y amable', 'Stories from people like you': 'Historias de personas como tú',
  'Needs your attention': 'Requiere tu atención', 'Two short forms finish setting up your resolution account.': 'Dos formularios cortos terminan de configurar tu cuenta de resolución.', 'See my accounts': 'Ver mis cuentas', 'Open my plan': 'Abrir mi plan', 'Start check-in': 'Iniciar chequeo',
  'Make sure the money is in your account. We will draw it automatically.': 'Asegúrate de que el dinero esté en tu cuenta. Lo cobraremos automáticamente.', 'We may have found another debt': 'Es posible que encontramos otra deuda',
  'Six stages to financial confidence, one small step at a time.': 'Seis etapas hacia la confianza financiera, un pequeño paso a la vez.', 'Three quick questions so Liv can tune your plan.': 'Tres preguntas rápidas para que Liv ajuste tu plan.',
  'A new collection account showed up on your credit report. Add it to your climb if it is yours.': 'Apareció una nueva cuenta de cobranza en tu reporte de crédito. Agrégala a tu ascenso si es tuya.',
  'Get help with a notification.': 'Recibe ayuda con una notificación.', 'On': 'Activado', 'Off': 'Desactivado',
  'Freedom Debt Relief home': 'Inicio de Freedom Debt Relief', 'Your account menu': 'Menú de tu cuenta', 'Your progress': 'Tu progreso', 'Your enrollment': 'Tu inscripción', 'Your path': 'Tu camino', 'Show your path': 'Mostrar tu camino', 'Main': 'Principal', 'Notifications ': 'Notificaciones',
  'Upload them here and call 833-561-3143 right away.': 'Súbelos aquí y llama de inmediato al 833-561-3143.', 'Someone we can reach if we cannot reach you': 'Alguien a quien podamos llamar si no podemos contactarte', 'Check-in call with your rep': 'Llamada de seguimiento con tu representante',
  'Sign in on your phone faster': 'Inicia sesión más rápido en tu teléfono', 'Get documents here instead of by mail': 'Recibe documentos aquí en lugar de por correo', 'You can open accounts now. Before borrowing, check how a new payment fits alongside your resolution deposit.': 'Ya puedes abrir cuentas. Antes de pedir prestado, revisa cómo encaja un nuevo pago junto a tu depósito de resolución.',
  'No monthly fee, free debit card, early direct deposit.': 'Sin cuota mensual, tarjeta de débito gratis, depósito directo anticipado.', 'Earn more on what you set aside.': 'Gana más con lo que ahorras.', 'Open an individual cash brokerage account.': 'Abre una cuenta de corretaje individual en efectivo.', 'Tax-advantaged savings for later.': 'Ahorros con ventajas fiscales para más adelante.',
  'Compare terms and finance a new or used car.': 'Compara condiciones y financia un auto nuevo o usado.', 'Estimate costs and apply for a purchase loan.': 'Calcula costos y solicita un préstamo de compra.', 'AI assistant. Answers any time, and a person is one tap away.': 'Asistente de IA. Responde a cualquier hora, y una persona está a un toque.',
  'Your plan: your next step is ready': 'Tu plan: tu siguiente paso está listo', 'A 15 minute call with your success team to walk through your plan.': 'Una llamada de 15 minutos con tu equipo de éxito para repasar tu plan.', 'Spending by category over the last 30 days': 'Gastos por categoría en los últimos 30 días', 'Your climb: 0 of 4 debts resolved': 'Tu ascenso: 0 de 4 deudas resueltas',
  'Milestone 1': 'Hito 1', 'Order updated': 'Orden actualizado', 'Goal updated': 'Meta actualizada', 'Goal deleted': 'Meta eliminada',
};
const P = [
  [/^Jordan Rivera \(contact us to change a legal name\)$/, () => 'Jordan Rivera (contáctanos para cambiar un nombre legal)'], [/^••(\d+) · deposits come from here$/, (m) => '••' + m[1] + ' · los depósitos salen de aquí'], [/^(\d+) goals?$/, (m) => m[1] + (m[1] === '1' ? ' meta' : ' metas')], [/^(\d+) to go$/, (m) => 'faltan ' + m[1]], [/^(\d+) of (\d+) milestones reached$/, (m) => m[1] + ' de ' + m[2] + ' hitos logrados'],
  [/^· about (\d+) months to go$/, (m) => '· unos ' + m[1] + ' meses restantes'], [/^(\$[\d,]+) resolved$/, (m) => m[1] + ' resuelto'], [/^(\$[\d,]+) enrolled$/, (m) => m[1] + ' inscrito'],
  [/^About (\d+) months to go\. Timing depends on your creditors\.$/, (m) => 'Unos ' + m[1] + ' meses restantes. El tiempo depende de tus acreedores.'], [/^Next: Milestone (\d+), (.+)$/, (m) => 'Siguiente: Hito ' + m[1] + ', ' + m[2]],
  [/^Stage (\d+) of (\d+)$/, (m) => 'Etapa ' + m[1] + ' de ' + m[2]], [/^Up next · (.+)$/, (m) => 'Sigue · ' + m[1]], [/^Next step · about (\d+) min$/, (m) => 'Siguiente paso · unos ' + m[1] + ' min'], [/^Two short forms\. Moves you toward Milestone (\d+)\.$/, (m) => 'Dos formularios cortos. Te acerca al Hito ' + m[1] + '.'],
  [/^(\d+) accounts? at (\d+) banks?$/, (m) => m[1] + (m[1] === '1' ? ' cuenta' : ' cuentas') + ' en ' + m[2] + (m[2] === '1' ? ' banco' : ' bancos')], [/^(.+) ••(\d+) funds this account\..*$/, (m) => m[1] + ' ••' + m[2] + ' financia esta cuenta. Una cuenta asegurada por la FDIC a tu nombre que puedes ver en cualquier momento.'],
  [/^We started from the budget you gave us at enrollment\. Staying near it is what keeps your (\$[\d,]+) deposit comfortable\.$/, (m) => 'Partimos del presupuesto que nos diste al inscribirte. Mantenerte cerca es lo que hace cómodo tu depósito de ' + m[1] + '.'],
  [/^Your (.+) deposit of (\$[\d,]+)$/, (m) => 'Tu depósito de ' + m[2] + ' del ' + m[1]], [/^Your climb: (\d+) of (\d+) debts resolved$/, (m) => 'Tu ascenso: ' + m[1] + ' de ' + m[2] + ' deudas resueltas'], [/^(\d+) percent of your plan done$/, (m) => m[1] + ' por ciento de tu plan completado'],
  [/^(\$[\d,]+) on the (\d+)(st|nd|rd|th)$/, (m) => m[1] + ' el día ' + m[2]], [/^(\d+) deposits? in a row$/, (m) => m[1] + (m[1] === '1' ? ' depósito seguido' : ' depósitos seguidos')],
];
const tr = (t) => { const k = t.trim(); if (!k) return null; let v = D[k]; if (!v) for (const [re, f] of P) { const m = k.match(re); if (m) { v = f(m); break; } } return v ? t.replace(k, v) : null; };
const ATTRS = ['aria-label', 'placeholder', 'title', 'alt'];
function walk(n) {
  if (n.nodeType === 3) { const v = tr(n.nodeValue); if (v != null && v !== n.nodeValue) n.nodeValue = v; return; }
  if (n.nodeType !== 1 || /^(SCRIPT|STYLE|SVG|svg)$/.test(n.tagName)) return;
  if (n.closest && n.closest('[data-no-es]')) return;
  for (const a of ATTRS) { const v = n.getAttribute(a); if (v) { const t = tr(v); if (t != null && t !== v) n.setAttribute(a, t); } }
  n.childNodes.forEach(walk);
}
export function startEs(root) {
  if (root.__es) return; root.__es = true; walk(root);
  new MutationObserver((ms) => { for (const m of ms) m.addedNodes.forEach(walk); }).observe(root, { childList: true, subtree: true });
}
