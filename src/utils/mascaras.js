/**
 * Máscaras de presentación para formularios chilenos.
 * Son funciones puras: no cambian el contrato de los DTO del backend.
 * La validación definitiva se hace también al enviar el formulario.
 */
export const soloDigitos = (valor, maximo = Infinity) =>
  String(valor ?? "").replace(/\D/g, "").slice(0, maximo);

/** Acepta 912345678, 56912345678 y +56 9 1234 5678. */
export function formatearTelefonoChileno(valor) {
  const entrada = String(valor ?? "").trim();
  if (!entrada) return "";
  const digitos = soloDigitos(entrada);
  // Conserva el prefijo mientras se pega o escribe +56.
  if (entrada.startsWith("+") && (digitos === "5" || digitos === "56")) return `+${digitos}`;
  if (digitos === "56") return "+56";
  const local = (digitos.startsWith("56") && digitos.length >= 3 ? digitos.slice(2) : digitos).slice(0, 9);
  if (!local) return "";
  const prefijo = `+56 ${local.slice(0, 1)}`;
  const primeraParte = local.slice(1, 5);
  const segundaParte = local.slice(5, 9);
  return [prefijo, primeraParte, segundaParte].filter(Boolean).join(" ");
}

/** RUT con puntos y guion, aceptando el DV K (p. ej. 12.345.678-5). */
export function formatearRutChileno(valor) {
  const limpio = String(valor ?? "").replace(/[^0-9kK]/g, "").toUpperCase().slice(0, 9);
  if (!limpio) return "";
  const conDv = limpio.length >= 8;
  const cuerpo = conDv ? limpio.slice(0, -1) : limpio;
  const grupos = cuerpo.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return conDv ? `${grupos}-${limpio.slice(-1)}` : grupos;
}

/** Normalización visual del correo al salir del campo. */
export const normalizarCorreo = (valor) => String(valor ?? "").trim().toLowerCase();

/** Limpia espacios repetidos sin modificar acentos, apóstrofes ni guiones. */
export const normalizarNombre = (valor) => String(valor ?? "").replace(/\s+/g, " ").trim();

/** Precio CLP sin decimales, con separadores de miles: 1234567 -> 1.234.567. */
export function formatearMontoCLP(valor) {
  const digitos = soloDigitos(valor, 12);
  return digitos ? Number(digitos).toLocaleString("es-CL", { maximumFractionDigits: 0 }) : "";
}
