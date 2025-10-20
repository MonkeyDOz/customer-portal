import Layout from '@/Layouts/Layout'
import ViewCustomerDetails from '@/Components/ViewCustomerDetailsApprover'

export default function ViewCustomer({ auth, customer }) {
  return (
    <Layout auth={auth}>
      <ViewCustomerDetails customer={customer} />
    </Layout>
  )
}
