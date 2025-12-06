import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DATABASE_URL!)

export async function GET() {
  try {
    const categories = await sql("SELECT id, name, icon, color, description FROM crisis_categories ORDER BY name")
    return Response.json(categories)
  } catch (error) {
    console.error("[v0] Database error:", error)
    return Response.json({ error: "Failed to fetch categories" }, { status: 500 })
  }
}
