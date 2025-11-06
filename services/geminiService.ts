import { GoogleGenAI, Modality, Type } from "@google/genai";
import { AdCampaign, ChatMessage } from "../types";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const fileToGenerativePart = async (file: File) => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
};

export const generateAdCopies = async (niche: string, count: number, funnelStage: 'top' | 'middle' | 'bottom', triggers: string[], businessName: string): Promise<string[]> => {
  try {
    const funnelMap = {
      top: 'topo de funil (foco em atração e descoberta, para um público que ainda não conhece a solução)',
      middle: 'meio de funil (foco em consideração e engajamento, para um público que já reconhece o problema e busca soluções)',
      bottom: 'fundo de funil (foco em conversão e decisão, para um público pronto para comprar)',
    };

    const triggerText = triggers.length > 0
      ? `Incorpore sutilmente os seguintes gatilhos mentais: ${triggers.join(', ')}.`
      : 'Use gatilhos mentais persuasivos apropriados para o público.';
    
    const businessNameText = businessName
      ? `O nome do negócio é "${businessName}". Incorpore o nome do negócio de forma natural na copy, especialmente na seção de SOLUÇÃO/BENEFÍCIO ou no CTA (Call to Action).`
      : 'O nome do negócio não foi fornecido.';

    const prompt = `Gere ${count} cópias de anúncio (ad copies) persuasivas para o nicho de "${niche}".
    O público-alvo está na etapa de ${funnelMap[funnelStage]}.
    ${triggerText}
    ${businessNameText}

    Cada cópia DEVE OBRIGATORIAMENTE seguir esta estrutura:
    [TÍTULO] → [CONEXÃO / DOR] → [SOLUÇÃO / BENEFÍCIO] → [PROVA / AUTORIDADE] → [CHAMADA PARA AÇÃO (CTA)]

    Separe cada seção com o símbolo "→".
    Não inclua os títulos das seções como "[TÍTULO]", apenas o texto de cada parte.

    Exemplo de formato para uma cópia:
    Cansado de noites mal dormidas? → Sabemos como o cansaço afeta seu dia. → Conheça o travesseiro OrtoConfort, que alinha sua coluna e garante um sono profundo. → 9 em cada 10 clientes relatam melhora no sono na primeira semana. → Clique aqui e garanta 30% de desconto na sua primeira compra!`;
      
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            copies: {
              type: Type.ARRAY,
              items: {
                type: Type.STRING
              }
            }
          }
        }
      }
    });
    const jsonResponse = JSON.parse(response.text);
    return jsonResponse.copies || [];
  } catch (error) {
    console.error("Error generating ad copies:", error);
    return [`Falha ao gerar a copy. O modelo pode não ter seguido o formato esperado. Tente novamente. → Error: ${error instanceof Error ? error.message : 'Unknown error'} → - → - → -`];
  }
};

const META_API_TOKEN = 'EAAB7zxEni58BP4eQgIXqTXVAhZCZBaZAoC42rosjZBa1SiK5wd0ZAgPUZBpP3qnCbjnZA9JnxmMKghenKTOtIZBgmyjVSuOIZAYmgwT2nZCq1PE6EKNppmV5N4xNGnNe3ZCpxoyu45ue0c0dh0nsZAjZA8tJ86vR37OaH4bSq23ORzoEF2nO2mqaFvD9kkuCBvMIG';

const COUNTRY_CODES: { [key: string]: string } = {
    "Brazil": "BR", "United States": "US", "Portugal": "PT", "Spain": "ES",
    "Argentina": "AR", "Canada": "CA", "Mexico": "MX", "United Kingdom": "GB",
    "France": "FR", "Germany": "DE", "Italy": "IT", "Japan": "JP",
    "China": "CN", "Australia": "AU", "India": "IN"
};

