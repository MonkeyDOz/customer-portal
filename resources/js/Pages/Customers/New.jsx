import Layout from '@/Layouts/Layout'
import NewCustomerForm from '@/Components/NewCustomerForm'

export default function NewCustomer({ auth }) {
  // Get the type parameter from URL
  const urlParams = new URLSearchParams(window.location.search);
  const type = urlParams.get('type') || 'customer';

  const handleCreateCustomer = async (customerData) => {
    // In a real app, this would make an API call
    console.log('New customer created:', customerData)
    
    // You can add navigation back to customers list here
    // router.visit('/customers')
  }

  return (
    <Layout auth={auth}>
      <NewCustomerForm onSubmit={handleCreateCustomer} type={type} />
    </Layout>
  )
}
