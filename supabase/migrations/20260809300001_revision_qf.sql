-- Trazabilidad de quién y cuándo confirmó la clasificación ISP real
-- (es_medicamento/condicion_venta) para un producto. Complementa
-- clasificacion_revisada (20260718180000_clasificacion_isp_staging.sql):
-- esa columna dice SI ya se revisó, estas dicen QUIÉN y CUÁNDO -- requisito
-- para poder demostrar que fue la Química Farmacéutica quien firmó cada
-- decisión, no un script.

alter table productos
  add column if not exists revisado_por text,
  add column if not exists revisado_en timestamptz;
