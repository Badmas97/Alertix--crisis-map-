import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DATABASE_URL!)

export async function GET(request: Request) {
  try {
    const reports = await sql(`
      SELECT 
        cr.id,
        cr.user_id,
        cr.category_id,
        cr.title,
        cr.description,
        cr.latitude,
        cr.longitude,
        cr.image_url,
        cr.confidence_score,
        cr.upvotes,
        cr.downvotes,
        cr.status,
        cr.flagged,
        cr.created_at,
        cr.updated_at,
        cc.name as category_name,
        cc.icon,
        cc.color
      FROM crisis_reports cr
      JOIN crisis_categories cc ON cr.category_id = cc.id
      WHERE cr.status = 'active' AND cr.expires_at > NOW()
      ORDER BY cr.created_at DESC
      LIMIT 100
    `)

    return Response.json(reports)
  } catch (error) {
    console.error("[v0] Database error:", error)
    return Response.json({ error: "Failed to fetch reports" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { title, description, category_id, latitude, longitude, image_url = null } = body

    // AI Classification would happen here
    const confidence_score = 0.85

    const result = await sql(
      `
      INSERT INTO crisis_reports 
      (user_id, category_id, title, description, latitude, longitude, image_url, confidence_score, status)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'active')
      RETURNING *
    `,
      [1, category_id, title, description, latitude, longitude, image_url, confidence_score],
    )

    return Response.json(result[0], { status: 201 })
  } catch (error) {
    console.error("[v0] Database error:", error)
    return Response.json({ error: "Failed to create report" }, { status: 500 })
  }
}
