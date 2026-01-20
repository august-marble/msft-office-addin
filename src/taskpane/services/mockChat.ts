// Mock chat service for Phase 2
// Simulates streaming responses before real API connection

const MOCK_RESPONSES = [
  {
    keywords: ['home office', 'deduct', 'rent'],
    response: `SUMMARY
You can deduct home office expenses if you rent your home, provided the space is used exclusively and regularly for business purposes.

ANALYSIS
Under IRC Section 280A, the home office deduction is available to taxpayers who use a portion of their home exclusively and regularly as their principal place of business. This applies regardless of whether you own or rent your home.

For renters, deductible expenses include:
- A proportionate share of rent based on the square footage used for business
- Utilities (electricity, heating, internet)
- Renter's insurance

The regular and exclusive use test requires that the space be used solely for business activities. A dual-purpose room generally does not qualify unless you can clearly delineate the business portion.

NEXT STEPS
- Measure the square footage of your dedicated workspace
- Calculate the percentage of total living space used for business
- Maintain records of all rent payments and utility bills
- Consider using the simplified method ($5 per square foot, up to 300 sq ft)

REFERENCES
- IRC Section 280A(c)(1)
- Treas. Reg. § 1.280A-2
- IRS Publication 587 (Business Use of Your Home)`,
  },
  {
    keywords: ['depreciation', 'vehicle', 'car'],
    response: `SUMMARY
Business vehicle depreciation allows you to recover the cost of a vehicle used for business purposes over time, subject to annual limitations under IRC Section 280F.

ANALYSIS
The depreciation rules for business vehicles are governed by several Code sections:

1. Section 168 provides the general MACRS depreciation rules
2. Section 280F imposes "luxury automobile" limitations
3. Section 179 allows immediate expensing (subject to limits)

For 2024, the first-year depreciation limits for passenger automobiles are:
- $12,200 (without bonus depreciation)
- $20,200 (with bonus depreciation)

Heavy SUVs (over 6,000 lbs GVWR) are not subject to these limits but have a $30,500 Section 179 cap.

You must maintain contemporaneous records documenting business vs. personal use mileage.

NEXT STEPS
- Document the vehicle's placed-in-service date
- Track all business mileage with a log
- Determine if the vehicle qualifies as a "heavy" vehicle
- Compare standard mileage rate vs. actual expense method

REFERENCES
- IRC Section 168(k) - Bonus depreciation
- IRC Section 280F - Limitation on luxury automobiles
- IRC Section 179 - Election to expense
- Rev. Proc. 2024-13`,
  },
  {
    keywords: ['qualified business income', 'qbi', '199a', 'pass-through'],
    response: `SUMMARY
The Section 199A qualified business income (QBI) deduction allows eligible taxpayers to deduct up to 20% of qualified business income from pass-through entities and sole proprietorships.

ANALYSIS
The QBI deduction under IRC Section 199A has several key components:

1. Basic Calculation: 20% of QBI from each qualified trade or business

2. Limitations (for taxpayers above threshold):
   - W-2 wage limitation: Greater of 50% of W-2 wages, OR 25% of W-2 wages plus 2.5% of unadjusted basis of qualified property
   - Specified service trade or business (SSTB) phase-out

3. For 2024, the thresholds are:
   - Single: $191,950 (phase-out begins)
   - MFJ: $383,900 (phase-out begins)

SSTBs (health, law, accounting, consulting, etc.) are fully excluded once income exceeds the phase-out range.

NEXT STEPS
- Identify all qualified trades or businesses
- Calculate QBI for each business separately
- Determine if any businesses are SSTBs
- Review W-2 wages and qualified property for limitation calculations

REFERENCES
- IRC Section 199A
- Treas. Reg. § 1.199A-1 through 1.199A-6
- IRS Notice 2019-07
- IRS Form 8995 and 8995-A`,
  },
  {
    keywords: ['default'],
    response: `SUMMARY
I can help you with tax research questions. Please provide more specific details about your tax situation.

ANALYSIS
As your tax research assistant, I can help with questions about:
- Federal income tax provisions (IRC sections, regulations, rulings)
- State and local tax (SALT) issues
- Tax planning strategies
- IRS guidance and procedures
- Tax court cases and precedents

For the most accurate response, please include:
- The specific tax issue or transaction
- Relevant facts and circumstances
- The tax year(s) in question
- Any applicable entity types

NEXT STEPS
- Describe your specific tax question in detail
- Include any relevant facts about the taxpayer or transaction
- Mention any specific Code sections you're researching

REFERENCES
- IRC (Internal Revenue Code)
- Treasury Regulations
- IRS Revenue Rulings and Procedures
- Tax Court decisions`,
  },
]

// Delay helper
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

// Find best matching response based on keywords
function findResponse(query: string): string {
  const lowerQuery = query.toLowerCase()

  for (const mock of MOCK_RESPONSES) {
    if (mock.keywords.includes('default')) continue
    if (mock.keywords.some((kw) => lowerQuery.includes(kw))) {
      return mock.response
    }
  }

  // Return default response
  return MOCK_RESPONSES.find((m) => m.keywords.includes('default'))!.response
}

// Split content into chunks for streaming simulation
function splitIntoChunks(content: string): string[] {
  const chunks: string[] = []
  const words = content.split(' ')

  let currentChunk = ''
  for (const word of words) {
    currentChunk += word + ' '
    // Create chunks of roughly 3-5 words
    if (currentChunk.split(' ').length >= 3 + Math.floor(Math.random() * 3)) {
      chunks.push(currentChunk)
      currentChunk = ''
    }
  }

  if (currentChunk) {
    chunks.push(currentChunk)
  }

  return chunks
}

/**
 * Send a mock message and stream the response
 * @param query - The user's question
 * @param onChunk - Callback called with each streamed chunk
 */
export async function sendMockMessage(
  query: string,
  onChunk: (chunk: string) => void
): Promise<void> {
  const response = findResponse(query)
  const chunks = splitIntoChunks(response)

  // Initial delay to simulate "thinking"
  await delay(500)

  // Stream chunks with variable delays
  for (const chunk of chunks) {
    onChunk(chunk)
    // Variable delay between 30-80ms for realistic streaming
    await delay(30 + Math.random() * 50)
  }
}

/**
 * Get the full response for a query (non-streaming)
 */
export function getMockResponse(query: string): string {
  return findResponse(query)
}
