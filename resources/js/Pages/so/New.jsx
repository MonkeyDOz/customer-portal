import NewSOForm from '@/Components/NewSOForm'

export default function New({ auth, branches = [], customers = [], paymentTerms = [], errors: pageErrors = {} }) {
  return (
    <NewSOForm
      auth={auth}
      branches={branches}
      customers={customers}
      paymentTerms={paymentTerms}
      errors={pageErrors}
    />
  )
}

