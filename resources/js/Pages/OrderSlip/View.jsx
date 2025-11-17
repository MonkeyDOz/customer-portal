import ViewOrderSlipDetails from '@/Components/ViewOrderSlipDetails'

export default function View({ auth, orderSlip, vendors = [], articleDescriptions = [] }) {
  return (
    <ViewOrderSlipDetails 
      auth={auth} 
      orderSlip={orderSlip}
      vendors={vendors}
      articleDescriptions={articleDescriptions}
    />
  )
}
