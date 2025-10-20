import { useState, useEffect, useCallback, useMemo } from 'react'
import { Link } from '@inertiajs/react'
import { Button } from "@/Components/ui/button"
import { 
  Building2, 
  User, 
  Mail, 
  Phone, 
  MapPin,
  Clock,
  FileText,
  Upload,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Eye,
  Download,
  Edit,
  Save,
  X,
  ExternalLink,
  Check
} from "lucide-react"
import { useTheme } from '@/contexts/ThemeContext'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/Components/ui/tooltip'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/Components/ui/dialog'

const csrfToken = typeof document !== 'undefined'
  ? document.querySelector('meta[name="csrf-token"]')?.getAttribute('content')
  : null

// Move InfoField outside the main component to prevent recreation
const InfoField = ({ 
  label, 
  value, 
  type = 'text', 
  required = false, 
  fieldName, 
  isEditing, 
  editedData, 
  setEditedData, 
  theme,
  getTimeInputValue,
  getFileDisplayName,
  getDateInputValue,
  formatValue,
  handleViewFile,
  handleDownloadFile,
  getDocumentForField,
  getStoredFileName
}) => (
  <div className="space-y-1">
    <label className={`text-sm font-medium transition-colors duration-200 ${
      theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
    }`}>
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    {isEditing ? (
      <div className="space-y-2">
        {type === 'select' ? (
          <select
            value={editedData[fieldName] ?? (value ?? '')}
            onChange={(e) => setEditedData(prev => ({ ...prev, [fieldName]: e.target.value }))}
            className={`w-full p-3 rounded-lg border transition-colors duration-200 ${
              theme === 'dark' 
                ? 'bg-slate-700 border-slate-600 text-slate-100 focus:border-blue-500 focus:ring-1 focus:ring-blue-500' 
                : 'bg-white border-slate-200 text-slate-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
            }`}
          >
            <option value="">Select {label}</option>
            {/* Add your dropdown options here based on the field */}
          </select>
        ) : type === 'boolean' ? (
          <select
            value={editedData[fieldName] !== undefined ? editedData[fieldName] : (value ? '1' : '0')}
            onChange={(e) => setEditedData(prev => ({ ...prev, [fieldName]: e.target.value === '1' }))}
            className={`w-full p-3 rounded-lg border transition-colors duration-200 ${
              theme === 'dark' 
                ? 'bg-slate-700 border-slate-600 text-slate-100 focus:border-blue-500 focus:ring-1 focus:ring-blue-500' 
                : 'bg-white border-slate-200 text-slate-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
            }`}
          >
            <option value="0">No</option>
            <option value="1">Yes</option>
          </select>
        ) : type === 'date' ? (
          <input
            type="date"
            value={getDateInputValue(fieldName, value)}
            onChange={(e) => setEditedData(prev => ({ ...prev, [fieldName]: e.target.value }))}
            className={`w-full p-3 rounded-lg border transition-colors duration-200 ${
              theme === 'dark' 
                ? 'bg-slate-700 border-slate-600 text-slate-100 focus:border-blue-500 focus:ring-1 focus:ring-blue-500' 
                : 'bg-white border-slate-200 text-slate-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
            }`}
          />
        ) : type === 'time' ? (
          <input
            type="time"
            step="60"
            value={getTimeInputValue(fieldName, value)}
            onChange={(e) => setEditedData(prev => ({ ...prev, [fieldName]: e.target.value }))}
            className={`w-full p-3 rounded-lg border transition-colors duration-200 ${
              theme === 'dark' 
                ? 'bg-slate-700 border-slate-600 text-slate-100 focus:border-blue-500 focus:ring-1 focus:ring-blue-500' 
                : 'bg-white border-slate-200 text-slate-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
            }`}
            placeholder={`Enter ${label.toLowerCase()}`}
          />
        ) : type === 'file' ? (
          <div className="space-y-1">
            {/* Show currently stored filename, if any */}
            {(() => {
              const displayName = getFileDisplayName(fieldName, value)
              return displayName ? (
                <div className={theme === 'dark' ? 'text-slate-300 text-sm' : 'text-slate-600 text-sm'}>
                  Current: {displayName}
                </div>
              ) : null
            })()}
            <input
              type="file"
              onChange={(e) => {
                const f = e.target.files && e.target.files[0] ? e.target.files[0] : null
                setEditedData(prev => ({ ...prev, [fieldName]: f }))
              }}
              className={`w-full p-3 rounded-lg border transition-colors duration-200 ${
                theme === 'dark' 
                  ? 'bg-slate-700 border-slate-600 text-slate-100 focus:border-blue-500 focus:ring-1 focus:ring-blue-500' 
                  : 'bg-white border-slate-200 text-slate-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
              }`}
            />
          </div>
        ) : (
          <input
            type={type === 'tin' ? 'text' : type}
            value={editedData[fieldName] !== undefined ? editedData[fieldName] : (value || '')}
            onChange={(e) => setEditedData(prev => ({ ...prev, [fieldName]: e.target.value }))}
            className={`w-full p-3 rounded-lg border transition-colors duration-200 ${
              theme === 'dark' 
                ? 'bg-slate-700 border-slate-600 text-slate-100 focus:border-blue-500 focus:ring-1 focus:ring-blue-500' 
                : 'bg-white border-slate-200 text-slate-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
            }`}
            placeholder={`Enter ${label.toLowerCase()}`}
          />
        )}
      </div>
    ) : (
      <div className={`p-3 rounded-lg border transition-colors duration-200 ${
        theme === 'dark' 
          ? 'bg-slate-700 border-slate-600 text-slate-100' 
          : 'bg-slate-50 border-slate-200 text-slate-900'
      }`}>
        {formatValue(value, type, fieldName)}
      </div>
    )}
  </div>
)

