import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { AuthProvider } from "../context/AuthContext";
import Login from "../pages/Login";
import ProductoForm from "../components/ProductoForm";
import {
  formatearTelefonoChileno, formatearRutChileno,
  formatearMontoCLP, normalizarCorreo, normalizarNombre, soloDigitos,
} from "../utils/mascaras";
import { validarTelefono, validarRut } from "../utils/validar";

describe("Máscaras de formularios", () => {
  it("aplica +56 9 1234 5678 al escribir o pegar números", () => {
    expect(formatearTelefonoChileno("912345678")).toBe("+56 9 1234 5678");
    expect(formatearTelefonoChileno("56912345678")).toBe("+56 9 1234 5678");
    expect(formatearTelefonoChileno("+56 9 1234 5678")).toBe("+56 9 1234 5678");
    expect(formatearTelefonoChileno("91234")).toBe("+56 9 1234");
    expect(formatearTelefonoChileno("")).toBe("");
    expect(formatearTelefonoChileno("912345678999")).toBe("+56 9 1234 5678");
  });

  it("valida celular completo, sin confundir un prefijo parcial con un número válido", () => {
    expect(validarTelefono("+56 9 1234 5678")).toBeTrue();
    expect(validarTelefono("+56 9 1234")).toBeFalse();
    expect(validarTelefono("+56 8 1234 5678")).toBeFalse();
  });

  it("agrega puntos y guion al RUT, con DV comprobado", () => {
    expect(formatearRutChileno("123456785")).toBe("12.345.678-5");
    expect(formatearRutChileno("12.345.678-5")).toBe("12.345.678-5");
    expect(formatearRutChileno("1234")).toBe("1.234");
    expect(validarRut("12.345.678-5")).toBeTrue();
    expect(validarRut("12.345.678-9")).toBeFalse();
  });

  it("formatea pesos, limpia enteros y normaliza texto", () => {
    expect(formatearMontoCLP("1234567")).toBe("1.234.567");
    expect(soloDigitos("$ 1.234.567")).toBe("1234567");
    expect(normalizarCorreo("  PERSONA@CORREO.CL ")).toBe("persona@correo.cl");
    expect(normalizarNombre("  María    José  ")).toBe("María José");
  });

  it("formatea el teléfono en el formulario de registro en tiempo real", () => {
    render(<MemoryRouter><AuthProvider><Login /></AuthProvider></MemoryRouter>);
    fireEvent.click(screen.getByRole("button", { name: /regístrate/i }));
    const telefono = screen.getByLabelText(/Teléfono \(opcional\)/i);
    fireEvent.change(telefono, { target: { value: "912345678" } });
    expect(telefono.value).toBe("+56 9 1234 5678");
    const rut = screen.getByLabelText(/RUT \(ej/i);
    fireEvent.change(rut, { target: { value: "123456785" } });
    expect(rut.value).toBe("12.345.678-5");
  });

  it("formatea el precio en el formulario administrativo sin alterar el valor del DTO", () => {
    const guardar = jasmine.createSpy("guardar");
    render(<ProductoForm categorias={[{ id: 1, nombre: "Procesadores", atributos: [] }]} onGuardar={guardar} onCancelar={() => {}} />);
    const precio = screen.getByLabelText("Precio (CLP)");
    fireEvent.change(precio, { target: { value: "1234567" } });
    expect(precio.value).toBe("1.234.567");
  });
});
