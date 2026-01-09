import Layout from '@/Layouts/Layout'
import OrderSlipApproval from '@/Components/OrderSlipApproval'

export default function Index({ auth, orderSlips, pagination }) {
	return (
		<Layout auth={auth}>
			<OrderSlipApproval auth={auth} orderSlips={orderSlips} pagination={pagination} />
		</Layout>
	)
}
