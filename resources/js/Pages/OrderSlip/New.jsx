import NewOrderSlip from '@/Components/NewOrderSlip'

export default function New({ auth, branches = [], vendors = [], articleDescriptions = [] }) {
  return <NewOrderSlip auth={auth} branches={branches} vendors={vendors} articleDescriptions={articleDescriptions} />
}
