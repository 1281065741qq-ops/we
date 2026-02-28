import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface AnalysisResult {
  productName: string;
  productDescription: string;
  negativeThemes: {
    theme: string;
    description: string;
    frequency: string;
  }[];
  microInnovations: {
    title: string;
    description: string;
    impact: string;
    feasibility: string;
  }[];
}

export async function analyzeAsin(asin: string, onProgress: (msg: string) => void): Promise<AnalysisResult> {
  onProgress('正在通过 Google Search 检索 ASIN 信息及全网评价...');
  
  // Step 1: Search for product and reviews
  const searchPrompt = `
    Search for the Amazon product with ASIN: ${asin}.
    1. Identify the product name and a brief description.
    2. Search for customer complaints, 1-star to 3-star reviews, and common issues mentioned by users online for this specific product.
    Summarize the findings in detail. Include specific complaints and pain points.
  `;
  
  let searchData = '';
  try {
    const searchResponse = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: searchPrompt,
      config: {
        tools: [{ googleSearch: {} }],
      }
    });
    searchData = searchResponse.text || '';
  } catch (e) {
    console.error("Search failed:", e);
    searchData = `Failed to retrieve specific search data for ASIN ${asin}. Please analyze based on general knowledge of this ASIN if possible, or provide a generic analysis framework for this type of product.`;
  }
  
  onProgress('正在使用深度思考模型提炼差评并生成微创新建议...');
  
  // Step 2: Analyze and generate micro-innovations
  const analysisPrompt = `
    You are an expert Product Manager and Industrial Designer.
    Based on the following research data about an Amazon product (ASIN: ${asin}), your task is to:
    1. Extract the top negative feedback themes (customer complaints).
    2. Propose "micro-innovation" (微创新) product iteration suggestions that directly address these complaints. These should be actionable, cost-effective improvements.
    
    Research Data:
    ${searchData}
    
    Return the result strictly as a JSON object with the following structure. Use Chinese (Simplified) for all content values.
    {
      "productName": "产品名称",
      "productDescription": "简短描述",
      "negativeThemes": [
        { "theme": "痛点简述", "description": "详细描述", "frequency": "高/中/低" }
      ],
      "microInnovations": [
        { "title": "创新点名称", "description": "具体如何实现", "impact": "高/中/低", "feasibility": "高/中/低" }
      ]
    }
  `;
  
  const analysisResponse = await ai.models.generateContent({
    model: 'gemini-3.1-pro-preview',
    contents: analysisPrompt,
    config: {
      thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          productName: { type: Type.STRING },
          productDescription: { type: Type.STRING },
          negativeThemes: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                theme: { type: Type.STRING },
                description: { type: Type.STRING },
                frequency: { type: Type.STRING }
              },
              required: ['theme', 'description', 'frequency']
            }
          },
          microInnovations: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                impact: { type: Type.STRING },
                feasibility: { type: Type.STRING }
              },
              required: ['title', 'description', 'impact', 'feasibility']
            }
          }
        },
        required: ['productName', 'productDescription', 'negativeThemes', 'microInnovations']
      }
    }
  });
  
  const resultText = analysisResponse.text || '{}';
  try {
    return JSON.parse(resultText) as AnalysisResult;
  } catch (e) {
    console.error("Failed to parse JSON:", resultText);
    throw new Error("解析分析结果失败，请重试。");
  }
}
