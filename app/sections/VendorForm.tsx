'use client'

import React, { useState, useRef } from 'react'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { FiUpload, FiFileText, FiX, FiShield } from 'react-icons/fi'
import { AiOutlineLoading3Quarters } from 'react-icons/ai'

export interface VendorFormData {
  vendorName: string
  gstNumber: string
  panNumber: string
  bankAccount: string
  ifscCode: string
  address: string
}

interface VendorFormProps {
  onSubmit: (formData: VendorFormData, file: File | null) => Promise<void>
  loading: boolean
}

export default function VendorForm({ onSubmit, loading }: VendorFormProps) {
  const [formData, setFormData] = useState<VendorFormData>({
    vendorName: '',
    gstNumber: '',
    panNumber: '',
    bankAccount: '',
    ifscCode: '',
    address: '',
  })
  const [errors, setErrors] = useState<Partial<Record<keyof VendorFormData, string>>>({})
  const [file, setFile] = useState<File | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleChange = (field: keyof VendorFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors(prev => {
        const next = { ...prev }
        delete next[field]
        return next
      })
    }
  }

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof VendorFormData, string>> = {}
    if (!formData.vendorName.trim()) newErrors.vendorName = 'Vendor name is required'
    if (!formData.gstNumber.trim()) newErrors.gstNumber = 'GST number is required'
    if (!formData.panNumber.trim()) newErrors.panNumber = 'PAN number is required'
    if (!formData.bankAccount.trim()) newErrors.bankAccount = 'Bank account number is required'
    if (!formData.ifscCode.trim()) newErrors.ifscCode = 'IFSC code is required'
    if (!formData.address.trim()) newErrors.address = 'Address is required'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async () => {
    if (!validate()) return
    await onSubmit(formData, file)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] ?? null
    setFile(selected)
  }

  const removeFile = () => {
    setFile(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <Card className="w-full shadow-lg border-0 bg-card rounded-xl">
      <CardHeader className="pb-4">
        <CardTitle className="text-xl font-semibold text-foreground">Vendor Details</CardTitle>
        <CardDescription className="text-muted-foreground">
          Fill in the vendor information below. All fields marked with * are required.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <Label htmlFor="vendorName" className="text-sm font-medium">Vendor Name *</Label>
            <Input
              id="vendorName"
              placeholder="e.g., Acme Industries Pvt. Ltd."
              value={formData.vendorName}
              onChange={(e) => handleChange('vendorName', e.target.value)}
              disabled={loading}
              className={errors.vendorName ? 'border-red-400 focus-visible:ring-red-400' : ''}
            />
            {errors.vendorName && <p className="text-xs text-red-500">{errors.vendorName}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="gstNumber" className="text-sm font-medium">GST Number *</Label>
            <Input
              id="gstNumber"
              placeholder="e.g., 22AAAAA0000A1Z5"
              value={formData.gstNumber}
              onChange={(e) => handleChange('gstNumber', e.target.value.toUpperCase())}
              disabled={loading}
              className={errors.gstNumber ? 'border-red-400 focus-visible:ring-red-400' : ''}
            />
            {errors.gstNumber && <p className="text-xs text-red-500">{errors.gstNumber}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="panNumber" className="text-sm font-medium">PAN Number *</Label>
            <Input
              id="panNumber"
              placeholder="e.g., ABCDE1234F"
              value={formData.panNumber}
              onChange={(e) => handleChange('panNumber', e.target.value.toUpperCase())}
              disabled={loading}
              className={errors.panNumber ? 'border-red-400 focus-visible:ring-red-400' : ''}
            />
            {errors.panNumber && <p className="text-xs text-red-500">{errors.panNumber}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="bankAccount" className="text-sm font-medium">Bank Account Number *</Label>
            <Input
              id="bankAccount"
              placeholder="e.g., 1234567890"
              value={formData.bankAccount}
              onChange={(e) => handleChange('bankAccount', e.target.value)}
              disabled={loading}
              className={errors.bankAccount ? 'border-red-400 focus-visible:ring-red-400' : ''}
            />
            {errors.bankAccount && <p className="text-xs text-red-500">{errors.bankAccount}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="ifscCode" className="text-sm font-medium">IFSC Code *</Label>
            <Input
              id="ifscCode"
              placeholder="e.g., SBIN0001234"
              value={formData.ifscCode}
              onChange={(e) => handleChange('ifscCode', e.target.value.toUpperCase())}
              disabled={loading}
              className={errors.ifscCode ? 'border-red-400 focus-visible:ring-red-400' : ''}
            />
            {errors.ifscCode && <p className="text-xs text-red-500">{errors.ifscCode}</p>}
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="address" className="text-sm font-medium">Address *</Label>
          <Textarea
            id="address"
            placeholder="Full business address including city, state, and pincode"
            value={formData.address}
            onChange={(e) => handleChange('address', e.target.value)}
            disabled={loading}
            rows={3}
            className={errors.address ? 'border-red-400 focus-visible:ring-red-400' : ''}
          />
          {errors.address && <p className="text-xs text-red-500">{errors.address}</p>}
        </div>

        <div className="space-y-1.5">
          <Label className="text-sm font-medium">Supporting Document (Optional)</Label>
          <p className="text-xs text-muted-foreground mb-2">Upload a PDF or image for automatic data extraction</p>
          {!file ? (
            <div
              className="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer hover:border-primary/50 hover:bg-muted/30 transition-all duration-200"
              onClick={() => fileInputRef.current?.click()}
            >
              <FiUpload className="mx-auto h-8 w-8 text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">Click to upload PDF or image</p>
              <p className="text-xs text-muted-foreground mt-1">PDF, PNG, JPG up to 10MB</p>
            </div>
          ) : (
            <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg border">
              <FiFileText className="h-5 w-5 text-primary shrink-0" />
              <span className="text-sm truncate flex-1">{file.name}</span>
              <button
                type="button"
                onClick={removeFile}
                disabled={loading}
                className="text-muted-foreground hover:text-red-500 transition-colors"
              >
                <FiX className="h-4 w-4" />
              </button>
            </div>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.png,.jpg,.jpeg"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        <Button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full h-11 text-sm font-medium"
          size="lg"
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <AiOutlineLoading3Quarters className="h-4 w-4 animate-spin" />
              Processing Vendor...
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <FiShield className="h-4 w-4" />
              Submit for Onboarding
            </span>
          )}
        </Button>
      </CardContent>
    </Card>
  )
}
