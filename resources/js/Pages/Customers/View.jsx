import Layout from '@/Layouts/Layout'
import ViewCustomerDetails from '@/Components/ViewCustomerDetails'

export default function ViewCustomer({ auth, customer }) {
  return (
    <Layout auth={auth}>
      <ViewCustomerDetails customer={customer} />
    </Layout>
  )
}
