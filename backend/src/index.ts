import { claimReward } from "./controllers";
import { Hono } from 'hono'
import { logger } from 'hono/logger'
import { cors } from 'hono/cors';
import { secureHeaders } from 'hono/secure-headers'

import { zValidator } from '@hono/zod-validator';
import { ClaimRewardBodySchema } from "./types";

const PORT = Bun.env.PORT
const HOST = Bun.env.HOST

const app = new Hono()
app.use(logger())
app.use(cors())
app.use(secureHeaders())

app.get('/health', (c) => c.json({ status: 'OK', timestamp: new Date().toISOString() }))

app.post('/api/claim-reward', zValidator('json', ClaimRewardBodySchema, (result, c) => {
    if (!result.success) {
    
      return c.json({ 
        error: 'Bad Body', 
        issues: result.error.issues 
      }, 400);
    }
  }), claimReward )

export default { 
  port: PORT, 
  fetch: app.fetch, 
} 