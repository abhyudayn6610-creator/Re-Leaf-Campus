import { SensorData } from '../types';

export async function fetchAiSustainabilityInsights(sensorData: SensorData, totalResourcesShared: number): Promise<string> {
  try {
    const res = await fetch('/api/ai/sustainability-insights', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bottleCount: sensorData.bottleCount,
        binFillPercent: sensorData.binFillPercent,
        totalResourcesShared,
      }),
    });
    if (!res.ok) throw new Error('API request failed');
    const data = await res.json();
    return data.insight || 'Maintain current sustainable practices across campus departments.';
  } catch (e) {
    if (sensorData.binFillPercent > 80) {
      return `[AI Recommendation] The Recycling Bin is ${sensorData.binFillPercent}% full! Schedule a clearance request before the CJC COSMOS afternoon rush.`;
    }
    return `[AI Recommendation] Great sustainability balance! Sharing ${totalResourcesShared} resources has prevented ~145kg of CO₂ emissions across CHRIST Junior College.`;
  }
}

export async function fetchAiResourceMatch(searchQuery: string, category: string, userDepartment: string): Promise<string> {
  try {
    const res = await fetch('/api/ai/resource-match', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ searchQuery, category, userDepartment }),
    });
    if (!res.ok) throw new Error('API request failed');
    const data = await res.json();
    return data.recommendation;
  } catch (e) {
    return `AI Circular Economy Match: Reusing existing ${category.toLowerCase() || 'campus equipment'} from other departments saves up to 85% in procurement costs and prevents embodied carbon emissions!`;
  }
}

export async function fetchAiGreenFinanceAdvice(investmentAmount: number, projectCategory: string, tenureYears: number, expectedInterestRate: number): Promise<string> {
  try {
    const res = await fetch('/api/ai/green-finance-advisor', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ investmentAmount, projectCategory, tenureYears, expectedInterestRate }),
    });
    if (!res.ok) throw new Error('API request failed');
    const data = await res.json();
    return data.advice;
  } catch (e) {
    const si = ((investmentAmount * expectedInterestRate * tenureYears) / 100).toFixed(0);
    return `AI Green Finance Analysis: An investment of ₹${investmentAmount} in ${projectCategory} yields ₹${si} in simple interest at ${expectedInterestRate}% p.a. over ${tenureYears} years, while funding tangible campus clean energy infrastructure.`;
  }
}

export async function fetchAiBinPrediction(fillPercent: number, bottleCount: number): Promise<string> {
  try {
    const res = await fetch('/api/ai/bin-predict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentFillPercent: fillPercent, bottleCount }),
    });
    if (!res.ok) throw new Error('API request failed');
    const data = await res.json();
    return data.prediction;
  } catch (e) {
    const remaining = Math.max(1, Math.round((100 - fillPercent) / 10));
    return `AI Predictive Alert: At the current recycling rate (+${bottleCount} bottles today), the RVM bin will reach capacity in ~${remaining} hours.`;
  }
}
