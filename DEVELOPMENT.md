# Alertrix Development Guide

## Local Setup

### Prerequisites
- Node.js 18+
- PostgreSQL (Neon recommended)
- Git

### Installation

\`\`\`bash
# Clone the repository
git clone <your-repo-url>
cd alertrix

# Install dependencies
npm install

# Create .env.local file
cp .env.example .env.local

# Update DATABASE_URL in .env.local
# Get it from Neon console or docker-compose

# Run database setup
psql $DATABASE_URL < scripts/init-schema.sql

# Start development server
npm run dev
\`\`\`

Open [http://localhost:3000](http://localhost:3000)

## Project Structure

\`\`\`
alertrix/
├── app/
│   ├── api/           # API Route Handlers
│   ├── page.tsx       # Main dashboard
│   └── layout.tsx     # Root layout
├── components/        # React components
│   ├── ui/           # shadcn/ui components
│   ├── header.tsx
│   ├── map.tsx
│   ├── report-modal.tsx
│   └── ...
├── public/           # Static assets
│   └── service-worker.js
├── scripts/          # Database scripts
├── lib/              # Utility functions
└── styles/          # Global styles
\`\`\`

## Development Workflow

### Adding a New Feature

1. Create a branch: `git checkout -b feature/my-feature`
2. Make changes
3. Test locally: `npm run dev`
4. Run linter: `npm run lint`
5. Commit: `git commit -m "Add my feature"`
6. Push: `git push origin feature/my-feature`
7. Open Pull Request

### Database Changes

1. Create migration in `scripts/`
2. Test locally: `psql $DATABASE_URL < scripts/migration.sql`
3. Commit and push
4. Run in production after verification

### Component Development

- Use React 19+ hooks
- Use TypeScript for type safety
- Follow existing component patterns
- Test with different screen sizes

## Testing

\`\`\`bash
# Run tests (when added)
npm test

# Run linter
npm run lint

# Build for production
npm run build

# Start production server
npm start
\`\`\`

## API Development

### Adding a New Endpoint

1. Create file: `app/api/feature/route.ts`
2. Export handler: `export async function GET(request: Request)`
3. Use Neon client: `const sql = neon(process.env.DATABASE_URL!)`
4. Add error handling
5. Return JSON response

### Example:

\`\`\`typescript
import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DATABASE_URL!)

export async function GET(request: Request) {
  try {
    const data = await sql("SELECT * FROM table LIMIT 10")
    return Response.json(data)
  } catch (error) {
    console.error("[v0] Error:", error)
    return Response.json({ error: "Failed" }, { status: 500 })
  }
}
\`\`\`

## Debugging

### Enable Debug Logs

Look for `console.log("[v0] ...")` statements throughout the code.

### Browser DevTools

- Network tab: Check API responses
- Console: Review error messages
- Application: Check Service Worker status

### Database Debugging

\`\`\`bash
# Connect to database directly
psql $DATABASE_URL

# View tables
\dt

# Check data
SELECT * FROM crisis_reports LIMIT 10;
\`\`\`

## Performance Tips

- Use database indexes (already created)
- Cache API responses with SWR
- Lazy load components
- Optimize images
- Use Service Worker for offline support

## Useful Commands

\`\`\`bash
# Development
npm run dev

# Build
npm run build

# Production start
npm start

# Lint code
npm run lint

# Check types
npx tsc --noEmit
\`\`\`

## Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [React Documentation](https://react.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [Leaflet.js](https://leafletjs.com)
- [Neon Database](https://neon.tech)

## Troubleshooting

### Port 3000 already in use
\`\`\`bash
kill -9 $(lsof -t -i:3000)
npm run dev
\`\`\`

### node_modules issues
\`\`\`bash
rm -rf node_modules package-lock.json
npm install
\`\`\`

### Database connection error
- Verify `DATABASE_URL` is set correctly
- Check Neon project is running
- Ensure IP whitelist includes your machine
