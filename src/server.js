
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { OpenAI } from 'openai';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Production CORS configuration
const corsOptions = {
  origin: [
    'https://canvas-ai-live.lovable.app',
    'https://your-app-name.railway.app', // Will update after deployment
    'http://localhost:3000',
    'http://localhost:5173'
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
};

app.use(cors(corsOptions));
app.use(express.json({ limit: '10mb' }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  timeout: 60000,
  maxRetries: 2
});

const DEFAULT_MODEL = process.env.OPENAI_MODEL || 'gpt-4o-mini';

// Simple auth middleware
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  next();
};

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    service: 'Ozzymodo Master AI',
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString()
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Ozzymodo Master AI Backend is running!',
    endpoints: {
      health: '/health',
      ozzymodo: '/api/ozzymodo-master (POST)'
    },
    version: '1.0.0'
  });
});

// Ozzymodo Master endpoint
app.post('/api/ozzymodo-master', authMiddleware, async (req, res) => {
  try {
    const { action, artistId, instructions, strategy, timeframe } = req.body;

    console.log('🎵 Ozzymodo request:', { action, artistId });

    switch (action) {
      case 'generate_financials':
        return await handleGenerateFinancials(res, artistId, timeframe);
      
      case 'generate_strategy':
        return await handleGenerateStrategy(res, instructions, artistId);
      
      case 'execute_strategy':
        return await handleExecuteStrategy(res, strategy, artistId);
      
      case 'execute_promotion_strategy':
        return await handleExecutePromotionStrategy(res, strategy, artistId);
      
      default:
        return res.status(400).json({
          error: 'Unknown action',
          supportedActions: ['generate_financials', 'generate_strategy', 'execute_strategy', 'execute_promotion_strategy']
        });
    }

  } catch (error) {
    console.error('Ozzymodo error:', error);
    res.status(500).json({
      error: 'AI service unavailable',
      message: error.message
    });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    service: 'Ozzymodo Master AI',
    version: '1.0.0'
  });
});

// Enhanced Action Handlers with AI Integration
async function handleGenerateFinancials(res, artistId, timeframe = 'last_quarter') {
  try {
    const financials = await generateAIFinancials(artistId, timeframe);
    res.json({ financials });
  } catch (error) {
    console.error('AI financials failed, using template:', error);
    const templateFinancials = generateTemplateFinancials(timeframe);
    res.json({ financials: templateFinancials });
  }
}

async function handleGenerateStrategy(res, instructions, artistId) {
  console.log('📝 Generating AI strategy for:', instructions);
  
  try {
    const strategy = await generateAIStrategy(instructions, artistId);
    res.json({ strategy });
  } catch (error) {
    console.error('AI strategy failed, using template:', error);
    const templateStrategy = generateTemplateStrategy(instructions);
    res.json({ strategy: templateStrategy });
  }
}

async function handleExecuteStrategy(res, strategy, artistId) {
  const execution = {
    status: "in_progress",
    coordination: {
      ai_assistants_activated: 5,
      departments_engaged: Object.keys(strategy?.departments || {}).length,
      current_phase: "initial_setup"
    },
    tasks: [
      {
        department: "social_media",
        title: "Content Calendar Setup",
        status: "completed",
        result: "8-week calendar created with 45 posts scheduled across all platforms",
        completed_at: new Date().toISOString()
      },
      {
        department: "social_media", 
        title: "Album Teaser Campaign",
        status: "in_progress",
        progress: "40%",
        current_step: "Creating behind-the-scenes content"
      },
      {
        department: "streaming_presence",
        title: "Playlist Pitching",
        status: "in_progress", 
        progress: "25%",
        current_step: "Researching and compiling curator list"
      }
    ],
    next_update: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    overall_progress: "35%"
  };

  res.json({ execution });
}

