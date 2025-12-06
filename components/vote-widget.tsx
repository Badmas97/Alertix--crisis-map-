"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { ThumbsUp, ThumbsDown, Loader2 } from "lucide-react"

interface VoteWidgetProps {
  reportId: number
  initialUpvotes: number
  initialDownvotes: number
  onVoteSuccess?: () => void
}

export default function VoteWidget({ reportId, initialUpvotes, initialDownvotes, onVoteSuccess }: VoteWidgetProps) {
  const [upvotes, setUpvotes] = useState(initialUpvotes)
  const [downvotes, setDownvotes] = useState(initialDownvotes)
  const [userVote, setUserVote] = useState<"upvote" | "downvote" | null>(
    localStorage.getItem(`vote-${reportId}`) as any,
  )
  const [loading, setLoading] = useState(false)

  const handleVote = async (voteType: "upvote" | "downvote") => {
    setLoading(true)
    try {
      const res = await fetch("/api/votes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ report_id: reportId, vote_type: voteType }),
      })

      if (res.ok) {
        if (voteType === "upvote") {
          setUpvotes(upvotes + 1)
        } else {
          setDownvotes(downvotes + 1)
        }
        setUserVote(voteType)
        localStorage.setItem(`vote-${reportId}`, voteType)
        console.log("[v0] Vote recorded:", voteType)
        onVoteSuccess?.()
      }
    } catch (error) {
      console.error("[v0] Failed to submit vote:", error)
    } finally {
      setLoading(false)
    }
  }

  const trustScore = ((upvotes / (upvotes + downvotes + 1)) * 100).toFixed(0)

  return (
    <div className="flex items-center gap-3">
      <Button
        size="sm"
        variant={userVote === "upvote" ? "default" : "outline"}
        onClick={() => handleVote("upvote")}
        disabled={loading}
        className="gap-1 bg-green-600 hover:bg-green-700 text-white"
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ThumbsUp className="h-4 w-4" />}
        {upvotes}
      </Button>

      <Button
        size="sm"
        variant={userVote === "downvote" ? "default" : "outline"}
        onClick={() => handleVote("downvote")}
        disabled={loading}
        className="gap-1 bg-red-600 hover:bg-red-700 text-white"
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ThumbsDown className="h-4 w-4" />}
        {downvotes}
      </Button>

      <div className="ml-auto text-xs">
        <p className="font-semibold text-green-600">{trustScore}% verified</p>
      </div>
    </div>
  )
}
