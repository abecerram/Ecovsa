/* Novedades de Mercadeo · contenido de la versión 3.232 (carpetas de Clientes y Prospectos).
   Para la próxima actualización: cambiar «version» y las láminas; quien ya vio esta, verá la nueva una vez. */
ECO_NOV.registrar('mercadeo', {
  version: '3.232',
  laminas: [
    { icono: 'estrella', titulo: 'Hola, {nombre}. Clientes y Prospectos ahora son carpetas',
      puntos: ['Están las mismas herramientas de siempre, ordenadas en hojas.', 'Cada cliente y cada prospecto tiene su carpeta; las que abres quedan arriba, como pestañas.', 'Los documentos del cliente quedan guardados en su carpeta.', 'El enlace del cliente y el correo del cliente nuevo salen solos, sin abrir Outlook.'],
      pie: 'Son 3 láminas más. Si prefieres trabajar como antes, al final del menú dice «Verlos como antes».' },
    { icono: 'carpeta', titulo: 'Clientes', img: 'novedades/mercadeo-6.jpg', leyenda: 'Datos ficticios',
      puntos: ['La lista es la misma; toca un cliente y se abre su carpeta.', 'En «Resumen» está lo primero que hay que atender y dónde anotar lo que hablaron.', 'Volver a la lista no carga de nuevo: la deja donde estaba.', 'Una empresa con varias sedes tiene una sola carpeta, con sus sedes adentro.'],
      boton: { t: 'Ir a Clientes', href: 'MerClientes.html' } },
    { icono: 'clip', titulo: 'Los documentos', img: 'novedades/mercadeo-7.jpg', leyenda: 'Datos ficticios',
      puntos: ['Se ven, se imprimen y se descargan desde la carpeta; también el expediente completo en un PDF.', '«Pedir al cliente» le manda un enlace para que los suba desde su celular.', 'Cuando llegan, la carpeta avisa: los revisas y quedan guardados.'] },
    { icono: 'embudo', titulo: 'Prospectos', img: 'novedades/mercadeo-8.jpg', leyenda: 'Datos ficticios',
      puntos: ['Es lo que se llamaba Oportunidades. El color de la carpeta dice cómo va; en verde, el firmado que ya puede pasar a Clientes.', 'El enlace por correo sale desde noreply, con copia para ti.', '«Confirmar el alta» avisa a Logística y manda el correo del cliente nuevo, todo a la vez.', 'El prospecto sale de la lista y queda en Clientes, en «Recién llegados».'],
      boton: { t: 'Ir a Prospectos', href: 'MerOportunidades.html' } }
  ]
});