export default function ViewCustomerDetails({ customer }) {
  const { theme } = useTheme()
  const [showOptionalAddress, setShowOptionalAddress] = useState(false)
  const [showOptionalBillingAddress, setShowOptionalBillingAddress] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [editedData, setEditedData] = useState({})
  const [viewingFile, setViewingFile] = useState(null)
  const [fileModalOpen, setFileModalOpen] = useState(false)
  const [showApproveConfirm, setShowApproveConfirm] = useState(false)
  const [showRejectConfirm, setShowRejectConfirm] = useState(false)

  // Map fieldName -> tbl_attachment_type.doc_ref_number
  const fieldToAttachmentType = {
    signed_trade_discount_agreement_doc_id: 'ATMNT-001',
    trade_asset_agreement_doc_id: 'ATMNT-002',
    certificate_of_registration_bir_form_2303_or_tin_id_doc_id: 'ATMNT-003',
    certificate_of_registration_bir_form_2303_doc_id: 'ATMNT-004',
    two_valid_ids_doc_id: 'ATMNT-005',
    proof_of_location_of_business_office_and_delivery_doc_id: 'ATMNT-006',
    signed_paw_doc_id: 'ATMNT-007',
    written_endorsement_doc_id: 'ATMNT-008',
    articles_of_partnership_or_incorporation_doc_id: 'ATMNT-009',
    business_permit_doc_id: 'ATMNT-010',
    customer_credit_recommendation_form_doc_id: 'ATMNT-011',
  }
  
  // Map fieldName -> backend upload field_key (CustomerDocumentController@store)
const fieldToUploadKey = {
  signed_trade_discount_agreement_doc_id: 'tradeDiscountAgreement',
  trade_asset_agreement_doc_id: 'tradeAssetAgreement',
  certificate_of_registration_bir_form_2303_or_tin_id_doc_id: 'bir2303FormOrTin',
  certificate_of_registration_bir_form_2303_doc_id: 'bir2303Form',
  two_valid_ids_doc_id: 'validIds',
  proof_of_location_of_business_office_and_delivery_doc_id: 'proofOfLocation',
  signed_paw_doc_id: 'signedPaw',
  written_endorsement_doc_id: 'writtenEndorsement',
  articles_of_partnership_or_incorporation_doc_id: 'articleOfPartnership',
  business_permit_doc_id: 'businessPermit',
  customer_credit_recommendation_form_doc_id: 'customerCreditRecommendationForm',
}

const fileFieldNames = Object.keys(fieldToUploadKey)

const booleanFieldNames = [
  'trade_discount',
  'trade_asset_request',
]

const timeFieldNames = [
  'opening_hours',
]

const dateFieldNames = [
  'delivery_day',
  'created_at',
  'updated_at',
]

const selectFieldNames = [
  'company',
  'division',
  'distribution_channel',
  'customer_group',
  'sales_office',
  'sales_group',
  'sales_agent',
  'price_group',
  'customer_type',
  'mode_of_payment',
  'requested_payment_terms',
]

const allFieldNames = [
  // General
  'company','invoice_name','business_style','tin','opening_hours','delivery_day',
  // Purchasing
  'contact_person_pd','mobile_number_pd','email_address_pd',
  // Accounting
  'contact_person_ad','mobile_number_ad','email_address_ad',
  // Shipping
  'street_shipping_address','street2_shipping_address','district_shipping_address',
  'house_number_shipping_address','postal_code_shipping_address','city_shipping_address',
  'country_shipping_address','region_shipping_address',
  // Billing
  'street_billing_address','street2_billing_address','district_billing_address',
  'house_number_billing_address','postal_code_billing_address','city_billing_address',
  'country_billing_address','region_billing_address',
  // Sales
  'division','distribution_channel','customer_group','sales_office',
  'sales_group','sales_agent','price_group',
  // Billing info
  'customer_type','mode_of_payment','requested_payment_terms',
  'requested_credit_line','credit_line','other_payment_terms',
  // Flags + dependent
  'trade_discount','discount','signed_trade_discount_agreement_doc_id',
  'trade_asset_request','trade_asset_agreement_doc_id',
  // Documentary
  'certificate_of_registration_bir_form_2303_or_tin_id_doc_id',
  'certificate_of_registration_bir_form_2303_doc_id',
  'two_valid_ids_doc_id',
  'proof_of_location_of_business_office_and_delivery_doc_id',
  'signed_paw_doc_id',
  'written_endorsement_doc_id',
  'articles_of_partnership_or_incorporation_doc_id',
  'business_permit_doc_id',
  'customer_credit_recommendation_form_doc_id',
  // System
  'created_at','updated_at','created_by','status_id',
]

  // documentsByType: { [attachment_type]: { id, file_path, ... } }
  const [documentsByType, setDocumentsByType] = useState({})
  
  useEffect(() => {
    const loadDocs = async () => {
      if (!customer?.doc_id) return
      try {
        const res = await fetch(`/api/customer-documents/by-doc?doc_id=${encodeURIComponent(customer.doc_id)}`)
        if (!res.ok) return
        const docs = await res.json()
        const map = {}
        for (const d of docs) {
          if (d?.attachment_type && !map[d.attachment_type]) {
            map[d.attachment_type] = d
          }
        }
        setDocumentsByType(map)
      } catch (e) {
        console.error('Failed to load documents for customer', e)
      }
    }
    loadDocs()
  }, [customer?.doc_id])
  
  const getDocumentForField = useCallback((fieldName) => {
    const at = fieldToAttachmentType[fieldName]
    if (!at) return null
    return documentsByType[at] || null
  }, [documentsByType])
  
  const getStoredFileName = useCallback((doc) => {
    if (!doc?.file_path) return null
    try {
      const url = new URL(doc.file_path, window.location.origin)
      const parts = url.pathname.split('/')
      return parts[parts.length - 1] || null
    } catch {
      const parts = String(doc.file_path).split('/')
      return parts[parts.length - 1] || null
    }
  }, [])
  
  // Normalize a single time into 24h HH:MM (accepts 9, 9am, 9:30 PM, 09:30:00, etc.)
  const formatTo24hTime = useCallback((input) => {
    if (!input && input !== 0) return ''
    const s = String(input).trim().toLowerCase()
  
    // If already HH:MM or HH:MM:SS (24h), normalize to HH:MM
    const m24 = s.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/)
    if (m24) {
      let hh = parseInt(m24[1], 10)
      const mm = m24[2]
      if (isNaN(hh) || hh > 23) return s
      return `${String(hh).padStart(2,'0')}:${mm}`
    }
  
    // Extract hour/minute + am/pm
    const m = s.match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/i)
    if (m) {
      let hh = parseInt(m[1], 10)
      let mm = m[2] ? m[2] : '00'
      const ap = m[3]
  
      if (isNaN(hh) || hh < 0 || hh > 12) return s
      if (ap === 'pm' && hh !== 12) hh += 12
      if (ap === 'am' && hh === 12) hh = 0
  
      return `${String(hh).padStart(2,'0')}:${mm}`
    }
  
    // Fallback: return original if unrecognized
    return s
  }, [])
  
    // Convert "HH:MM" (24h) to "h:MM AM/PM"
    const toAmPm = useCallback((hhmm) => {
      const m = String(hhmm).match(/^(\d{1,2}):(\d{2})$/)
      if (!m) return hhmm
      let h = parseInt(m[1], 10)
      const mm = m[2]
      if (isNaN(h)) return hhmm
      const ap = h >= 12 ? 'PM' : 'AM'
      h = h % 12
      if (h === 0) h = 12
      return `${h}:${mm} ${ap}`
    }, [])
  
      // Smart display: show only AM/PM for 00–12, and "HH:MM (h:MM AM/PM)" for 13–23
      const displayTimeSmart = useCallback((raw) => {
        const t24 = formatTo24hTime(raw)
        const m = String(t24).match(/^(\d{1,2}):(\d{2})$/)
        if (!m) return String(raw)
        const hh = parseInt(m[1], 10)
        if (isNaN(hh)) return String(raw)
        return hh >= 13 ? `${t24} (${toAmPm(t24)})` : `${toAmPm(t24)}`
      }, [formatTo24hTime, toAmPm])
  
  // Helper functions to prevent re-mounting issues
  const getTimeInputValue = useCallback((fieldName, value) => {
    if (editedData[fieldName] !== undefined) {
      return editedData[fieldName]
    }
    
    const v = value ? String(value) : ''
    const sep = v.includes('-') || v.toLowerCase().includes(' to ')
    // If stored as a range, leave blank for explicit user entry
    if (sep) return ''
    return formatTo24hTime(v)
  }, [editedData, formatTo24hTime])
  
  const getFileDisplayName = useCallback((fieldName, value) => {
    const doc = fieldName ? getDocumentForField(fieldName) : null
    return (typeof value === 'object' && value?.name) ? value.name :
           (doc && getStoredFileName(doc)) ? getStoredFileName(doc) :
           (typeof value === 'string' ? value : null)
  }, [getDocumentForField, getStoredFileName])
  
  const getDateInputValue = useCallback((fieldName, value) => {
    if (editedData[fieldName] !== undefined) {
      return editedData[fieldName]
    }
    return value ? new Date(value).toISOString().split('T')[0] : ''
  }, [editedData])
  
  const formatValue = useCallback((value, type = 'text', fieldName) => {
    if (value === null || value === undefined || value === '') {
      return <span className="text-slate-400 italic">Not provided</span>
    }
    
    switch (type) {
      case 'file': {
        const doc = fieldName ? getDocumentForField(fieldName) : null
        const displayName =
          (typeof value === 'object' && value?.name) ? value.name :
          (doc && getStoredFileName(doc)) ? getStoredFileName(doc) :
          (typeof value === 'string' ? value : 'Document')
  
        return (
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-blue-500" />
            <span className="text-blue-600 hover:underline cursor-pointer">
              {displayName}
            </span>
            <div className="flex items-center gap-1">
              <Button 
                size="sm" 
                variant="ghost" 
                className="h-6 w-6 p-0"
                onClick={() => handleViewFile(value, fieldName)}
                title="View file"
              >
                <Eye className="h-3 w-3" />
              </Button>
              <Button 
                size="sm" 
                variant="ghost" 
                className="h-6 w-6 p-0"
                onClick={() => handleDownloadFile(value, fieldName)}
                title="Download file"
              >
                <Download className="h-3 w-3" />
              </Button>
            </div>
          </div>
        )
      }
      
      case 'boolean':
        return (
          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
            value 
              ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
              : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
          }`}>
            {value ? 'Yes' : 'No'}
          </span>
        )
      
      case 'select':
        return <span className="font-medium">{value}</span>
      
      case 'status':
        return (
          <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
            customer.status_relation ? 
              `${getStatusStyling(customer.status_relation.status_name).bg} ${getStatusStyling(customer.status_relation.status_name).text} border ${getStatusStyling(customer.status_relation.status_name).border}` :
              'bg-gray-100 text-gray-800 border border-gray-200'
          }`}>
            <div className={`h-1.5 w-1.5 rounded-full mr-2 ${
              customer.status_relation ? 
                getStatusStyling(customer.status_relation.status_name).dot :
                'bg-gray-500'
            }`}></div>
            {customer.status_relation ? customer.status_relation.status_name : 'Unknown'}
          </span>
        )
      
        case 'date':
          if (!value) return <span className="text-slate-400 italic">Not provided</span>
          const date = new Date(value)
          return <span>{isNaN(date.getTime()) ? value : date.toLocaleDateString()}</span>
        
          case 'time': {
            // Supports single time or ranges like "9am-6pm" / "09:00 - 18:00"
            const v = String(value).trim()
            if (!v) return <span className="text-slate-400 italic">Not provided</span>
            const sep = v.includes('-') ? '-' : (v.toLowerCase().includes(' to ') ? ' to ' : null)
            if (sep) {
              const [a, b] = v.split(sep)
              return <span>{displayTimeSmart(a)} - {displayTimeSmart(b)}</span>
            }
            return <span>{displayTimeSmart(v)}</span>
          }
        
        case 'tin':
          if (!value) return <span className="text-slate-400 italic">Not provided</span>
          const digits = String(value).replace(/\D/g, '')
          if (!digits) return <span className="text-slate-400 italic">Not provided</span>
          const groups = digits.length <= 9 ? [3,3,3] : (digits.length <= 12 ? [3,3,3,3] : [3,3,3,3,3])
          let i = 0, parts = []
        for (const size of groups) {
          if (i >= digits.length) break
          parts.push(digits.slice(i, i + size))
          i += size
        }
        return <span className="font-mono tracking-wider">{parts.join('-')}</span>
      
      default:
        return <span>{value}</span>
    }
  }, [getDocumentForField, getStoredFileName, displayTimeSmart, customer.status_relation])
  
  const handleEdit = useCallback(() => {
    setIsEditing(true)
    setEditedData({})
  }, [])
  
  const handleSave = useCallback(async () => {
    try {
      const payload = {}
      const docId = customer?.doc_id
  
      // 1) Files: upload any new file selected; otherwise keep existing doc id from customer
      for (const field of fileFieldNames) {
        const editedVal = editedData[field]
        const hasNewFile = editedVal instanceof File
        if (hasNewFile) {
          const form = new FormData()
          form.append('field_key', fieldToUploadKey[field])
          if (docId) form.append('doc_id', docId)
          form.append('file', editedVal)
  
          const res = await fetch('/api/customer-documents/upload', {
            method: 'POST',
            body: form,
            credentials: 'same-origin',
            headers: {
              'X-CSRF-TOKEN': csrfToken || '',
              'X-Requested-With': 'XMLHttpRequest',
            },
          })
          const uploaded = await res.json()
          payload[field] = uploaded?.id ?? null
        } else {
          // keep existing doc id (if any)
          payload[field] = customer?.[field] ?? null
        }
      }
  
      // 2) Non-file fields: send all
      for (const field of allFieldNames) {
        if (fileFieldNames.includes(field)) continue
  
        let val = editedData[field] !== undefined ? editedData[field] : customer?.[field]
  
        // Normalize booleans
        if (booleanFieldNames.includes(field)) {
          if (typeof val === 'string') {
            val = val === '1' || val === 'true'
          } else {
            val = Boolean(val)
          }
        }
  
        // Normalize time (single values only; ranges are passed through as-is)
        if (timeFieldNames.includes(field)) {
          const v = val ? String(val).trim() : ''
          if (v) {
            const hasRange = v.includes('-') || v.toLowerCase().includes(' to ')
            val = hasRange ? v : formatTo24hTime(v)
          }
        }
  
        // Normalize dates to YYYY-MM-DD if valid
        if (dateFieldNames.includes(field) && val) {
          const d = new Date(val)
          if (!isNaN(d.getTime())) {
            val = d.toISOString().split('T')[0]
          }
        }
  
        payload[field] = val ?? null
      }
  
      // 3) Persist
      const updateRes = await fetch(`/api/general-info/${customer.id}`, {
        method: 'PUT',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': csrfToken || '',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify(payload),
      })
      if (!updateRes.ok) {
        const err = await updateRes.text().catch(() => '')
        throw new Error(`Update failed: ${err || updateRes.status}`)
      }
  
      setIsEditing(false)
      setEditedData({})
      window.location.reload()
    } catch (e) {
      console.error(e)
      alert(e?.message || 'Failed to save changes')
    }
  }, [editedData, customer, formatTo24hTime])
  
  const handleCancel = useCallback(() => {
    setIsEditing(false)
    setEditedData({})
  }, [])
  
  const handleApprove = useCallback(async () => {
    try {
      const res = await fetch(`/api/general-info/${customer.id}`, {
        method: 'PUT',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': csrfToken || '',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({ status_id: 3 }) // APPROVED
      })
      if (!res.ok) {
        const err = await res.text().catch(() => '')
        throw new Error(`Approve failed: ${err || res.status}`)
      }
      window.location.reload()
    } catch (e) {
      console.error(e)
      alert(e?.message || 'Failed to approve')
    }
  }, [customer?.id])
  
  const handleReject = useCallback(async () => {
    try {
      const res = await fetch(`/api/general-info/${customer.id}`, {
        method: 'PUT',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': csrfToken || '',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({ status_id: 4 }) // REJECTED
      })
      if (!res.ok) {
        const err = await res.text().catch(() => '')
        throw new Error(`Reject failed: ${err || res.status}`)
      }
      window.location.reload()
    } catch (e) {
      console.error(e)
      alert(e?.message || 'Failed to reject')
    }
  }, [customer?.id])
  
  const handleViewFile = useCallback(async (fileValue, fieldName) => {
    let documentId = (typeof fileValue === 'number') ? fileValue : (fileValue && fileValue.id)
  
    if (!documentId && fieldName && customer?.doc_id) {
      const attachmentType = fieldToAttachmentType[fieldName]
      if (attachmentType) {
        const doc = documentsByType[attachmentType]
        if (doc?.id) {
          documentId = doc.id
        } else {
          try {
            const res = await fetch(`/api/customer-documents/find?doc_id=${encodeURIComponent(customer.doc_id)}&attachment_type=${encodeURIComponent(attachmentType)}`)
            if (res.ok) {
              const json = await res.json()
              documentId = json?.id
            }
          } catch (e) {
            console.error('Failed to resolve document by doc_id and attachment_type', e)
          }
        }
      }
    }
  
    if (documentId) {
      const viewUrl = `/api/customer-documents/${documentId}/view`
      window.open(viewUrl, '_blank', 'width=800,height=600,scrollbars=yes,resizable=yes')
    } else {
      console.error('No document ID available for viewing')
    }
  }, [customer?.doc_id, documentsByType])
  
  const handleDownloadFile = useCallback(async (fileValue, fieldName) => {
    let documentId = (typeof fileValue === 'number') ? fileValue : (fileValue && fileValue.id)
  
    if (!documentId && fieldName && customer?.doc_id) {
      const attachmentType = fieldToAttachmentType[fieldName]
      if (attachmentType) {
        const doc = documentsByType[attachmentType]
        documentId = doc?.id || null
      }
    }
  
    if (documentId) {
      const downloadUrl = `/api/customer-documents/${documentId}/download`
      window.open(downloadUrl, '_blank')
    } else {
      console.error('No document ID available for download')
    }
  }, [customer?.doc_id, documentsByType])
  
  // Memoize the InfoField props to prevent unnecessary re-renders
  const infoFieldProps = useMemo(() => ({
    isEditing,
    editedData,
    setEditedData,
    theme,
    getTimeInputValue,
    getFileDisplayName,
    getDateInputValue,
    formatValue,
    handleViewFile,
    handleDownloadFile,
    getDocumentForField,
    getStoredFileName
  }), [
    isEditing,
    editedData,
    setEditedData,
    theme,
    getTimeInputValue,
    getFileDisplayName,
    getDateInputValue,
    formatValue,
    handleViewFile,
    handleDownloadFile,
    getDocumentForField,
    getStoredFileName
  ])
  
  // Add this helper function near the top of the component (after the formatValue function)
  const getStatusStyling = (status) => {
    const statusConfig = {
      'NEW': {
        bg: 'bg-blue-100',
        text: 'text-blue-800',
        border: 'border-blue-200',
        dot: 'bg-blue-500'
      },
      'ONGOING': {
        bg: 'bg-yellow-100',
        text: 'text-yellow-800',
        border: 'border-yellow-200',
        dot: 'bg-yellow-500'
      },
      'APPROVED': {
        bg: 'bg-emerald-100',
        text: 'text-emerald-800',
        border: 'border-emerald-200',
        dot: 'bg-emerald-500'
      },
      'REJECTED': {
        bg: 'bg-red-100',
        text: 'text-red-800',
        border: 'border-red-200',
        dot: 'bg-red-500'
      },
      'CANCELLED': {
        bg: 'bg-gray-100',
        text: 'text-gray-800',
        border: 'border-gray-200',
        dot: 'bg-gray-500'
      }
    };
    
    return statusConfig[status] || statusConfig['NEW'];
  };
  
  return (
    <TooltipProvider>
      <div className={`min-h-screen transition-colors duration-200 ${
        theme === 'dark' ? 'bg-slate-900' : 'bg-slate-50'
      }`}>
        <div className="container mx-auto px-2 sm:px-4 lg:px-6 py-4 sm:py-6 lg:py-8 max-w-full">
          {/* Page Header */}
          <div className={`mb-4 sm:mb-6 lg:mb-8 p-4 sm:p-6 rounded-lg transition-colors duration-200 ${
            theme === 'dark' ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-slate-200 shadow-sm'
          }`}>
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 mb-4">
              <Link 
                href="/approval"
                className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-lg border transition-colors duration-200 bg-white hover:bg-slate-50 text-slate-700 border-slate-300 hover:border-slate-400 w-fit"
              >
                <ArrowLeft className="h-4 w-4" />
                <span className="hidden sm:inline">Back to List</span>
                <span className="sm:hidden">Back</span>
              </Link>
              
              {/* Edit Controls */}
              {/* <div className="flex items-center gap-2 ml-auto">
                {!isEditing ? (
                  <Button
                    onClick={handleEdit}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border transition-colors duration-200 bg-blue-600 hover:bg-blue-700 text-white border-blue-600 hover:border-blue-700"
                  >
                    <Edit className="h-4 w-4" />
                    Edit
                  </Button>
                ) : (
                  <div className="flex items-center gap-2">
                    <Button
                      onClick={handleSave}
                      className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border transition-colors duration-200 bg-green-600 hover:bg-green-700 text-white border-green-600 hover:border-green-700"
                    >
                      <Save className="h-4 w-4" />
                      Save
                    </Button>
                    <Button
                      onClick={handleCancel}
                      variant="outline"
                      className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border transition-colors duration-200 bg-white hover:bg-slate-50 text-slate-700 border-slate-300 hover:border-slate-400"
                    >
                      <X className="h-4 w-4" />
                      Cancel
                    </Button>
                  </div>
                )}
              </div> */}
            </div>
            
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
              
              <div className="flex items-center gap-2">
                <span className={`text-xs font-medium px-2 py-1 rounded ${
                  theme === 'dark' ? 'bg-slate-700 text-slate-300' : 'bg-slate-200 text-slate-700'
                }`}>
                  Customer ID: {customer.doc_id}
                </span>
                {formatValue(customer.status_id, 'status')}
              </div>
  
              {(() => {
                const statusName = customer?.status_relation?.status_name
                const canAct = !['APPROVED','REJECTED','CANCELLED'].includes(statusName || '')
                return canAct ? (
                  <div className="flex items-center gap-2 sm:ml-auto">
                    <Button
                      onClick={() => setShowApproveConfirm(true)}
                      className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-lg border transition-colors duration-200 bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-600 hover:border-emerald-700"
                      title="Approve"
                    >
                      <Check className="h-4 w-4" />
                      Approve
                    </Button>
                    <Button
                      onClick={() => setShowRejectConfirm(true)}
                      className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-lg border transition-colors duration-200 bg-red-600 hover:bg-red-700 text-white border-red-600 hover:border-red-700"
                      title="Reject"
                    >
                      <X className="h-4 w-4" />
                      Reject
                    </Button>
                  </div>
                ) : null
              })()}
            </div>
          </div>
  
          {/* Content */}
          <div className={`p-4 sm:p-6 rounded-lg transition-colors duration-200 ${
            theme === 'dark' ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-slate-200 shadow-sm'
          }`}>
            <div className="space-y-8">
              
              {/* Step 1: GENERAL INFORMATION */}
              <div className="space-y-6">
                <h3 className={`text-lg font-semibold border-b pb-2 transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-200 border-slate-600' : 'text-slate-800 border-slate-300'
                }`}>
                  GENERAL INFORMATION
                </h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  <InfoField label="Company" value={customer.company} type="select" required fieldName="company" {...infoFieldProps} />
                  <InfoField label="Invoice Name" value={customer.invoice_name} required fieldName="invoice_name" {...infoFieldProps} />
                  <InfoField label="Business Style" value={customer.business_style} required fieldName="business_style" {...infoFieldProps} />
                  <InfoField label="Tax Identification Number (TIN)" value={customer.tin} type="tin" required fieldName="tin" {...infoFieldProps} />
                </div>
  
                <div className="flex flex-col sm:flex-row sm:items-end gap-16">
                  <InfoField label="Opening Hours" value={customer.opening_hours} type="time" required fieldName="opening_hours" {...infoFieldProps} />
                  <InfoField label="Delivery Day" value={customer.delivery_day} type="date" required fieldName="delivery_day" {...infoFieldProps} />
                </div>
  
                {/* Purchasing Department */}
                <h4 className={`text-base font-semibold border-b pb-2 transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-200 border-slate-600' : 'text-slate-800 border-slate-300'
                }`}>
                  Purchasing Department
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  <InfoField label="Contact Person" value={customer.contact_person_pd} required fieldName="contact_person_pd" {...infoFieldProps} />
                  <InfoField label="Mobile Number" value={customer.mobile_number_pd} required fieldName="mobile_number_pd" {...infoFieldProps} />
                  <InfoField label="Email Address" value={customer.email_address_pd} required fieldName="email_address_pd" {...infoFieldProps} />
                </div>
  
                {/* Accounting Department */}
                <h4 className={`text-base font-semibold border-b pb-2 transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-200 border-slate-600' : 'text-slate-800 border-slate-300'
                }`}>
                  Accounting Department
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  <InfoField label="Contact Person" value={customer.contact_person_ad} required fieldName="contact_person_ad" {...infoFieldProps} />
                  <InfoField label="Mobile Number" value={customer.mobile_number_ad} required fieldName="mobile_number_ad" {...infoFieldProps} />
                  <InfoField label="Email Address" value={customer.email_address_ad} required fieldName="email_address_ad" {...infoFieldProps} />
                </div>
  
                {/* Shipping Address */}
                <div className={`grid grid-cols-1 lg:grid-cols-12 gap-4 rounded-lg border shadow-sm p-4 sm:p-5 ${
                  theme === 'dark' ? 'bg-slate-800/60 border-slate-700' : 'bg-white border-slate-200'
                }`}>
                  <div className="lg:col-span-12 flex justify-between items-center mb-2">
                    <h4 className={`text-lg font-semibold ${theme === 'dark' ? 'text-slate-100' : 'text-slate-900'}`}>
                      Shipping Address
                    </h4>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button
                          type="button"
                          onClick={() => setShowOptionalAddress(v => !v)}
                          className={`inline-flex items-center px-3 py-2 rounded border text-sm font-medium transition-colors duration-200 ${
                            theme === 'dark'
                              ? 'bg-slate-700 border-slate-600 text-slate-100 hover:bg-slate-600'
                              : 'bg-white border-slate-300 text-slate-900 hover:bg-slate-50'
                          }`}
                        >
                          {showOptionalAddress ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        </button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>{showOptionalAddress ? 'Hide Fields' : 'More Fields'}</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
  
                  <div className="lg:col-span-8">
                    <InfoField label="Street" value={customer.street_shipping_address} required fieldName="street_shipping_address" {...infoFieldProps} />
                  </div>
                  <div className="lg:col-span-4">
                    <InfoField label="House Number" value={customer.house_number_shipping_address} required fieldName="house_number_shipping_address" {...infoFieldProps} />
                  </div>
  
                  {showOptionalAddress && (
                    <>
                      <div className="lg:col-span-6">
                        <InfoField label="Street 2" value={customer.street2_shipping_address} fieldName="street2_shipping_address" {...infoFieldProps} />
                      </div>
                      <div className="lg:col-span-6">
                        <InfoField label="District" value={customer.district_shipping_address} fieldName="district_shipping_address" {...infoFieldProps} />
                      </div>
                    </>
                  )}
  
                  <div className="lg:col-span-3">
                    <InfoField label="Postal Code" value={customer.postal_code_shipping_address} required fieldName="postal_code_shipping_address" {...infoFieldProps} />
                  </div>
                  <div className="lg:col-span-3">
                    <InfoField label="City" value={customer.city_shipping_address} required fieldName="city_shipping_address" {...infoFieldProps} />
                  </div>
                  <div className="lg:col-span-3">
                    <InfoField label="Country" value={customer.country_shipping_address} required fieldName="country_shipping_address" {...infoFieldProps} />
                  </div>
                  <div className="lg:col-span-3">
                    <InfoField label="Region" value={customer.region_shipping_address} required fieldName="region_shipping_address" {...infoFieldProps} />
                  </div>
                </div>
  
                {/* Billing Address */}
                <div className={`grid grid-cols-1 lg:grid-cols-12 gap-4 rounded-lg border shadow-sm p-4 sm:p-5 ${
                  theme === 'dark' ? 'bg-slate-800/60 border-slate-700' : 'bg-white border-slate-200'
                }`}>
                  <div className="lg:col-span-12 flex justify-between items-center mb-2">
                    <h4 className={`text-lg font-semibold ${theme === 'dark' ? 'text-slate-100' : 'text-slate-900'}`}>
                      Billing Address
                    </h4>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button
                          type="button"
                          onClick={() => setShowOptionalBillingAddress(v => !v)}
                          className={`inline-flex items-center px-3 py-2 rounded border text-sm font-medium transition-colors duration-200 ${
                            theme === 'dark'
                              ? 'bg-slate-700 border-slate-600 text-slate-100 hover:bg-slate-600'
                              : 'bg-white border-slate-300 text-slate-900 hover:bg-slate-50'
                          }`}
                        >
                          {showOptionalBillingAddress ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        </button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>{showOptionalBillingAddress ? 'Hide Fields' : 'More Fields'}</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
  
                  <div className="lg:col-span-8">
                    <InfoField label="Street" value={customer.street_billing_address} required fieldName="street_billing_address" {...infoFieldProps} />
                  </div>
                  <div className="lg:col-span-4">
                    <InfoField label="House Number" value={customer.house_number_billing_address} required fieldName="house_number_billing_address" {...infoFieldProps} />
                  </div>
  
                  {showOptionalBillingAddress && (
                    <>
                      <div className="lg:col-span-6">
                        <InfoField label="Street 2" value={customer.street2_billing_address} fieldName="street2_billing_address" {...infoFieldProps} />
                      </div>
                      <div className="lg:col-span-6">
                        <InfoField label="District" value={customer.district_billing_address} fieldName="district_billing_address" {...infoFieldProps} />
                      </div>
                    </>
                  )}
  
                  <div className="lg:col-span-3">
                    <InfoField label="Postal Code" value={customer.postal_code_billing_address} required fieldName="postal_code_billing_address" {...infoFieldProps} />
                  </div>
                  <div className="lg:col-span-3">
                    <InfoField label="City" value={customer.city_billing_address} required fieldName="city_billing_address" {...infoFieldProps} />
                  </div>
                  <div className="lg:col-span-3">
                    <InfoField label="Country" value={customer.country_billing_address} required fieldName="country_billing_address" {...infoFieldProps} />
                  </div>
                  <div className="lg:col-span-3">
                    <InfoField label="Region" value={customer.region_billing_address} required fieldName="region_billing_address" {...infoFieldProps} />
                  </div>
                </div>
              </div>
  
              {/* Step 2: SALES INFORMATION */}
              <div className="space-y-6">
                <h3 className={`text-lg font-semibold border-b pb-2 transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-200 border-slate-600' : 'text-slate-800 border-slate-300'
                }`}>
                  SALES INFORMATION
                </h3>
  
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  <InfoField label="Division" value={customer.division} type="select" required fieldName="division" {...infoFieldProps} />
                  <InfoField label="Distribution Channel" value={customer.distribution_channel} type="select" required fieldName="distribution_channel" {...infoFieldProps} />
                  <InfoField label="Customer Group" value={customer.customer_group} type="select" required fieldName="customer_group" {...infoFieldProps} />
                  <InfoField label="Sales Office" value={customer.sales_office} type="select" required fieldName="sales_office" {...infoFieldProps} />
                </div>
  
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  <InfoField label="Sales Group" value={customer.sales_group} type="select" required fieldName="sales_group" {...infoFieldProps} />
                  <InfoField label="Sales Agent" value={customer.sales_agent} type="select" required fieldName="sales_agent" {...infoFieldProps} />
                  <InfoField label="Price Group" value={customer.price_group} type="select" required fieldName="price_group" {...infoFieldProps} />
                </div>
  
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  <InfoField label="With Trade Discount?" value={customer.trade_discount} type="boolean" fieldName="trade_discount" {...infoFieldProps} />
                  {customer.trade_discount && (
                    <>
                      <InfoField key="discount" label="Discount" value={customer.discount} fieldName="discount" {...infoFieldProps} />
                      <InfoField key="signed_trade_discount_agreement_doc_id" label="Signed Trade Discount Agreement" value={customer.signed_trade_discount_agreement_doc_id} type="file" fieldName="signed_trade_discount_agreement_doc_id" {...infoFieldProps} />
                    </>
                  )}
                </div>
  
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  <InfoField label="With Trade Asset Request?" value={customer.trade_asset_request} type="boolean" fieldName="trade_asset_request" {...infoFieldProps} />
                  {!customer.trade_asset_request && (
                    <InfoField key="trade_asset_agreement_doc_id" label="Trade Asset Agreement" value={customer.trade_asset_agreement_doc_id} type="file" fieldName="trade_asset_agreement_doc_id" {...infoFieldProps} />
                  )}
                </div>
              </div>
  
              {/* Step 3: BILLING INFORMATION */}
              <div className="space-y-6">
                <h3 className={`text-lg font-semibold border-b pb-2 transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-200 border-slate-600' : 'text-slate-800 border-slate-300'
                }`}>
                  BILLING INFORMATION
                </h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  <InfoField label="Customer Type" value={customer.customer_type} type="select" required fieldName="customer_type" {...infoFieldProps} />
                  <InfoField label="Mode of Payment" value={customer.mode_of_payment} type="select" required fieldName="mode_of_payment" {...infoFieldProps} />
                  <InfoField label="Payment Terms" value={customer.requested_payment_terms} type="select" required fieldName="requested_payment_terms" {...infoFieldProps} />
                </div>
  
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  <InfoField label="Requested Credit Line" value={customer.requested_credit_line} fieldName="requested_credit_line" {...infoFieldProps} />
                  <InfoField label="Credit Line" value={customer.credit_line} fieldName="credit_line" {...infoFieldProps} />
                  <InfoField label="Other Payment Terms" value={customer.other_payment_terms} fieldName="other_payment_terms" {...infoFieldProps} />
                </div>
              </div>
  
              {/* Step 4: DOCUMENTARY REQUIREMENTS */}
              <div className="space-y-6">
                <h3 className={`text-lg font-semibold border-b pb-2 transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-200 border-slate-600' : 'text-slate-800 border-slate-300'
                }`}>
                  DOCUMENTARY REQUIREMENTS
                </h3>
                <p className={`text-sm ${
                  theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
                }`}>
                  File number limit: 5 | Single file size limit: 100MB | 
                  Allowed file types: Word, Excel, PPT, PDF, Image, Video, Audio
                </p>
  
                <div className="space-y-4">
                  <InfoField 
                    label="Certificate of Registration (BIR Form 2303) or Tax Identification Number ID" 
                    value={customer.certificate_of_registration_bir_form_2303_or_tin_id_doc_id} 
                    type="file" 
                    fieldName="certificate_of_registration_bir_form_2303_or_tin_id_doc_id"
                    {...infoFieldProps}
                  />
                  <InfoField 
                    label="Certificate of Registration (BIR Form 2303)" 
                    value={customer.certificate_of_registration_bir_form_2303_doc_id} 
                    type="file" 
                    fieldName="certificate_of_registration_bir_form_2303_doc_id"
                    {...infoFieldProps}
                  />
                  <InfoField 
                    label="2 Valid IDs" 
                    value={customer.two_valid_ids_doc_id} 
                    type="file" 
                    fieldName="two_valid_ids_doc_id"
                    {...infoFieldProps}
                  />
                  <InfoField 
                    label="Proof of Location of Business Office and Delivery" 
                    value={customer.proof_of_location_of_business_office_and_delivery_doc_id} 
                    type="file" 
                    fieldName="proof_of_location_of_business_office_and_delivery_doc_id"
                    {...infoFieldProps}
                  />
                  <InfoField 
                    label="Signed PAW" 
                    value={customer.signed_paw_doc_id} 
                    type="file" 
                    fieldName="signed_paw_doc_id"
                    {...infoFieldProps}
                  />
                  <InfoField 
                    label="Written Endorsement" 
                    value={customer.written_endorsement_doc_id} 
                    type="file" 
                    fieldName="written_endorsement_doc_id"
                    {...infoFieldProps}
                  />
                  <InfoField 
                    label="Article of Partnership or Incorporation" 
                    value={customer.articles_of_partnership_or_incorporation_doc_id} 
                    type="file" 
                    fieldName="articles_of_partnership_or_incorporation_doc_id"
                    {...infoFieldProps}
                  />
                  <InfoField 
                    label="Business Permit" 
                    value={customer.business_permit_doc_id} 
                    type="file" 
                    fieldName="business_permit_doc_id"
                    {...infoFieldProps}
                  />
                  <InfoField 
                    label="Customer Credit Recommendation Form" 
                    value={customer.customer_credit_recommendation_form_doc_id} 
                    type="file" 
                    fieldName="customer_credit_recommendation_form_doc_id"
                    {...infoFieldProps}
                  />
                </div>
              </div>
  
              {/* Additional Information */}
              <div className="space-y-6">
                <h3 className={`text-lg font-semibold border-b pb-2 transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-200 border-slate-600' : 'text-slate-800 border-slate-300'
                }`}>
                  ADDITIONAL INFORMATION
                </h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  <InfoField label="Date Created" value={customer.created_at} type="date" fieldName="created_at" {...infoFieldProps} />
                  <InfoField label="Last Updated" value={customer.updated_at} type="date" fieldName="updated_at" {...infoFieldProps} />
                  <InfoField label="Created By" value={customer.created_by} fieldName="created_by" {...infoFieldProps} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Approve confirmation */}
      <Dialog open={showApproveConfirm} onOpenChange={setShowApproveConfirm}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm Approval</DialogTitle>
            <DialogDescription>
              Are you sure you want to approve this customer?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button
              variant="outline"
              onClick={() => setShowApproveConfirm(false)}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                setShowApproveConfirm(false)
                handleApprove()
              }}
              className="w-full sm:w-auto"
            >
              <Check className="h-4 w-4 mr-2" />
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject confirmation */}
      <Dialog open={showRejectConfirm} onOpenChange={setShowRejectConfirm}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm Rejection</DialogTitle>
            <DialogDescription>
              Are you sure you want to reject this customer?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button
              variant="outline"
              onClick={() => setShowRejectConfirm(false)}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                setShowRejectConfirm(false)
                handleReject()
              }}
              className="w-full sm:w-auto bg-red-600 hover:bg-red-700 text-white"
            >
              <X className="h-4 w-4 mr-2" />
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {fileModalOpen && (
        <Dialog open={fileModalOpen} onOpenChange={setFileModalOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                {viewingFile?.name || 'Document Viewer'}
              </DialogTitle>
            </DialogHeader>
            <div className="flex-1 overflow-hidden">
              {viewingFile && (
                <iframe
                  src={`/api/customer-documents/${viewingFile.id}/view`}
                  className="w-full h-full border-0"
                  title={viewingFile.name}
                />
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}
    </TooltipProvider>
  )
}
