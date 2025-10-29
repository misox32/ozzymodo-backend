// Quick test script for Ozzymodo
import dotenv from 'dotenv';
dotenv.config();

const TEST_TOKEN = 'test-token-123';

async function testOzzymodo() {
  const baseURL = 'http://localhost:3000/api/ozzymodo-master';

  const tests = [
    {
      action: 'generate_financials',
      data: { artistId: 'artist-123', timeframe: 'last_quarter' }
    },
    {
      action: 'generate_strategy', 
      data: {
        artistId: 'artist-123',
        instructions: 'I\'m releasing a summer pop single on July 15th. Need complete promotion strategy across all departments.'
      }
    },
    {
      action: 'execute_strategy',
      data: {
        artistId: 'artist-123',
        strategy: {
          overview: 'Test strategy execution',
          departments: {
            social_media: {
              tasks: [{ title: 'Test Task', description: 'Test', deadline: '2024-07-01', priority: 'high' }]
            }
          }
        }
      }
    },
    {
      action: 'execute_promotion_strategy',
      data: {
        artistId: 'artist-123', 
        strategy: {
          title: 'Test Promotion',
          timeline: '6 weeks'
        }
      }
    }
  ];

  for (const test of tests) {
    console.log(`\n🧪 Testing ${test.action}...`);
    
    try {
      const response = await fetch(baseURL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${TEST_TOKEN}`
        },
        body: JSON.stringify({
          action: test.action,
          ...test.data
        })
      });

      const result = await response.json();
      console.log(`✅ ${test.action}:`, JSON.stringify(result, null, 2).substring(0, 300) + '...');
      
    } catch (error) {
      console.error(`❌ ${test.action} failed:`, error.message);
    }
  }
}

// Check if server is running first
fetch('http://localhost:3000/health')
  .then(() => testOzzymodo())
  .catch(() => console.log('💡 Server not running. Start with: npm run dev'));