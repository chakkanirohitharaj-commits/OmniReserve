import 'dotenv/config';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { fileURLToPath } from 'url';
import { z } from 'zod';
import {
  getAlternativeSuggestion,
  getAutoAllocation,
  getIntelligenceStream,
  getSmartRecommendations,
  getStrategicFollowUp,
} from './server/gemini.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const aiContextSchema = z.object({ context: z.unknown() });
const aiRecommendationsSchema = z.object({
  context: z.object({
    resourceType: z.string(),
    demandTrend: z.unknown(),
    userRole: z.string(),
  }),
});
const aiAlternativeSchema = z.object({
  bookingDetails: z.unknown(),
  busySlots: z.array(z.unknown()),
});
const aiAutoAllocationSchema = z.object({
  userPrompt: z.string().min(1),
  availableResources: z.array(z.unknown()),
});

function createAiHandler<T>(schema: z.ZodType<T>, handler: (payload: T) => Promise<unknown>) {
  return async (req: express.Request, res: express.Response) => {
    try {
      const payload = schema.parse(req.body);
      const data = await handler(payload);
      res.json(data);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: 'Invalid request payload.' });
        return;
      }

      const message = error instanceof Error ? error.message : 'Unexpected server error.';
      res.status(500).json({ error: message });
    }
  };
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT || 3000);

  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false,
      crossOriginResourcePolicy: false,
      frameguard: false,
    }),
  );
  app.use(cors());
  app.use(morgan('dev'));
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', uptime: process.uptime() });
  });

  app.post(
    '/api/ai/intelligence-stream',
    createAiHandler(aiContextSchema, ({ context }) => getIntelligenceStream(context)),
  );
  app.post(
    '/api/ai/strategic-follow-up',
    createAiHandler(aiContextSchema, ({ context }) => getStrategicFollowUp(context)),
  );
  app.post(
    '/api/ai/recommendations',
    createAiHandler(aiRecommendationsSchema, ({ context }) => getSmartRecommendations(context)),
  );
  app.post(
    '/api/ai/alternative-suggestion',
    createAiHandler(aiAlternativeSchema, ({ bookingDetails, busySlots }) =>
      getAlternativeSuggestion(bookingDetails, busySlots),
    ),
  );
  app.post(
    '/api/ai/auto-allocation',
    createAiHandler(aiAutoAllocationSchema, ({ userPrompt, availableResources }) =>
      getAutoAllocation(userPrompt, availableResources),
    ),
  );

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`OmniReserve server running on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
