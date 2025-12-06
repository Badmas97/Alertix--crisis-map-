import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DATABASE_URL!)

export async function GET() {
  try {
    const notifications = await sql(
      `
      SELECT id, user_id, report_id, title, message, notification_type, is_read, created_at
      FROM notifications
      WHERE user_id = $1
      ORDER BY created_at DESC
      LIMIT 20
    `,
      [1],
    )

    return Response.json(notifications)
  } catch (error) {
    console.error("[v0] Database error:", error)
    return Response.json({ error: "Failed to fetch notifications" }, { status: 500 })
  }
}
