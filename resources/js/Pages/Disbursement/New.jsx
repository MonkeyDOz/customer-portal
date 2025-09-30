import Layout from '@/Layouts/Layout'
import NewDisbursementForm from '@/Components/NewDisbursementForm'
import { router } from '@inertiajs/react'

export default function NewDisbursement({ auth }) {
  const handleCreateDisbursement = async (disbursementData) => {
    console.log('handleCreateDisbursement called with:', disbursementData)
    try {
      // Create FormData for file uploads
      const formData = new FormData()
      
      // Add all form fields
      Object.keys(disbursementData).forEach(key => {
        if (key === 'items') {
          formData.append('items', JSON.stringify(disbursementData[key]))
        } else if (key !== 'attachments') {
          formData.append(key, disbursementData[key] || '')
        }
      })
      
      // Add supporting documents
      if (disbursementData.supportingDocuments && disbursementData.supportingDocuments.length > 0) {
        disbursementData.supportingDocuments.forEach((file, index) => {
          formData.append('supporting_document[]', file)
        })
      }
      
      // Add item attachments
      if (disbursementData.items && disbursementData.items.length > 0) {
        disbursementData.items.forEach((item, itemIndex) => {
          if (item.attachments && item.attachments.length > 0) {
            item.attachments.forEach((file, attachmentIndex) => {
              formData.append('items_attachment[]', file)
            })
          }
        })
      }
      
      console.log('Submitting disbursement data:', disbursementData)
      
      // Get CSRF token
      const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content')
      console.log('CSRF Token:', csrfToken)
      
      // Debug: Check if we have the required data
      if (!disbursementData.request_type) {
        console.error('Missing request_type in form data')
        throw new Error('Request type is required')
      }
      if (!disbursementData.company) {
        console.error('Missing company in form data')
        throw new Error('Company is required')
      }
      
      // Submit to comprehensive endpoint
      const response = await fetch('/disbursements/comprehensive', {
        method: 'POST',
        body: formData,
        headers: {
          'X-CSRF-TOKEN': csrfToken || '',
        },
      })
      
      console.log('Response status:', response.status)
      
      if (!response.ok) {
        const errorText = await response.text()
        console.error('Error response:', errorText)
        throw new Error(`HTTP ${response.status}: ${errorText}`)
      }
      
      const result = await response.json()
      console.log('Success response:', result)
      
      if (result.success) {
        // Navigate back to disbursements list after successful submission
        router.visit('/disbursements')
      } else {
        throw new Error(result.message || 'Failed to create financial request')
      }
    } catch (error) {
      console.error('Error creating disbursement:', error)
      throw error // Re-throw to let the form handle the error
    }
  }

  return (
    <Layout auth={auth}>
      <NewDisbursementForm onSubmit={handleCreateDisbursement} auth={auth} />
    </Layout>
  )
}
