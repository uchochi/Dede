import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import { config } from './config'
import { errorHandler } from './middleware/errorHandler'
import authRouter from './routes/auth'
import contentRouter from './routes/content'
import userRouter from './routes/user'
import billingRouter from './routes/billing'
import agentRouter from './routes/agent'

const app = express()

app.use(helmet())
app.use(cors({ origin: ['https://dede-tma.vercel.app', 'https://dede-frontend.vercel.app', 'http://localhost:5173', 'http://localhost:5174'], credentials: true }))
app.use(express.json({ limit: '10mb' }))
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 100, standardHeaders: true, legacyHeaders: false }))

app.get('/health', (_req, res) => { res.json({ status: 'ok', timestamp: new Date().toISOString() }) })

app.use('/auth', authRouter)
app.use('/content', contentRouter)
app.use('/user', userRouter)
app.use('/billing', billingRouter)
app.use('/agent', agentRouter)

app.use(errorHandler)

app.listen(config.PORT, () => {
  console.log(`DEDE API running on port ${config.PORT}`)
})

export default app
