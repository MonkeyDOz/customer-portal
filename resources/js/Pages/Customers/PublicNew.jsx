import GuestLayout from '@/Layouts/GuestLayout'
import NewCustomerForm from '@/Components/NewCustomerForm'
import { Head } from '@inertiajs/react'

export default function PublicNewCustomer() {
  // Get the type parameter from URL
  const urlParams = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '');
  const type = urlParams.get('type') || 'customer';

  const handleCreateCustomer = async (customerData) => {
    // In a real app, this would make an API call
    console.log('New customer created:', customerData)
  }

  return (
    <GuestLayout>
      <Head title="New Customer Registration" />
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-blue-100 to-orange-50 py-8 px-4">
        <div className="max-w-7xl mx-auto">
          <NewCustomerForm onSubmit={handleCreateCustomer} type={type} isPublic={true} />
        </div>
      </div>
    </GuestLayout>
  )
}

