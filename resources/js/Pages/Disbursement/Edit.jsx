import Layout from '@/Layouts/Layout'
import EditDisbursementForm from '@/Components/EditDisbursementForm'
import { router } from '@inertiajs/react'

export default function EditDisbursement({ auth, financialRequest, items = [], attachments = [] }) {
  // Debug: Log received data
  console.log('EditDisbursement received data:', {
    auth,
    financialRequest,
    items,
    attachments
  });

  const handleUpdateDisbursement = async (requestData) => {
    try {
      const response = await fetch(`/disbursements/update/${financialRequest.edit_token}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content')
        },
        body: JSON.stringify(requestData)
      })
      
      if (response.ok) {
        router.visit('/disbursements')
      } else {
        console.error('Failed to update disbursement')
      }
    } catch (error) {
      console.error('Error updating disbursement:', error)
    }
  }

  return (
    <Layout auth={auth}>
      <EditDisbursementForm 
        onSubmit={handleUpdateDisbursement}
        financialRequest={financialRequest}
        existingItems={items}
        attachments={attachments}
        auth={auth}
      />
    </Layout>
  )
}
