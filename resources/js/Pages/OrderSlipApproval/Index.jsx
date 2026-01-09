import OrderSlipApproval from '@/Components/OrderSlipApproval'

export default function Index({ auth, orderSlips, pagination }) {
	return <OrderSlipApproval auth={auth} orderSlips={orderSlips} pagination={pagination} />
}