async function handleExecutePromotionStrategy(res, strategy, artistId) {
  try {
    const campaign = await generateAIPromotionCampaign(strategy, artistId);
    res.json({ campaign });
  } catch (error) {
    console.error('AI promotion failed, using template:', error);
    const templateCampaign = generateTemplatePromotionCampaign(strategy);
    res.json({ campaign: templateCampaign });
  }
}

// AI Service Functions
async function generateAIStrategy(instructions, artistId) {
  const prompt = `As Ozzymodo, master AI music strategist, create a comprehensive record release strategy based on these instructions: "${instructions}"

Create a detailed, professional music release strategy with this JSON structure:
{
  "overview": "comprehensive strategy overview explaining the approach",
  "timeline": "overall timeline description with phases", 
  "tasks": [
    {
      "section": "Content Creation",
      "status": "pending",
      "description": "section description",
      "details": [
        {
          "task": "specific task name",
          "timeline": "timeline details",
          "deliverables": ["deliverable 1", "deliverable 2"],
          "success_metrics": ["metric 1", "metric 2"]
        }
      ]
    },
    {
      "section": "Music Distribution",
      "status": "pending", 
      "description": "section description",
      "details": []
    },
    {
      "section": "Press & Media Outreach",
      "status": "pending",
      "description": "section description", 
      "details": []
    },
    {
      "section": "Merchandise",
      "status": "pending",
      "description": "section description",
      "details": []
    },
    {
      "section": "Sync Licensing", 
      "status": "pending",
      "description": "section description",
      "details": []
    },
    {
      "section": "Touring & Live Events",
      "status": "pending",
      "description": "section description",
      "details": []
    },
    {
      "section": "Fan Engagement",
      "status": "pending",
      "description": "section description", 
      "details": []
    },
    {
      "section": "Single Promotion",
      "status": "pending",
      "description": "section description",
      "details": []
    }
  ]
}

Make it detailed, actionable, and tailored to the specific music genre, budget, and target audience mentioned. Include realistic timelines, specific deliverables, and measurable success metrics.`;

  const completion = await openai.chat.completions.create({
    model: DEFAULT_MODEL,
    messages: [
      {
        role: "system",
        content: `You are Ozzymodo, a master AI music industry strategist with 20+ years of experience. You create comprehensive, professional record release strategies that cover all aspects of music marketing and promotion. You always return valid, structured JSON with detailed timelines, specific deliverables, and measurable success metrics. Tailor your strategies to the specific genre, budget, and target audience provided.`
      },
      {
        role: "user",
        content: prompt
      }
    ],
    temperature: 0.7,
    max_tokens: 4000
  });

  const content = completion.choices[0]?.message?.content;
  
  if (!content) {
    throw new Error('AI response empty');
  }

  try {
    return JSON.parse(content);
  } catch (parseError) {
    console.error('Failed to parse AI response:', parseError);
    console.log('Raw AI response:', content);
    throw new Error('AI response format invalid');
  }
}

async function generateAIFinancials(artistId, timeframe) {
  const prompt = `Generate a realistic financial report for a music artist for the timeframe: ${timeframe}. Include revenue from streaming, merchandise, live shows, sync licensing, and expenses for production, marketing, distribution, etc.`;

  const completion = await openai.chat.completions.create({
    model: DEFAULT_MODEL,
    messages: [
      {
        role: "system",
        content: "You are a music business financial analyst. Generate realistic financial reports for independent musicians with detailed revenue streams, expenses, and actionable insights."
      },
      {
        role: "user",
        content: prompt
      }
    ],
    temperature: 0.3,
    max_tokens: 1500
  });

  const content = completion.choices[0]?.message?.content;
  
  try {
    return JSON.parse(content);
  } catch (parseError) {
    console.error('Failed to parse AI financials:', parseError);
    return generateTemplateFinancials(timeframe);
  }
}

