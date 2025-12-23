import ViewRTVDetails from '@/Components/ViewRTVDetails'

export default function View({ auth, rtv, vendors = [], articleDescriptions = [] }) {
  return (
    <ViewRTVDetails 
      auth={auth} 
      rtv={rtv}
      vendors={vendors}
      articleDescriptions={articleDescriptions}
    />
  )
}