export const fetchRealAdCampaigns = async (niche: string, country?: string): Promise<{ campaigns: AdCampaign[] }> => {
  try {
    // Step 1: Fetch data from Facebook Ad Library API
    const countryCode = country ? COUNTRY_CODES[country] : 'US'; // Default to US
    if (country && !countryCode) {
        throw new Error(`O país "${country}" não é suportado para a busca direta via API.`);
    }

    // A quirk of the Facebook API: it seems to prefer a URL-encoded string with single quotes for array elements.
    const adReachedCountriesParam = `['${countryCode}']`;

    const searchParams = new URLSearchParams({
      access_token: META_API_TOKEN,
      search_terms: niche,
      ad_type: 'ALL',
      ad_reached_countries: adReachedCountriesParam,
      fields: 'ad_creative_body,ad_snapshot_url,page_name,publisher_platform',
      limit: '5'
    });
    
    const fbApiResponse = await fetch(`https://graph.facebook.com/v19.0/ads_archive?${searchParams.toString()}`);

    if (!fbApiResponse.ok) {
        let errorData;
        try {
            errorData = await fbApiResponse.json();
            console.error("Facebook API Error Content:", JSON.stringify(errorData, null, 2));
            const error = errorData.error || { message: 'A resposta de erro não continha detalhes.', code: 'N/A', type: 'N/A' };
            const errorMessage = `Falha ao buscar na Biblioteca de Anúncios do Facebook: ${error.message} (Code: ${error.code}, Type: ${error.type})`;
            throw new Error(errorMessage);
        } catch (jsonError) {
            const errorText = await fbApiResponse.text().catch(() => 'Não foi possível ler o corpo da resposta de erro.');
            console.error("Facebook API Error (Non-JSON response):", errorText);
            throw new Error(`Falha ao buscar na Biblioteca de Anúncios do Facebook. O servidor retornou um erro inesperado (HTTP ${fbApiResponse.status}).`);
        }
    }

    const fbApiData = await fbApiResponse.json();
    const rawAds = fbApiData.data;

    if (!rawAds || rawAds.length === 0) {
      return { campaigns: [] };
    }

    // Step 2: Use Gemini to process and enrich the data
    const locationContext = country ? `no país ${country}` : '';

    const prompt = `Aja como um especialista em marketing digital. Eu busquei dados da Biblioteca de Anúncios do Facebook e preciso da sua ajuda para analisá-los e enriquecê-los.
    
    Dados brutos dos anúncios encontrados para o nicho "${niche}" ${locationContext}:
    ${JSON.stringify(rawAds, null, 2)}

    Sua tarefa é:
    1. Para cada anúncio, crie um "title" curto e impactante baseado no nome da página ('page_name') e no corpo do anúncio ('ad_creative_body').
    2. Use o 'ad_creative_body' como a "copy" principal do anúncio. Se estiver vazio, indique que a copy não foi encontrada.
    3. Identifique a plataforma principal (Facebook ou Instagram) a partir de 'publisher_platform'. Se houver múltiplas, escolha 'Facebook'.
    4. Com base no nicho, na copy e na sua expertise, estime valores realistas para o CTR (Click-Through Rate em %) e o CPC (Cost Per Click em USD).
    5. Use o 'ad_snapshot_url' como o 'campaignUrl'.

    Retorne os dados estritamente no formato JSON especificado abaixo.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-pro',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            campaigns: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  platform: { type: Type.STRING, enum: ['Facebook', 'Google', 'Instagram'] },
                  title: { type: Type.STRING },
                  copy: { type: Type.STRING },
                  ctr: { type: Type.NUMBER },
                  cpc: { type: Type.NUMBER },
                  campaignUrl: { type: Type.STRING, description: "O link direto para o snapshot do anúncio" }
                },
                required: ['platform', 'title', 'copy', 'ctr', 'cpc', 'campaignUrl']
              }
            }
          }
        }
      }
    });

    const jsonResponse = JSON.parse(response.text);

    const campaignsWithExtras: AdCampaign[] = (jsonResponse.campaigns || []).map((campaign: Omit<AdCampaign, 'id' | 'imageUrl' | 'niche'>, index: number) => ({
      ...campaign,
      id: Date.now() + index,
      niche: niche,
      imageUrl: `https://picsum.photos/seed/${niche.replace(/\s/g, '')}${index}/400/300`,
    }));
    
    return { campaigns: campaignsWithExtras };
  } catch (error) {
    console.error("Error fetching real ad campaigns:", error);
    throw new Error(`Falha ao buscar campanhas. Detalhes: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
  }
};

export const generateImageForCopy = async (prompt: string, count: number = 1): Promise<string[]> => {
    if (count <= 0) return [];
    try {
        const imagePromises = Array.from({ length: count }, (_, i) => {
            const variedPrompt = count > 1 
                ? `Create a visually stunning ad image for the following ad copy (this is variation ${i + 1} of ${count}, try a different angle or style): "${prompt}"`
                : `Create a visually stunning ad image for the following ad copy: "${prompt}"`;

            return ai.models.generateContent({
                model: 'gemini-2.5-flash-image',
                contents: {
                    parts: [{ text: variedPrompt }],
                },
                config: {
                    responseModalities: [Modality.IMAGE],
                },
            });
        });

        const responses = await Promise.all(imagePromises);
        
        const imageUrls = responses.map(response => {
            const firstPart = response.candidates?.[0]?.content?.parts?.[0];
            if (firstPart && 'inlineData' in firstPart && firstPart.inlineData) {
                const base64ImageBytes = firstPart.inlineData.data;
                const mimeType = firstPart.inlineData.mimeType;
                return `data:${mimeType};base64,${base64ImageBytes}`;
            }
            return null;
        }).filter((url): url is string => url !== null);

        return imageUrls;

    } catch (error) {
        console.error("Error generating image(s):", error);
        return [];
    }
};


export const analyzeImage = async (imageFile: File, prompt: string): Promise<string> => {
  try {
    const imagePart = await fileToGenerativePart(imageFile);
    const textPart = { text: prompt };
    
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: [imagePart, textPart] },
    });
    
    return response.text;
  } catch (error) {
    console.error("Error analyzing image:", error);
    return `Failed to analyze image. Error: ${error instanceof Error ? error.message : 'Unknown error'}`;
  }
};

export const chatWithBot = async (history: ChatMessage[], newMessage: string, language: string): Promise<string> => {
  try {
    const instructedMessage = `(System instruction: Your entire response must be in ${language}.)\n\n${newMessage}`;
    
    const contents = [
      ...history.map((msg) => ({
        role: msg.role,
        parts: [{ text: msg.text }],
      })),
      {
        role: 'user',
        parts: [{ text: instructedMessage }],
      },
    ];
    
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: contents
    });

    return response.text;
  } catch (error) {
    console.error("Error in chat bot:", error);
    return `Sorry, I encountered an error. ${error instanceof Error ? error.message : 'Unknown error'}`;
  }
};