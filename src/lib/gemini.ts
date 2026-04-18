async function postJson<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(path, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;

    try {
      const errorBody = await response.json();
      if (typeof errorBody?.error === 'string' && errorBody.error.trim()) {
        message = errorBody.error;
      }
    } catch {
      // Fall back to the generic message when the response is not JSON.
    }

    throw new Error(message);
  }

  return response.json();
}

interface IntelligenceItem {
  label: string;
  title: string;
  desc: string;
  accent: 'blue' | 'red' | 'emerald';
}

interface RecommendationItem {
  title: string;
  description: string;
  impact: string;
}

interface AlternativeSuggestion {
  suggestedTime: string;
  reason: string;
  alternativeResource: string;
}

interface StrategicFollowUpItem {
  phase: string;
  forecast: string;
  action: string;
}

interface AutoAllocationResult {
  resourceId: string;
  startTime: string;
  duration: number;
  urgencyLevel: number;
  rationale: string;
}

export async function getIntelligenceStream(context: any) {
  try {
    return await postJson<IntelligenceItem[]>('/api/ai/intelligence-stream', { context });
  } catch (error) {
    console.error('Intelligence Stream Failure:', error);
    return [
      {
        label: 'Fail-Safe Alpha',
        title: 'Local Cache Active',
        desc: 'Intelligence engine is synchronizing with network nodes.',
        accent: 'blue',
      },
    ];
  }
}

export async function getSmartRecommendations(context: {
  resourceType: string;
  demandTrend: any;
  userRole: string;
}) {
  try {
    return await postJson<RecommendationItem[]>('/api/ai/recommendations', { context });
  } catch (error) {
    console.error('Gemini Error:', error);
    return [];
  }
}

export async function getAlternativeSuggestion(bookingDetails: any, busySlots: any[]) {
  try {
    return await postJson<AlternativeSuggestion>('/api/ai/alternative-suggestion', {
      bookingDetails,
      busySlots,
    });
  } catch (error) {
    console.error('Gemini Error:', error);
    return {
      suggestedTime: 'Shift schedule by 2 hours',
      reason: 'AI currently busy',
      alternativeResource: bookingDetails.resourceName,
    };
  }
}

export async function getStrategicFollowUp(context: any) {
  try {
    return await postJson<StrategicFollowUpItem[]>('/api/ai/strategic-follow-up', { context });
  } catch (error) {
    console.error('Strategic Follow-up Failure:', error);
    return [];
  }
}

export async function getAutoAllocation(userPrompt: string, availableResources: any[]) {
  try {
    return await postJson<AutoAllocationResult>('/api/ai/auto-allocation', {
      userPrompt,
      availableResources,
    });
  } catch (error) {
    console.error('Auto Allocation Failure:', error);
    return null;
  }
}
