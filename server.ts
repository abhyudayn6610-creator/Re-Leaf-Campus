import express from 'express';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json());

  // Initialize GoogleGenAI SDK safely
  let ai: GoogleGenAI | null = null;
  if (process.env.GEMINI_API_KEY) {
    try {
      ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });
      console.log('Gemini GenAI SDK initialized successfully on server.');
    } catch (e) {
      console.warn('Failed to initialize Gemini AI SDK:', e);
    }
  }

  // In-memory cache for AI responses to save quota & handle rate-limits smoothly
  const aiCache: Record<string, { data: any; timestamp: number }> = {};
  const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

  const getCachedResponse = (key: string) => {
    const cached = aiCache[key];
    if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
      return cached.data;
    }
    return null;
  };

  const setCachedResponse = (key: string, data: any) => {
    aiCache[key] = { data, timestamp: Date.now() };
  };

  // --- API Endpoints ---

  // 1. AI General Sustainability Insights & Recommendations
  app.post('/api/ai/sustainability-insights', async (req, res) => {
    const { bottleCount, binFillPercent, totalResourcesShared } = req.body;
    const cacheKey = `insights-${binFillPercent}-${bottleCount}-${totalResourcesShared}`;

    const cached = getCachedResponse(cacheKey);
    if (cached) {
      return res.json(cached);
    }

    const fallbackResponse = {
      success: true,
      source: 'fallback',
      insight: `[CJC Smart AI] Live sensor telemetry active: Ultrasonic bin fill is ${binFillPercent}%. Reusing ${totalResourcesShared} lab items prevents ~145kg of CO₂ emissions across CHRIST Junior College.`,
    };

    if (!ai) {
      return res.json(fallbackResponse);
    }

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: `You are the RELAF Campus AI Sustainability Advisor for CHRIST Junior College COSMOS Exhibition (SDG 12).
Analyze the current live sensor data:
- Plastic Bottle Count: ${bottleCount}
- Ultrasonic Bin Fill: ${binFillPercent}%
- Shared Campus Resources: ${totalResourcesShared}

Provide a concise, highly actionable, 2-sentence smart sustainability recommendation for students and campus administration to optimize resource efficiency and waste management.`,
      });

      const result = {
        success: true,
        source: 'gemini',
        insight: response.text || fallbackResponse.insight,
      };
      setCachedResponse(cacheKey, result);
      return res.json(result);
    } catch (error: any) {
      // Return high quality fallback seamlessly when quota or rate limit is reached
      setCachedResponse(cacheKey, fallbackResponse);
      return res.json(fallbackResponse);
    }
  });

  // 2. AI Resource Matchmaker Recommendation
  app.post('/api/ai/resource-match', async (req, res) => {
    const { searchQuery, category, userDepartment } = req.body;
    const cacheKey = `match-${searchQuery}-${category}-${userDepartment}`;

    const cached = getCachedResponse(cacheKey);
    if (cached) {
      return res.json(cached);
    }

    const fallbackResponse = {
      success: true,
      source: 'fallback',
      recommendation: `AI Circular Economy Tip: Borrowing or sharing existing campus resources from other departments saves institutional funds, cuts procurement costs, and prevents unnecessary plastic & metal emissions!`,
    };

    if (!ai) {
      return res.json(fallbackResponse);
    }

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: `You are the AI Resource Matchmaker for CHRIST Junior College (SDG 12).
A user from ${userDepartment || 'Science Stream'} is searching for "${searchQuery || 'laboratory equipment'}" under category "${category || 'All'}".

Explain in 2 sentences why borrowing or sharing existing campus inventory from other departments is superior to buying new items, calculating estimated money saved and CO2 footprint reduction.`,
      });

      const result = {
        success: true,
        source: 'gemini',
        recommendation: response.text || fallbackResponse.recommendation,
      };
      setCachedResponse(cacheKey, result);
      return res.json(result);
    } catch (error: any) {
      setCachedResponse(cacheKey, fallbackResponse);
      return res.json(fallbackResponse);
    }
  });

  // 3. AI Green Finance & ESG Advisor
  app.post('/api/ai/green-finance-advisor', async (req, res) => {
    const { investmentAmount, projectCategory, tenureYears, expectedInterestRate } = req.body;
    const cacheKey = `finance-${investmentAmount}-${projectCategory}-${tenureYears}`;

    const cached = getCachedResponse(cacheKey);
    if (cached) {
      return res.json(cached);
    }

    const fallbackResponse = {
      success: true,
      source: 'fallback',
      advice: `Investing ₹${investmentAmount || 2500} in ${projectCategory || 'Solar Clean Energy'} Green Bonds yields simple interest of ₹${((Number(investmentAmount || 2500) * Number(expectedInterestRate || 7.5) * Number(tenureYears || 2)) / 100).toFixed(0)} over ${tenureYears || 2} years while preventing direct fossil fuel carbon emissions!`,
    };

    if (!ai) {
      return res.json(fallbackResponse);
    }

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: `You are the Re Leaf Campus Green Finance & ESG Economist for CHRIST Junior College COSMOS Exhibition (SDG 12 & Green Banking).
A student or alumni is evaluating a Green Bond investment:
- Project: ${projectCategory}
- Principal Amount: ₹${investmentAmount}
- Annual Simple Interest: ${expectedInterestRate}%
- Tenure: ${tenureYears} years

Provide a concise, 2-sentence financial & environmental impact breakdown explaining why this green debt instrument provides risk-adjusted return and tangible campus ESG impact.`,
      });

      const result = {
        success: true,
        source: 'gemini',
        advice: response.text || fallbackResponse.advice,
      };
      setCachedResponse(cacheKey, result);
      return res.json(result);
    } catch (error: any) {
      setCachedResponse(cacheKey, fallbackResponse);
      return res.json(fallbackResponse);
    }
  });

  // 4. AI Recycling Bin Capacity Predictor
  app.post('/api/ai/bin-predict', async (req, res) => {
    const { currentFillPercent, bottleCount } = req.body;
    const cacheKey = `bin-${currentFillPercent}-${bottleCount}`;

    const cached = getCachedResponse(cacheKey);
    if (cached) {
      return res.json(cached);
    }

    const remaining = Math.max(1, Math.round((100 - currentFillPercent) / 10));
    const fallbackResponse = {
      success: true,
      source: 'fallback',
      prediction: `Based on current deposit rate (+${bottleCount} bottles today), the RVM bin is projected to reach 100% capacity in ~${remaining} hours. Automated notification ready for CJC custodial team.`,
    };

    if (!ai) {
      return res.json(fallbackResponse);
    }

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: `You are the RELAF Smart Bin Predictive Maintenance AI.
Current Bin Fill: ${currentFillPercent}%
Total Bottles Recycled Today: ${bottleCount}

Provide a short 2-sentence predictive assessment of when the bin will reach full capacity and what automated notification should be sent to campus maintenance.`,
      });

      const result = {
        success: true,
        source: 'gemini',
        prediction: response.text || fallbackResponse.prediction,
      };
      setCachedResponse(cacheKey, result);
      return res.json(result);
    } catch (error: any) {
      setCachedResponse(cacheKey, fallbackResponse);
      return res.json(fallbackResponse);
    }
  });

  // Vite Integration in Development
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`RELAF Campus Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
