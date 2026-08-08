-- Lanzamiento por fases (Opcion B, ver docs/PLAN-FARMACIA-ONLINE.md seccion 2.4):
-- mientras el tramite ISP de comercio electronico de medicamentos no este
-- aprobado, el catalogo publico solo debe mostrar parafarmacia
-- (es_medicamento = false). Los medicamentos quedan con activo_online = false
-- sin importar si ya pasaron por revision de la Quimica Farmaceutica --
-- se prenden como grupo cuando el tramite ISP este aprobado, no antes.
--
-- Es un cambio de datos, no de codigo (esa es la gracia del campo
-- activo_online, ver seccion 4.3 del plan). Idempotente: se puede correr de
-- nuevo despues de importar productos nuevos sin efectos distintos.

update productos set activo_online = false where es_medicamento = true;
update productos set activo_online = true where es_medicamento = false;
