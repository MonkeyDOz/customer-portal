import NewRTVForm from '@/Components/NewRTVForm'

export default function New({ auth, branches = [], vendors = [], articleDescriptions = [] }) {
  return (
    <NewRTVForm
      auth={auth}
      branches={branches}
      vendors={vendors}
      articleDescriptions={articleDescriptions}
    />
  )
}
