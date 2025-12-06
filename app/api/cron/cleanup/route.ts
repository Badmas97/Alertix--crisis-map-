import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DATABASE_URL!)

// This endpoint is called by Vercel Cron (daily at midnight UTC)
export async function GET() {
  try {
    // Delete expired reports
    await sql(`
      DELETE FROM crisis_reports 
      WHERE expires_at < CURRENT_TIMESTAMP 
      AND status != 'active'
    `)

    // Archive old deleted reports
    await sql(`
      UPDATE crisis_reports 
      SET status = 'archived'
      WHERE status = 'deleted' 
      AND updated_at < CURRENT_TIMESTAMP - INTERVAL '7 days'
    `)

    console.log("[v0] Cleanup cron job completed successfully")
    return Response.json({ success: true, message: "Cleanup completed" })
  } catch (error) {
    console.error("[v0] Cleanup cron job failed:", error)
    return Response.json({ error: "Cleanup failed" }, { status: 500 })
  }
}

export const runtime = "nodejs"
