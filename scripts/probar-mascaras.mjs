import assert from "node:assert/strict";
import {
  formatearTelefonoChileno, formatearRutChileno,
  formatearMontoCLP, normalizarCorreo, normalizarNombre, soloDigitos,
} from "../src/utils/mascaras.js";
import { validarRut, validarTelefono, validarEmail } from "../src/utils/validar.js";

const casos = [
  ["Celular sin prefijo", () => assert.equal(formatearTelefonoChileno("912345678"), "+56 9 1234 5678")],
  ["Celular con prefijo", () => assert.equal(formatearTelefonoChileno("56912345678"), "+56 9 1234 5678")],
  ["Celular pegado con espacios", () => assert.equal(formatearTelefonoChileno("+56 9 1234 5678"), "+56 9 1234 5678")],
  ["Celular incompleto", () => assert.equal(formatearTelefonoChileno("91234"), "+56 9 1234")],
  ["Límite de 9 dígitos locales", () => assert.equal(formatearTelefonoChileno("912345678999"), "+56 9 1234 5678")],
  ["Validación de celular", () => { assert.equal(validarTelefono("+56 9 1234 5678"), true); assert.equal(validarTelefono("12345"), false); }],
  ["Formato de RUT", () => assert.equal(formatearRutChileno("123456785"), "12.345.678-5")],
  ["Verificación módulo 11", () => { assert.equal(validarRut("12.345.678-5"), true); assert.equal(validarRut("12.345.678-9"), false); }],
  ["Precio CLP", () => assert.equal(formatearMontoCLP("1234567"), "1.234.567")],
  ["Limpieza de números", () => assert.equal(soloDigitos("$ 1.234.567"), "1234567")],
  ["Correo", () => { assert.equal(normalizarCorreo(" PERSONA@CORREO.CL "), "persona@correo.cl"); assert.equal(validarEmail("a@b.cl"), true); }],
  ["Espacios en nombres", () => assert.equal(normalizarNombre(" María   José "), "María José")],
];

for (const [nombre, probar] of casos) {
  probar();
  console.log(`✓ ${nombre}`);
}
console.log(`${casos.length} pruebas de máscaras y validaciones correctas.`);
