-- Datos de despacho asignados manualmente por el staff (courier + tracking).
-- No hay API self-service de Paket todavia -- se anota a mano hasta que se
-- contrate un courier con integracion real.
alter table pedidos
  add column courier text,
  add column numero_seguimiento text;
