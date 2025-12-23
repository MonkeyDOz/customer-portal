import Layout from '@/Layouts/Layout'
import { Button } from "@/Components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/Components/ui/table"
import { 
  Search,
  Eye,
  EyeOff,
  RefreshCw,
  Copy,
  Check,
  User,
  Mail,
  Building2,
  Key,
  Filter,
  ArrowUpDown,
  Power,
  PowerOff,
  CheckCircle,
} from "lucide-react"
import { useTheme } from '@/contexts/ThemeContext'
import { useState, useMemo } from 'react'
import { router } from '@inertiajs/react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/Components/ui/dialog'
import { Input } from "@/Components/ui/input"
import { Label } from "@/Components/ui/label"

export default function CustomerAccounts({ auth, accounts, pagination, filters }) {
  const { theme } = useTheme()
  const [searchTerm, setSearchTerm] = useState(filters?.search || '')
  const [statusFilter, setStatusFilter] = useState(filters?.status || '')
  const [sortField, setSortField] = useState(filters?.sort_field || 'date_created')
  const [sortDirection, setSortDirection] = useState(filters?.sort_direction || 'desc')
  const [visiblePasswords, setVisiblePasswords] = useState({})
  const [copiedPassword, setCopiedPassword] = useState(null)
  const [resetPasswordModal, setResetPasswordModal] = useState(null)
  const [resetPasswordLoading, setResetPasswordLoading] = useState(false)
  const [resetPasswordSuccess, setResetPasswordSuccess] = useState(null)
  const [statusChangeModal, setStatusChangeModal] = useState(null)
  const [updatingStatus, setUpdatingStatus] = useState(false)
  const [statusChangeSuccess, setStatusChangeSuccess] = useState(null)

  const statusOptions = [
    { value: '', label: 'All Statuses' },
    { value: '1', label: 'Active' },
    { value: '0', label: 'Inactive' },
  ]

  const handleSearch = () => {
    router.get('/admin/customer-accounts', {
      search: searchTerm || undefined,
      status: statusFilter || undefined,
      sort_field: sortField,
      sort_direction: sortDirection,
    }, {
      preserveState: true,
      preserveScroll: true,
    })
  }

  const handleSort = (field) => {
    const newDirection = sortField === field && sortDirection === 'asc' ? 'desc' : 'asc'
    setSortField(field)
    setSortDirection(newDirection)
    router.get('/admin/customer-accounts', {
      search: searchTerm || undefined,
      status: statusFilter || undefined,
      sort_field: field,
      sort_direction: newDirection,
    }, {
      preserveState: true,
      preserveScroll: true,
    })
  }

  const togglePasswordVisibility = (accountId) => {
    setVisiblePasswords(prev => ({
      ...prev,
      [accountId]: !prev[accountId]
    }))
  }

  const copyPassword = (password, accountId) => {
    navigator.clipboard.writeText(password)
    setCopiedPassword(accountId)
    setTimeout(() => setCopiedPassword(null), 2000)
  }

  const handleResetPassword = async (account) => {
    setResetPasswordLoading(true)
    try {
      const response = await fetch(`/admin/customer-accounts/${account.id}/reset-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content || '',
        },
      })

      const data = await response.json()
      
      if (data.success) {
        // Reload the page to show updated password
        router.reload({
          only: ['accounts'],
          onSuccess: () => {
            setResetPasswordModal(null)
            setResetPasswordLoading(false)
            setResetPasswordSuccess({
              username: account.username,
              temporaryPassword: data.temporary_password
            })
          }
        })
      } else {
        alert('Failed to reset password')
        setResetPasswordLoading(false)
      }
    } catch (error) {
      console.error('Error resetting password:', error)
      alert('Error resetting password')
      setResetPasswordLoading(false)
    }
  }

  const openStatusChangeModal = (account) => {
    setStatusChangeModal({ account, newStatusId: account.status_id === 1 ? 0 : 1 })
  }

  const handleToggleStatus = async () => {
    if (!statusChangeModal) return
    
    setUpdatingStatus(true)
    try {
      const { account, newStatusId } = statusChangeModal
      const response = await fetch(`/admin/customer-accounts/${account.id}/update-status`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content || '',
        },
        body: JSON.stringify({ status_id: newStatusId }),
      })

      const data = await response.json()
      
      if (data.success) {
        // Reload the page to show updated status
        router.reload({
          only: ['accounts'],
          onSuccess: () => {
            setStatusChangeModal(null)
            setUpdatingStatus(false)
            setStatusChangeSuccess({
              username: account.username,
              customerName: account.customer_name,
              email: account.email,
              newStatusId: newStatusId,
              isActivated: newStatusId === 1
            })
          }
        })
      } else {
        alert('Failed to update status')
        setUpdatingStatus(false)
      }
    } catch (error) {
      console.error('Error updating status:', error)
      alert('Error updating status')
      setUpdatingStatus(false)
    }
  }

  const formatDate = (date) => {
    if (!date) return '—'
    return new Date(date).toLocaleString()
  }

  const getStatusBadge = (statusId) => {
    const isActive = statusId === 1
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
        isActive 
          ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
          : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
      }`}>
        {isActive ? 'Active' : 'Inactive'}
      </span>
    )
  }

  return (
    <Layout>
      <div className={`p-6 ${theme === 'dark' ? 'bg-gray-900 text-gray-100' : 'bg-gray-50 text-gray-900'}`}>
        {/* Header */}
        <div className="mb-6">
          <h1 className={`text-3xl font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            Customer Accounts Management
          </h1>
          <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
            View and manage customer account credentials
          </p>
        </div>

        {/* Filters */}
        <div className={`mb-6 p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-sm`}>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <div className="relative">
                <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`} />
                <Input
                  type="text"
                  placeholder="Search by username, email, customer name, or reference number..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  className={`pl-10 ${theme === 'dark' ? 'bg-gray-700 text-white border-gray-600' : 'bg-white text-gray-900 border-gray-300'}`}
                />
              </div>
            </div>
            <div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className={`w-full px-3 py-2 rounded-md border ${theme === 'dark' ? 'bg-gray-700 text-white border-gray-600' : 'bg-white text-gray-900 border-gray-300'}`}
              >
                {statusOptions.map(option => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </div>
            <div>
              <Button
                onClick={handleSearch}
                className="w-full"
              >
                <Search className="h-4 w-4 mr-2" />
                Search
              </Button>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className={`rounded-lg shadow-sm overflow-hidden ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className={theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}>
                  <TableHead className="cursor-pointer" onClick={() => handleSort('id')}>
                    <div className="flex items-center gap-2">
                      ID
                      <ArrowUpDown className="h-4 w-4" />
                    </div>
                  </TableHead>
                  <TableHead className="cursor-pointer" onClick={() => handleSort('username')}>
                    <div className="flex items-center gap-2">
                      Username
                      <ArrowUpDown className="h-4 w-4" />
                    </div>
                  </TableHead>
                  <TableHead className="cursor-pointer" onClick={() => handleSort('email')}>
                    <div className="flex items-center gap-2">
                      Email
                      <ArrowUpDown className="h-4 w-4" />
                    </div>
                  </TableHead>
                  <TableHead>Customer Name</TableHead>
                  <TableHead>Reference Number</TableHead>
                  <TableHead className="cursor-pointer" onClick={() => handleSort('status_id')}>
                    <div className="flex items-center gap-2">
                      Status
                      <ArrowUpDown className="h-4 w-4" />
                    </div>
                  </TableHead>
                  <TableHead>Password</TableHead>
                  <TableHead className="cursor-pointer" onClick={() => handleSort('date_created')}>
                    <div className="flex items-center gap-2">
                      Date Created
                      <ArrowUpDown className="h-4 w-4" />
                    </div>
                  </TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {accounts && accounts.length > 0 ? (
                  accounts.map((account) => (
                    <TableRow key={account.id} className={theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-50'}>
                      <TableCell>{account.id}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-gray-500" />
                          <span className="font-mono text-sm">{account.username || '—'}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Mail className="h-4 w-4 text-gray-500" />
                          <span>{account.email || '—'}</span>
                        </div>
                      </TableCell>
                      <TableCell>{account.customer_name || '—'}</TableCell>
                      <TableCell>
                        <span className="font-mono text-xs">{account.reference_number || '—'}</span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getStatusBadge(account.status_id)}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openStatusChangeModal(account)}
                            className="ml-2"
                            title={account.status_id === 1 ? 'Deactivate account' : 'Activate account'}
                          >
                            {account.status_id === 1 ? (
                              <PowerOff className="h-3 w-3 text-red-500" />
                            ) : (
                              <Power className="h-3 w-3 text-green-500" />
                            )}
                          </Button>
                        </div>
                      </TableCell>
                      <TableCell>
                        {account.decrypted_password ? (
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-sm">
                              {visiblePasswords[account.id] ? account.decrypted_password : '••••••••••••'}
                            </span>
                            <button
                              onClick={() => togglePasswordVisibility(account.id)}
                              className={`p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-700 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}
                              title={visiblePasswords[account.id] ? 'Hide password' : 'Show password'}
                            >
                              {visiblePasswords[account.id] ? (
                                <EyeOff className="h-4 w-4" />
                              ) : (
                                <Eye className="h-4 w-4" />
                              )}
                            </button>
                            <button
                              onClick={() => copyPassword(account.decrypted_password, account.id)}
                              className={`p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-700 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}
                              title="Copy password"
                            >
                              {copiedPassword === account.id ? (
                                <Check className="h-4 w-4 text-green-500" />
                              ) : (
                                <Copy className="h-4 w-4" />
                              )}
                            </button>
                          </div>
                        ) : (
                          <span className="text-gray-400 text-sm">No password stored</span>
                        )}
                      </TableCell>
                      <TableCell className="text-sm">{formatDate(account.date_created)}</TableCell>
                      <TableCell>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setResetPasswordModal(account)}
                          className="flex items-center gap-2"
                        >
                          <RefreshCw className="h-4 w-4" />
                          Reset Password
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8 text-gray-500">
                      No customer accounts found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Pagination */}
        {pagination && pagination.last_page > 1 && (
          <div className={`mt-6 flex items-center justify-between ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
            <div className="text-sm">
              Showing {((pagination.current_page - 1) * pagination.per_page) + 1} to{' '}
              {Math.min(pagination.current_page * pagination.per_page, pagination.total)} of{' '}
              {pagination.total} accounts
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                disabled={pagination.current_page === 1}
                onClick={() => router.get('/admin/customer-accounts', {
                  ...filters,
                  page: pagination.current_page - 1,
                })}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                disabled={pagination.current_page === pagination.last_page}
                onClick={() => router.get('/admin/customer-accounts', {
                  ...filters,
                  page: pagination.current_page + 1,
                })}
              >
                Next
              </Button>
            </div>
          </div>
        )}

        {/* Reset Password Modal */}
        <Dialog open={!!resetPasswordModal} onOpenChange={(open) => !open && setResetPasswordModal(null)}>
          <DialogContent className={theme === 'dark' ? 'bg-gray-800 text-white' : 'bg-white text-gray-900'}>
            <DialogHeader>
              <DialogTitle>Reset Password</DialogTitle>
              <DialogDescription>
                Are you sure you want to reset the password for this account? A new temporary password will be generated.
              </DialogDescription>
            </DialogHeader>
            {resetPasswordModal && (
              <div className="space-y-4">
                <div>
                  <Label>Account Details</Label>
                  <div className={`mt-2 p-3 rounded ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                    <p><strong>Username:</strong> {resetPasswordModal.username}</p>
                    <p><strong>Email:</strong> {resetPasswordModal.email}</p>
                    <p><strong>Customer Name:</strong> {resetPasswordModal.customer_name || '—'}</p>
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setResetPasswordModal(null)}
                    disabled={resetPasswordLoading}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={() => handleResetPassword(resetPasswordModal)}
                    disabled={resetPasswordLoading}
                  >
                    {resetPasswordLoading ? (
                      <>
                        <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                        Resetting...
                      </>
                    ) : (
                      <>
                        <Key className="h-4 w-4 mr-2" />
                        Reset Password
                      </>
                    )}
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Status Change Modal */}
        <Dialog open={!!statusChangeModal} onOpenChange={(open) => !open && setStatusChangeModal(null)}>
          <DialogContent className={theme === 'dark' ? 'bg-gray-800 text-white' : 'bg-white text-gray-900'}>
            <DialogHeader>
              <DialogTitle>
                {statusChangeModal?.newStatusId === 1 ? 'Activate Account' : 'Deactivate Account'}
              </DialogTitle>
              <DialogDescription>
                Are you sure you want to {statusChangeModal?.newStatusId === 1 ? 'activate' : 'deactivate'} this account?
              </DialogDescription>
            </DialogHeader>
            {statusChangeModal && (
              <div className="space-y-4">
                <div>
                  <Label>Account Details</Label>
                  <div className={`mt-2 p-3 rounded ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                    <p><strong>Username:</strong> {statusChangeModal.account.username}</p>
                    <p><strong>Email:</strong> {statusChangeModal.account.email}</p>
                    <p><strong>Customer Name:</strong> {statusChangeModal.account.customer_name || '—'}</p>
                    <p className="mt-2">
                      <strong>Current Status:</strong>{' '}
                      {getStatusBadge(statusChangeModal.account.status_id)}
                    </p>
                    <p className="mt-2">
                      <strong>New Status:</strong>{' '}
                      {getStatusBadge(statusChangeModal.newStatusId)}
                    </p>
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setStatusChangeModal(null)}
                    disabled={updatingStatus}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleToggleStatus}
                    disabled={updatingStatus}
                    variant={statusChangeModal.newStatusId === 1 ? 'default' : 'destructive'}
                  >
                    {updatingStatus ? (
                      <>
                        <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                        {statusChangeModal.newStatusId === 1 ? 'Activating...' : 'Deactivating...'}
                      </>
                    ) : (
                      <>
                        {statusChangeModal.newStatusId === 1 ? (
                          <Power className="h-4 w-4 mr-2" />
                        ) : (
                          <PowerOff className="h-4 w-4 mr-2" />
                        )}
                        {statusChangeModal.newStatusId === 1 ? 'Activate Account' : 'Deactivate Account'}
                      </>
                    )}
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Reset Password Success Modal */}
        <Dialog open={!!resetPasswordSuccess} onOpenChange={(open) => !open && setResetPasswordSuccess(null)}>
          <DialogContent className={theme === 'dark' ? 'bg-gray-800 text-white' : 'bg-white text-gray-900'}>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-500" />
                Password Reset Successful
              </DialogTitle>
              <DialogDescription>
                The password has been reset successfully. Please copy and securely store the new temporary password.
              </DialogDescription>
            </DialogHeader>
            {resetPasswordSuccess && (
              <div className="space-y-4">
                <div>
                  <Label>Username</Label>
                  <div className={`mt-2 p-3 rounded font-mono ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                    {resetPasswordSuccess.username}
                  </div>
                </div>
                <div>
                  <Label>New Temporary Password</Label>
                  <div className="mt-2 flex items-center gap-2">
                    <div className={`flex-1 p-3 rounded font-mono text-sm ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                      {resetPasswordSuccess.temporaryPassword}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        navigator.clipboard.writeText(resetPasswordSuccess.temporaryPassword)
                        setCopiedPassword('success-modal')
                        setTimeout(() => setCopiedPassword(null), 2000)
                      }}
                      title="Copy password"
                    >
                      {copiedPassword === 'success-modal' ? (
                        <Check className="h-4 w-4 text-green-500" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                  {copiedPassword === 'success-modal' && (
                    <p className="text-sm text-green-600 dark:text-green-400 mt-1">
                      Password copied to clipboard!
                    </p>
                  )}
                </div>
                <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-3">
                  <p className="text-sm text-yellow-800 dark:text-yellow-200">
                    <strong>Important:</strong> This is a temporary password. The user should change it after logging in.
                  </p>
                </div>
                <div className="flex justify-end">
                  <Button
                    onClick={() => setResetPasswordSuccess(null)}
                  >
                    Close
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Status Change Success Modal */}
        <Dialog open={!!statusChangeSuccess} onOpenChange={(open) => !open && setStatusChangeSuccess(null)}>
          <DialogContent className={theme === 'dark' ? 'bg-gray-800 text-white' : 'bg-white text-gray-900'}>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <CheckCircle className={`h-5 w-5 ${statusChangeSuccess?.isActivated ? 'text-green-500' : 'text-orange-500'}`} />
                {statusChangeSuccess?.isActivated ? 'Account Activated Successfully' : 'Account Deactivated Successfully'}
              </DialogTitle>
              <DialogDescription>
                The account status has been updated successfully.
              </DialogDescription>
            </DialogHeader>
            {statusChangeSuccess && (
              <div className="space-y-4">
                <div>
                  <Label>Account Details</Label>
                  <div className={`mt-2 p-3 rounded ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                    <p><strong>Username:</strong> {statusChangeSuccess.username}</p>
                    <p><strong>Email:</strong> {statusChangeSuccess.email}</p>
                    {statusChangeSuccess.customerName && (
                      <p><strong>Customer Name:</strong> {statusChangeSuccess.customerName}</p>
                    )}
                  </div>
                </div>
                <div>
                  <Label>Status</Label>
                  <div className="mt-2">
                    {getStatusBadge(statusChangeSuccess.newStatusId)}
                  </div>
                </div>
                {statusChangeSuccess.isActivated && (
                  <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-3">
                    <p className="text-sm text-green-800 dark:text-green-200">
                      <strong>Account is now active.</strong> The user can now log in and access their account.
                    </p>
                  </div>
                )}
                {!statusChangeSuccess.isActivated && (
                  <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg p-3">
                    <p className="text-sm text-orange-800 dark:text-orange-200">
                      <strong>Account is now inactive.</strong> The user will not be able to log in until the account is reactivated.
                    </p>
                  </div>
                )}
                <div className="flex justify-end">
                  <Button
                    onClick={() => setStatusChangeSuccess(null)}
                  >
                    Close
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  )
}

