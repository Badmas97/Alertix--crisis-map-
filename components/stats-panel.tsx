"use client"

import { Card } from "@/components/ui/card"
import { AlertTriangle, TrendingUp, Clock } from "lucide-react"

interface StatsPanelProps {
  reports: any[]
}

export default function StatsPanel({ reports }: StatsPanelProps) {
  const activeReports = reports.filter((r) => r.status === "active").length
  const totalVotes = reports.reduce((sum, r) => sum + r.upvotes + r.downvotes, 0)
  const avgConfidence = (reports.reduce((sum, r) => sum + r.confidence_score, 0) / (reports.length || 1)).toFixed(2)

  return (
    <div className="space-y-3">
      <Card className="p-4 border border-border">
        <div className="flex items-center gap-3">
          <AlertTriangle className="h-5 w-5 text-destructive" />
          <div>
            <p className="text-xs text-muted-foreground">Active Reports</p>
            <p className="text-2xl font-bold text-foreground">{activeReports}</p>
          </div>
        </div>
      </Card>

      <Card className="p-4 border border-border">
        <div className="flex items-center gap-3">
          <TrendingUp className="h-5 w-5 text-accent" />
          <div>
            <p className="text-xs text-muted-foreground">Community Votes</p>
            <p className="text-2xl font-bold text-foreground">{totalVotes}</p>
          </div>
        </div>
      </Card>

      <Card className="p-4 border border-border">
        <div className="flex items-center gap-3">
          <Clock className="h-5 w-5 text-primary" />
          <div>
            <p className="text-xs text-muted-foreground">Avg Confidence</p>
            <p className="text-2xl font-bold text-foreground">{avgConfidence}</p>
          </div>
        </div>
      </Card>
    </div>
  )
}
