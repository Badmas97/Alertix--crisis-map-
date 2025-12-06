import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DATABASE_URL!)

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const query = searchParams.get("q") || ""
    const categoryIds = searchParams.getAll("categories[]")
    const latitude = searchParams.get("lat")
    const longitude = searchParams.get("lng")
    const radius = searchParams.get("radius") || "10"

    let sqlQuery = `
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
    `

    const params: any[] = []

    // Text search
    if (query) {
      sqlQuery += ` AND (cr.title ILIKE $${params.length + 1} OR cr.description ILIKE $${params.length + 2})`
      params.push(`%${query}%`, `%${query}%`)
    }

    // Category filter
    if (categoryIds.length > 0) {
      const categoryNums = categoryIds.map(Number)
      sqlQuery += ` AND cr.category_id = ANY($${params.length + 1}::int[])`
      params.push(categoryNums)
    }

    // Location radius filter (if coordinates provided)
    if (latitude && longitude) {
      sqlQuery += `
        AND (
          (cr.latitude - $${params.length + 1})^2 + 
          (cr.longitude - $${params.length + 2})^2
        ) <= ($${params.length + 3} / 111)^2
      `
      params.push(Number.parseFloat(latitude), Number.parseFloat(longitude), Number.parseFloat(radius))
    }

    sqlQuery += ` ORDER BY cr.created_at DESC LIMIT 100`

    const results = await sql(sqlQuery, params)

    console.log("[v0] Search query executed with params:", params)

    return Response.json(results)
  } catch (error) {
    console.error("[v0] Search error:", error)
    return Response.json({ error: "Search failed" }, { status: 500 })
  }
}
