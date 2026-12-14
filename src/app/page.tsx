"use client";

import { useState, type FormEvent } from "react";

type Resultado = {
    custo: number;
    cmv: number;
    preco: number;
};

const moeda = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
});

const percentual = new Intl.NumberFormat("pt-BR", {
    maximumFractionDigits: 2,
});

function lerNumero(valor: string): number {
    const texto = valor.trim().replace(/\s/g, "").replace(/^R\$/, "");

    if (texto.includes(",")) {
        if (!/^\d+(?:\.\d{3})*,\d{1,2}$/.test(texto)) {
            return NaN;
        }

        return Number(texto.replace(/\./g, "").replace(",", "."));
    }

    if (!/^\d+(?:\.\d{1,2})?$/.test(texto)) {
        return NaN;
    }

    return Number(texto);
}

export default function CalculadoraCMV() {
    const [custo, setCusto] = useState("");
    const [cmv, setCmv] = useState("");
    const [resultado, setResultado] = useState<Resultado | null>(null);
    const [erro, setErro] = useState("");

    function atualizarCampo(campo: "custo" | "cmv", valor: string) {
        if (campo === "custo") {
            setCusto(valor);
        } else {
            setCmv(valor);
        }

        setResultado(null);
        setErro("");
    }

    function calcular(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const valorCusto = lerNumero(custo);
        const valorCmv = lerNumero(cmv);

        if (!Number.isFinite(valorCusto) || valorCusto <= 0) {
            setErro("Informe um custo maior que zero. Exemplo: 100,00.");
            setResultado(null);
            return;
        }

        if (
            !Number.isFinite(valorCmv) ||
            valorCmv <= 0 ||
            valorCmv > 100
        ) {
            setErro("Informe um CMV maior que zero e menor ou igual a 100%.");
            setResultado(null);
            return;
        }

        // Converte o custo para centavos.
        const custoCentavos = Math.round(valorCusto * 100);

        // Representa o percentual com duas casas decimais.
        // Exemplo: 40% = 4000.
        const cmvCentesimos = Math.round(valorCmv * 100);
        const numerador = custoCentavos * 10000;

        if (
            custoCentavos < 1 ||
            !Number.isSafeInteger(numerador) ||
            cmvCentesimos < 1
        ) {
            setErro("Confira os valores. O custo mínimo é R$ 0,01.");
            setResultado(null);
            return;
        }

        // Arredonda a venda para cima para respeitar o CMV desejado.
        const precoCentavos = Math.ceil(numerador / cmvCentesimos);

        setResultado({
            custo: custoCentavos / 100,
            cmv: cmvCentesimos / 100,
            preco: precoCentavos / 100,
        });

        setErro("");
    }

    return (
        <main className="cmv-page">
            <div className="cmv-calculator">
                <span className="badge">Formação de preço</span>

                <h1>Calculadora de CMV</h1>

                <p className="intro">
                    Informe o custo do produto e o percentual de CMV desejado
                    para descobrir o preço de venda.
                </p>

                <form onSubmit={calcular} noValidate>
                    <div className="fields">
                        <div>
                            <label htmlFor="custo">Custo do produto</label>

                            <div className="input-wrap">
                                <span className="unit" aria-hidden="true">
                                    R$
                                </span>

                                <input
                                    id="custo"
                                    type="text"
                                    inputMode="decimal"
                                    autoComplete="off"
                                    placeholder="100,00"
                                    value={custo}
                                    onChange={(event) =>
                                        atualizarCampo("custo", event.target.value)
                                    }
                                    aria-describedby="custo-ajuda"
                                    required
                                />
                            </div>

                            <p id="custo-ajuda" className="help">
                                Informe o custo por unidade.
                            </p>
                        </div>

                        <div>
                            <label htmlFor="cmv">CMV desejado</label>

                            <div className="input-wrap">
                                <input
                                    id="cmv"
                                    type="text"
                                    inputMode="decimal"
                                    autoComplete="off"
                                    placeholder="40"
                                    value={cmv}
                                    onChange={(event) =>
                                        atualizarCampo("cmv", event.target.value)
                                    }
                                    aria-describedby="cmv-ajuda"
                                    required
                                />

                                <span className="unit" aria-hidden="true">
                                    %
                                </span>
                            </div>

                            <p id="cmv-ajuda" className="help">
                                Percentual da venda que corresponde ao custo.
                            </p>
                        </div>
                    </div>

                    {erro && (
                        <p className="error" role="alert">
                            {erro}
                        </p>
                    )}

                    <button type="submit">Calcular preço de venda</button>
                </form>

                <div className="result" role="status" aria-live="polite">
                    <span className="result-label">Preço de venda calculado</span>

                    <output className="price">
                        {resultado ? moeda.format(resultado.preco) : "—"}
                    </output>

                    <p className="explanation">
                        {resultado
                            ? `Com custo de ${moeda.format(
                                resultado.custo
                            )} e CMV desejado de ${percentual.format(
                                resultado.cmv
                            )}%, o preço de venda é ${moeda.format(
                                resultado.preco
                            )}.`
                            : "Preencha os campos e clique em calcular."}
                    </p>

                    {resultado && (
                        <p className="rounding">
                            Valor arredondado para cima quando necessário.
                        </p>
                    )}
                </div>

                <div className="example">
                    <strong>Exemplo:</strong> custo de R$ 100,00 e CMV de 40%
                    resultam em um preço de venda de R$ 250,00.
                </div>

                <p className="note">
                    <strong>Fórmula:</strong> preço de venda = custo ÷ (CMV ÷ 100).
                    Quanto menor o CMV desejado, maior será o preço para o mesmo
                    custo. Impostos, comissões, frete e outras despesas precisam
                    ser considerados na precificação. CMV não é percentual de
                    lucro líquido.
                </p>
            </div>

            <style jsx>{`
        .cmv-page {
          width: 100%;
          min-height: 100vh;
          padding: 16px;
          background: #ffffff;
          color: #161922;
          font-family: Arial, Helvetica, sans-serif;
        }

        .cmv-page,
        .cmv-page * {
          box-sizing: border-box;
        }

        .cmv-calculator {
          width: 100%;
          max-width: 800px;
          margin: 0 auto;
          padding: 28px 24px;
          border: 1px solid #e8eaed;
          border-radius: 12px;
          background: #ffffff;
        }

        .badge {
          display: inline-block;
          padding: 5px 12px;
          border-radius: 4px;
          background: #ffed00;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 0.5px;
          text-transform: uppercase;
        }

        h1 {
          margin: 16px 0 12px;
          padding-bottom: 12px;
          border-bottom: 4px solid #ffed00;
          font-size: clamp(26px, 5vw, 34px);
          font-weight: 900;
          letter-spacing: -1px;
          line-height: 1.2;
        }

        .intro {
          margin: 0 0 24px;
          color: #626262;
          font-size: 15px;
          line-height: 1.7;
        }

        .fields {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 20px;
        }

        label {
          display: block;
          margin-bottom: 8px;
          font-size: 14px;
          font-weight: 700;
        }

        .input-wrap {
          display: flex;
          align-items: center;
          overflow: hidden;
          border: 1px solid #cdd1d7;
          border-radius: 6px;
          background: #ffffff;
        }

        .input-wrap:focus-within {
          border-color: #161922;
          outline: 2px solid #ffed00;
          outline-offset: 2px;
        }

        input {
          width: 100%;
          min-width: 0;
          padding: 14px 12px;
          border: 0;
          outline: none;
          background: transparent;
          color: #161922;
          font-family: inherit;
          font-size: 18px;
        }

        .unit {
          padding: 0 14px;
          color: #626262;
          font-size: 15px;
          font-weight: 700;
        }

        .help {
          margin: 8px 0 0;
          color: #626262;
          font-size: 12px;
          line-height: 1.6;
        }

        button {
          width: 100%;
          margin-top: 24px;
          padding: 16px 20px;
          border: 0;
          border-radius: 6px;
          background: #ffed00;
          color: #161922;
          font-family: inherit;
          font-size: 15px;
          font-weight: 800;
          cursor: pointer;
        }

        button:hover {
          background: #f0df00;
        }

        button:focus-visible {
          outline: 2px solid #161922;
          outline-offset: 4px;
        }

        .error {
          margin: 16px 0 0;
          color: #a51d2d;
          font-size: 14px;
          line-height: 1.6;
        }

        .result {
          margin-top: 24px;
          padding: 26px;
          border-radius: 8px;
          background: #161922;
          color: #ffffff;
        }

        .result-label {
          display: block;
          margin-bottom: 8px;
          font-size: 14px;
        }

        .price {
          display: block;
          color: #ffed00;
          font-size: clamp(28px, 7vw, 46px);
          font-weight: 900;
          line-height: 1.3;
          overflow-wrap: anywhere;
        }

        .explanation {
          margin: 14px 0 0;
          color: #dedee3;
          font-size: 13px;
          line-height: 1.7;
        }

        .rounding {
          margin: 8px 0 0;
          color: #dedee3;
          font-size: 12px;
          line-height: 1.6;
        }

        .example {
          margin-top: 20px;
          padding: 18px;
          border-left: 4px solid #ffed00;
          border-radius: 0 6px 6px 0;
          background: #f0f1f3;
          color: #555555;
          font-size: 13px;
          line-height: 1.7;
        }

        .note {
          margin: 18px 0 0;
          color: #626262;
          font-size: 12px;
          line-height: 1.7;
        }

        @media (max-width: 540px) {
          .cmv-page {
            padding: 8px;
          }

          .cmv-calculator {
            padding: 24px 18px;
          }

          .fields {
            grid-template-columns: 1fr;
          }

          .result {
            padding: 22px;
          }
        }
      `}</style>
        </main>
    );
}