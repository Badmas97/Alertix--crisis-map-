import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DATABASE_URL!)

export async function POST(request: Request) {
  try {
    const { report_id, vote_type } = await request.json()
    const user_id = 1

    if (!report_id || !["upvote", "downvote"].includes(vote_type)) {
      return Response.json({ error: "Invalid vote parameters" }, { status: 400 })
    }

    // Insert or update vote
    await sql(
      `
      INSERT INTO votes (user_id, report_id, vote_type)
      VALUES ($1, $2, $3)
      ON CONFLICT (user_id, report_id) DO UPDATE SET vote_type = $3
    `,
      [user_id, report_id, vote_type],
    )

    // Update vote counts
    if (vote_type === "upvote") {
      await sql(
        `
        UPDATE crisis_reports 
        SET upvotes = upvotes + 1
        WHERE id = $1
      `,
        [report_id],
      )
      console.log("[v0] Upvote recorded for report:", report_id)
    } else {
      await sql(
        `
        UPDATE crisis_reports 
        SET downvotes = downvotes + 1
        WHERE id = $1
      `,
        [report_id],
      )

      // Check downvote thresholds
      const report = await sql("SELECT downvotes, status FROM crisis_reports WHERE id = $1", [report_id])

      if (report[0]) {
        const downvotes = report[0].downvotes

        // Auto-flag if downvotes exceed 10
        if (downvotes >= 10) {
          await sql("UPDATE crisis_reports SET flagged = true WHERE id = $1", [report_id])
          console.log("[v0] Report flagged:", report_id)
        }

        // Auto-hide if downvotes exceed 20
        if (downvotes >= 20) {
          await sql("UPDATE crisis_reports SET status = 'hidden' WHERE id = $1", [report_id])
          console.log("[v0] Report hidden:", report_id)
        }

        // Auto-delete if downvotes exceed 35
        if (downvotes >= 35) {
          await sql("UPDATE crisis_reports SET status = 'deleted' WHERE id = $1", [report_id])
          console.log("[v0] Report deleted:", report_id)
        }
      }
    }

    return Response.json({ success: true })
  } catch (error) {
    console.error("[v0] Voting error:", error)
    return Response.json({ error: "Failed to submit vote" }, { status: 500 })
  }
}
