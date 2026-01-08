
import { GoogleGenAI, Type } from "@google/genai";
import { FinancialState } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getFinancialAdvice = async (state: FinancialState) => {
  const prompt = `
    Analise a seguinte situação financeira brasileira e forneça conselhos detalhados de um planejador financeiro.
    
    RESUMO DO USUÁRIO:
    Transações: ${JSON.stringify(state.transactions.slice(0, 40))}
    Investimentos: ${JSON.stringify(state.investments)}
    Cartões de Crédito: ${JSON.stringify(state.cards)}

    Considere:
    1. Se o gasto em cartões está comprometendo a receita futura.
    2. Se há excesso de categorias de lazer/assinaturas comparado a itens essenciais.
    3. Qualidade da carteira de investimentos.
    
    Valores em BRL (R$). Responda em Português do Brasil de forma executiva, mas motivadora.
    O JSON de resposta deve conter summary, tips (array com 3 itens) e healthScore (0 a 100).
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            tips: { type: Type.ARRAY, items: { type: Type.STRING } },
            healthScore: { type: Type.NUMBER }
          },
          required: ["summary", "tips", "healthScore"]
        }
      }
    });

    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("Erro AI:", error);
    return {
      summary: "Falha na análise automática. Dica manual: Revise seus gastos no cartão.",
      tips: ["Mantenha o controle de faturas", "Diversifique seus aportes", "Crie uma reserva de emergência"],
      healthScore: 50
    };
  }
};
