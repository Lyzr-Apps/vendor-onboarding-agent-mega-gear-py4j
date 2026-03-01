'use client'

import React, { useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'
import { FiCheck, FiX, FiAlertTriangle, FiCopy, FiRefreshCw, FiShield, FiHash, FiFileText } from 'react-icons/fi'

export interface VendorResult {
  vendor_name?: string
  risk_level?: string
  decision?: string
  reason?: string
  vendor_id?: string | null
  confidence_score?: number
  validation_details?: {
    gst_valid?: boolean
    pan_valid?: boolean
    ifsc_valid?: boolean
    bank_valid?: boolean
  }
  missing_fields?: string[]
  duplicate_found?: boolean
  extracted_from_document?: boolean
}

interface ResultCardProps {
  data: VendorResult
  onReset: () => void
}

function getRiskColor(risk?: string) {
  const r = (risk ?? '').toLowerCase()
  if (r === 'low') return 'bg-green-100 text-green-800 border-green-200'
  if (r === 'medium') return 'bg-amber-100 text-amber-800 border-amber-200'
  if (r === 'high') return 'bg-red-100 text-red-800 border-red-200'
  return 'bg-gray-100 text-gray-800 border-gray-200'
}

function getDecisionColor(decision?: string) {
  const d = (decision ?? '').toLowerCase()
  if (d === 'approved') return 'bg-green-100 text-green-800 border-green-200'
  if (d === 'review') return 'bg-amber-100 text-amber-800 border-amber-200'
  if (d === 'rejected') return 'bg-red-100 text-red-800 border-red-200'
  return 'bg-gray-100 text-gray-800 border-gray-200'
}

function getDecisionIcon(decision?: string) {
  const d = (decision ?? '').toLowerCase()
  if (d === 'approved') return <FiCheck className="h-4 w-4" />
  if (d === 'rejected') return <FiX className="h-4 w-4" />
  return <FiAlertTriangle className="h-4 w-4" />
}

function ValidationItem({ label, valid }: { label: string; valid?: boolean }) {
  return (
    <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-muted/40">
      <span className="text-sm text-foreground">{label}</span>
      {valid ? (
        <span className="flex items-center gap-1 text-green-600 text-sm font-medium">
          <FiCheck className="h-4 w-4" /> Valid
        </span>
      ) : (
        <span className="flex items-center gap-1 text-red-500 text-sm font-medium">
          <FiX className="h-4 w-4" /> Invalid
        </span>
      )}
    </div>
  )
}

export default function ResultCard({ data, onReset }: ResultCardProps) {
  const [copied, setCopied] = useState(false)

  const copyVendorId = () => {
    if (data?.vendor_id) {
      navigator.clipboard.writeText(data.vendor_id).then(() => {
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      }).catch(() => {})
    }
  }

  const score = typeof data?.confidence_score === 'number' ? data.confidence_score : 0
  const missingFields = Array.isArray(data?.missing_fields) ? data.missing_fields : []
  const vd = data?.validation_details

  return (
    <Card className="w-full shadow-lg border-0 bg-card rounded-xl overflow-hidden">
      <div className={cn(
        "h-2",
        (data?.decision ?? '').toLowerCase() === 'approved' ? 'bg-green-500' :
        (data?.decision ?? '').toLowerCase() === 'rejected' ? 'bg-red-500' : 'bg-amber-500'
      )} />
      <CardHeader className="pb-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <CardTitle className="text-xl font-semibold text-foreground">
              {data?.vendor_name ?? 'Unknown Vendor'}
            </CardTitle>
            <p className="text-sm text-muted-foreground mt-1">Onboarding Assessment Result</p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="outline" className={cn("text-xs font-medium px-3 py-1 border", getRiskColor(data?.risk_level))}>
              <FiShield className="h-3 w-3 mr-1" />
              {data?.risk_level ?? 'N/A'} Risk
            </Badge>
            <Badge variant="outline" className={cn("text-xs font-medium px-3 py-1 border", getDecisionColor(data?.decision))}>
              {getDecisionIcon(data?.decision)}
              <span className="ml-1">{data?.decision ?? 'Pending'}</span>
            </Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        {data?.reason && (
          <div className="p-4 bg-muted/30 rounded-lg border border-border/50">
            <p className="text-sm font-medium text-foreground mb-1">Assessment Reason</p>
            <p className="text-sm text-muted-foreground leading-relaxed">{data.reason}</p>
          </div>
        )}

        {data?.vendor_id ? (
          <div className="flex items-center gap-3 p-4 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-900">
            <FiHash className="h-5 w-5 text-green-600 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-green-700 dark:text-green-400">Vendor ID</p>
              <p className="text-sm font-mono font-semibold text-green-800 dark:text-green-300 truncate">{data.vendor_id}</p>
            </div>
            <Button variant="ghost" size="sm" onClick={copyVendorId} className="shrink-0 h-8 px-2">
              {copied ? <FiCheck className="h-4 w-4 text-green-600" /> : <FiCopy className="h-4 w-4 text-muted-foreground" />}
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-3 p-4 bg-muted/30 rounded-lg border border-border/50">
            <FiHash className="h-5 w-5 text-muted-foreground shrink-0" />
            <div>
              <p className="text-xs font-medium text-muted-foreground">Vendor ID</p>
              <p className="text-sm text-muted-foreground">Pending / N/A</p>
            </div>
          </div>
        )}

        <div>
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium text-foreground">Confidence Score</p>
            <span className="text-sm font-semibold text-foreground">{score}%</span>
          </div>
          <Progress value={score} className="h-2.5" />
        </div>

        <Separator />

        <div>
          <p className="text-sm font-medium text-foreground mb-3">Validation Details</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <ValidationItem label="GST Number" valid={vd?.gst_valid} />
            <ValidationItem label="PAN Number" valid={vd?.pan_valid} />
            <ValidationItem label="IFSC Code" valid={vd?.ifsc_valid} />
            <ValidationItem label="Bank Account" valid={vd?.bank_valid} />
          </div>
        </div>

        {missingFields.length > 0 && (
          <div>
            <p className="text-sm font-medium text-foreground mb-2">Missing Fields</p>
            <div className="flex flex-wrap gap-2">
              {missingFields.map((field, i) => (
                <Badge key={i} variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 text-xs">
                  <FiAlertTriangle className="h-3 w-3 mr-1" />
                  {field}
                </Badge>
              ))}
            </div>
          </div>
        )}

        <Separator />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
            <div className={cn(
              "h-8 w-8 rounded-full flex items-center justify-center shrink-0",
              data?.duplicate_found ? "bg-red-100 text-red-600" : "bg-green-100 text-green-600"
            )}>
              {data?.duplicate_found ? <FiAlertTriangle className="h-4 w-4" /> : <FiCheck className="h-4 w-4" />}
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Duplicate Check</p>
              <p className="text-sm font-medium text-foreground">{data?.duplicate_found ? 'Duplicate Found' : 'No Duplicate'}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
            <div className={cn(
              "h-8 w-8 rounded-full flex items-center justify-center shrink-0",
              data?.extracted_from_document ? "bg-blue-100 text-blue-600" : "bg-gray-100 text-gray-500"
            )}>
              <FiFileText className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Document Extraction</p>
              <p className="text-sm font-medium text-foreground">{data?.extracted_from_document ? 'Extracted from Document' : 'Manually Entered'}</p>
            </div>
          </div>
        </div>

        <Button onClick={onReset} variant="outline" className="w-full h-10 mt-2">
          <FiRefreshCw className="h-4 w-4 mr-2" />
          Submit New Vendor
        </Button>
      </CardContent>
    </Card>
  )
}
