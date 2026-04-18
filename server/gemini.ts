import { GoogleGenAI, Type } from '@google/genai';

const defaultModel = process.env.GEMINI_MODEL || 'gemini-3-flash-preview';

function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }

  return new GoogleGenAI({ apiKey });
}

async function generateWithRetry(prompt: string, config: any, retries = 2) {
  const ai = getAiClient();

  for (let i = 0; i <= retries; i += 1) {
    try {
      const response = await ai.models.generateContent({
        model: defaultModel,
        contents: prompt,
        config,
      });

      const text = response.text || '';
      return JSON.parse(text.trim().replace(/^```json/, '').replace(/```$/, ''));
    } catch (error: any) {
      if (i === retries) {
        throw error;
      }

      const errorMessage = error?.message?.toLowerCase() || '';
      const isQuotaError = errorMessage.includes('429') || errorMessage.includes('quota');

      if (!isQuotaError) {
        throw error;
      }

      await new Promise((resolve) => setTimeout(resolve, 1000 * (i + 1)));
    }
  }
}

export async function getIntelligenceStream(context: unknown) {
  const prompt = `System context: ${JSON.stringify(context)}.
Analyze temporal resource vectors and output 3 high-priority operational alerts.
Focus on risk mitigation and load balancing.
Output JSON: [{ "label": string, "title": string, "desc": string, "accent": "blue" | "red" | "emerald" }]`;

  return generateWithRetry(prompt, {
    responseMimeType: 'application/json',
    responseSchema: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          label: { type: Type.STRING },
          title: { type: Type.STRING },
          desc: { type: Type.STRING },
          accent: { type: Type.STRING, enum: ['blue', 'red', 'emerald'] },
        },
        required: ['label', 'title', 'desc', 'accent'],
      },
    },
  });
}

export async function getSmartRecommendations(context: {
  resourceType: string;
  demandTrend: unknown;
  userRole: string;
}) {
  const prompt = `Analyze this resource context and provide 3 strategic recommendations: ${JSON.stringify(context)}`;

  return generateWithRetry(prompt, {
    responseMimeType: 'application/json',
    responseSchema: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          impact: { type: Type.STRING },
        },
        required: ['title', 'description', 'impact'],
      },
    },
  });
}

export async function getAlternativeSuggestion(bookingDetails: unknown, busySlots: unknown[]) {
  const prompt = `You are a resource allocator. Suggest the next available slot or similar resource for this conflicted booking:
Booking: ${JSON.stringify(bookingDetails)}
Busy Slots: ${JSON.stringify(busySlots)}
Output JSON with: suggestedTime, reason, alternativeResource.`;

  return generateWithRetry(prompt, {
    responseMimeType: 'application/json',
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        suggestedTime: { type: Type.STRING },
        reason: { type: Type.STRING },
        alternativeResource: { type: Type.STRING },
      },
      required: ['suggestedTime', 'reason', 'alternativeResource'],
    },
  });
}

export async function getStrategicFollowUp(context: unknown) {
  const prompt = `System context: ${JSON.stringify(context)}. Provide a 3-step follow-up strategy for high-velocity resource management and risk mitigation. Focus on autonomous allocation and emergency readiness. Output JSON: [{ "phase": string, "forecast": string, "action": string }]`;

  return generateWithRetry(prompt, {
    responseMimeType: 'application/json',
    responseSchema: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          phase: { type: Type.STRING },
          forecast: { type: Type.STRING },
          action: { type: Type.STRING },
        },
        required: ['phase', 'forecast', 'action'],
      },
    },
  });
}

export async function getAutoAllocation(userPrompt: string, availableResources: unknown[]) {
  const prompt = `User Request: "${userPrompt}".
Resources: ${JSON.stringify(
    availableResources.map((resource: any) => ({
      id: resource.id,
      name: resource.name,
      type: resource.type,
    })),
  )}.
Current Time: ${new Date().toISOString()}.
Analyze the request and select the BEST resource. Determine the optimal startTime (ISO), duration (minutes), and urgencyLevel (1-3).
Output JSON: { "resourceId": string, "startTime": string, "duration": number, "urgencyLevel": number, "rationale": string }`;

  return generateWithRetry(prompt, {
    responseMimeType: 'application/json',
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        resourceId: { type: Type.STRING },
        startTime: { type: Type.STRING },
        duration: { type: Type.NUMBER },
        urgencyLevel: { type: Type.NUMBER },
        rationale: { type: Type.STRING },
      },
      required: ['resourceId', 'startTime', 'duration', 'urgencyLevel', 'rationale'],
    },
  });
}