async function generateAIPromotionCampaign(strategy, artistId) {
  const prompt = `Create a detailed promotion campaign execution plan based on this strategy: ${JSON.stringify(strategy)}`;

  const completion = await openai.chat.completions.create({
    model: DEFAULT_MODEL,
    messages: [
      {
        role: "system",
        content: "You are a music promotion expert. Create detailed campaign execution plans with phases, budgets, platforms, and expected outcomes."
      },
      {
        role: "user",
        content: prompt
      }
    ],
    temperature: 0.6,
    max_tokens: 2000
  });

  const content = completion.choices[0]?.message?.content;
  
  try {
    return JSON.parse(content);
  } catch (parseError) {
    console.error('Failed to parse AI campaign:', parseError);
    return generateTemplatePromotionCampaign(strategy);
  }
}

// Template Fallback Functions
function generateTemplateStrategy(instructions) {
  const albumMatch = instructions.match(/(album|single|EP)\s+(called|named)\s+["']?([^"'.!?]+)["']?/i);
  const albumName = albumMatch ? albumMatch[3] : "your release";
  const budgetMatch = instructions.match(/(low|moderate|medium|high)\s+budget/i);
  const budget = budgetMatch ? budgetMatch[1] : "moderate";
  
  return {
    overview: `Comprehensive music release strategy for "${albumName}" with ${budget} budget allocation. Focus on building audience engagement and maximizing platform visibility.`,
    timeline: "12-week pre-release to 4-week post-release campaign",
    tasks: [
      {
        section: "Content Creation",
        status: "pending",
        description: "Develop all visual and written assets for the campaign",
        details: [
          {
            task: "Create album artwork and promotional graphics",
            timeline: "Weeks 1-3",
            deliverables: ["High-res artwork", "Social media assets", "Press photos"],
            success_metrics: ["Brand consistency", "Engagement rates"]
          }
        ]
      },
      {
        section: "Music Distribution",
        status: "pending",
        description: "Ensure music is available on all major platforms",
        details: [
          {
            task: "Upload to digital distributors",
            timeline: "Weeks 4-5",
            deliverables: ["Platform delivery confirmation", "Pre-save links"],
            success_metrics: ["Platform coverage", "Pre-save numbers"]
          }
        ]
      }
    ]
  };
}

function generateTemplateFinancials(timeframe) {
  return {
    revenue: {
      streaming: 2850.00,
      merchandise: 2200.00,
      live_shows: 4200.00,
      sync_licensing: 3500.00,
      digital_sales: 800.00,
      total: 13550.00
    },
    expenses: {
      production: 2500.00,
      marketing: 1800.00,
      distribution: 99.00,
      equipment: 1200.00,
      travel: 800.00,
      studio_time: 600.00,
      total: 6999.00
    },
    netProfit: 6551.00,
    timeframe: timeframe,
    insights: [
      "Strong performance across all revenue streams",
      "Consider increasing marketing budget for next quarter",
      "Sync licensing shows excellent growth potential"
    ]
  };
}

function generateTemplatePromotionCampaign(strategy) {
  return {
    title: "Comprehensive Music Promotion Campaign",
    timeline: "16-week campaign duration",
    platforms: ["Spotify", "TikTok", "Instagram", "YouTube"],
    phases: [
      {
        phase: "Pre-Launch",
        activities: ["Teaser content", "Social media setup", "Press kit preparation"],
        budget: "$500-800"
      }
    ],
    expected_outcomes: ["Increased streams", "Social media growth", "Media coverage"]
  };
}

// Helper function to calculate future dates
function getFutureDate(daysFromNow) {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  return date.toISOString().split('T')[0];
}

// Error handling for uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Endpoint not found',
    message: `Route ${req.originalUrl} not found`
  });
});

// Error handler
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  res.status(500).json({
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'production' ? 'Something went wrong' : error.message
  });
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🎵 Ozzymodo Master AI running on port ${PORT}`);
  console.log(`✅ Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔑 OpenAI: ${process.env.OPENAI_API_KEY ? 'Ready' : 'Not configured'}`);
  console.log(`🌐 Server URL: http://0.0.0.0:${PORT}`);
});

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('🛑 Shutting down gracefully...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('🛑 Received SIGTERM, shutting down gracefully...');
  process.exit(0);
});