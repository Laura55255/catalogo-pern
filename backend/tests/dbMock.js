import { jest } from "@jest/globals";

export const dbMock = jest.fn();

const crearCadena = (ops = []) =>
  new Proxy(function () {}, {
    get(_t, metodo) {
      if (metodo === "then")
        return (ok, fail) => Promise.resolve(dbMock(ops)).then(ok, fail);
      return (...args) => crearCadena([...ops, { metodo, args }]);
    },
  });

export const db = crearCadena();
export const valoresInsertados = (llamada) =>
  llamada.find((o) => o.metodo === "values")?.args[0];