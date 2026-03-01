'use client'

import React, { useState } from 'react'
import { callAIAgent, uploadFiles } from '@/lib/aiAgent'
import parseLLMJson from '@/lib/jsonParser'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { FiShield, FiUser } from 'react-icons/fi'
import { AiOutlineLoading3Quarters } from 'react-icons/ai'
import VendorForm from './sections/VendorForm'
import type { VendorFormData } from './sections/VendorForm'
import ResultCard from './sections/ResultCard'
import type { VendorResult } from './sections/ResultCard'

const AGENT_ID = '69a41700c624d66f1359bd40'

const SAMPLE_RESULT: VendorResult = {
  vendor_name: 'Tata Steel Industries Ltd.',
  risk_level: 'Low',
  decision: 'Approved',
  reason: 'All validations passed. GST, PAN, IFSC, and bank account details are verified and consistent. No duplicate vendor found in the system. The vendor has been successfully onboarded in SAP.',
  vendor_id: 'VND-2024-00847',
  confidence_score: 95,
  validation_details: {
    gst_valid: true,
    pan_valid: true,
    ifsc_valid: true,
    bank_valid: true,
  },
  missing_fields: [],
  duplicate_found: false,
  extracted_from_document: false,
}

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

export default function Page() {
  const [result, setResult] = useState<VendorResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [showSample, setShowSample] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  const displayResult = showSample ? SAMPLE_RESULT : result

  const handleSubmit = async (formData: VendorFormData, file: File | null) => {
    setLoading(true)
    setErrorMsg(null)
    setResult(null)
    setActiveAgentId(AGENT_ID)

    try {
      let assetIds: string[] = []

      if (file) {
        const uploadResult = await uploadFiles(file)
        if (uploadResult.success && Array.isArray(uploadResult.asset_ids)) {
          assetIds = uploadResult.asset_ids
        }
      }

      const message = `Vendor Onboarding Submission:
- Vendor Name: ${formData.vendorName}
- GST Number: ${formData.gstNumber}
- PAN Number: ${formData.panNumber}
- Bank Account Number: ${formData.bankAccount}
- IFSC Code: ${formData.ifscCode}
- Address: ${formData.address}
- Document Uploaded: ${file ? 'yes' : 'no'}

Please process this vendor onboarding request. Validate all fields, check for duplicates, assign risk level, make approval decision, and return the structured JSON response.`

      const agentResult = await callAIAgent(
        message,
        AGENT_ID,
        assetIds.length > 0 ? { assets: assetIds } : undefined
      )

      if (agentResult.success && agentResult.response?.result) {
        let parsedData = agentResult.response.result
        if (typeof parsedData === 'string') {
          parsedData = parseLLMJson(parsedData)
        }
        if (parsedData?.result && typeof parsedData.result === 'object') {
          parsedData = parsedData.result
        }
        setResult(parsedData as VendorResult)
      } else {
        setErrorMsg(agentResult.error ?? agentResult.response?.message ?? 'An unexpected error occurred. Please try again.')
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Network error. Please check your connection and try again.')
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }

  const handleReset = () => {
    setResult(null)
    setErrorMsg(null)
    setShowSample(false)
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-100 text-foreground">
        <div className="max-w-3xl mx-auto px-4 py-8 sm:py-12">
          <header className="text-center mb-8">
            <div className="inline-flex items-center justify-center h-14 w-14 rounded-2xl bg-primary/10 mb-4">
              <FiShield className="h-7 w-7 text-primary" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
              Vendor Onboarding Hub
            </h1>
            <p className="text-muted-foreground mt-2 text-sm sm:text-base max-w-lg mx-auto">
              Submit vendor details for automated validation, risk assessment, and onboarding approval powered by AI.
            </p>

            <div className="flex items-center justify-center gap-2 mt-5">
              <Switch
                id="sample-toggle"
                checked={showSample}
                onCheckedChange={(checked) => {
                  setShowSample(checked)
                  if (!checked && !result) {
                    setResult(null)
                  }
                }}
              />
              <Label htmlFor="sample-toggle" className="text-sm text-muted-foreground cursor-pointer">
                Sample Data
              </Label>
            </div>
          </header>

          {!displayResult ? (
            <VendorForm onSubmit={handleSubmit} loading={loading} />
          ) : (
            <ResultCard data={displayResult} onReset={handleReset} />
          )}

          {errorMsg && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-700 font-medium">Error</p>
              <p className="text-sm text-red-600 mt-1">{errorMsg}</p>
            </div>
          )}

          <Card className="mt-8 border-0 shadow-sm bg-card/80 backdrop-blur-sm rounded-xl">
            <CardContent className="py-4 px-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <FiUser className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-xs font-medium text-foreground">Vendor Onboarding Agent</p>
                    <p className="text-xs text-muted-foreground">Validates, assesses risk, and onboards vendors</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {activeAgentId === AGENT_ID ? (
                    <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200 gap-1">
                      <AiOutlineLoading3Quarters className="h-3 w-3 animate-spin" />
                      Processing
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200 gap-1">
                      <span className="h-1.5 w-1.5 rounded-full bg-green-500 inline-block" />
                      Ready
                    </Badge>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </ErrorBoundary>
  )
}
