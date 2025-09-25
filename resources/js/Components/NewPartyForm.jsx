import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { 
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { 
  MapPin, 
  Building2, 
  User, 
  Mail, 
  Phone, 
  Save,
  X
} from "lucide-react"
import { useTheme } from '@/contexts/ThemeContext'

export default function NewPartyForm({ isOpen, onClose, onSubmit, customers = [] }) {
  const { theme } = useTheme()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const form = useForm({
    defaultValues: {
      partyCode: "",
      partyName: "",
      customerId: "",
      contactPerson: "",
      email: "",
      phone: "",
      address: "",
      city: "",
      state: "",
      zipCode: "",
      country: "",
      status: "Active",
      partyType: "Branch",
      notes: ""
    },
  })

  const handleSubmit = async (data) => {
    setIsSubmitting(true)
    try {
      // Generate party code if not provided
      if (!data.partyCode) {
        data.partyCode = `PARTY${Date.now().toString().slice(-6)}`
      }
      
      await onSubmit(data)
      form.reset()
      onClose()
    } catch (error) {
      console.error('Error creating party:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className={`max-w-2xl max-h-[90vh] overflow-y-auto transition-colors duration-200 scrollbar-thin scrollbar-track-slate-700 scrollbar-thumb-slate-500 hover:scrollbar-thumb-slate-400 ${
        theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'
      }`}>
        <DialogHeader>
          <DialogTitle className={`flex items-center gap-2 text-xl font-bold transition-colors duration-200 ${
            theme === 'dark' ? 'text-slate-100' : 'text-slate-800'
          }`}>
            <MapPin className="h-5 w-5" />
            New Ship-to Party
          </DialogTitle>
          <DialogDescription className={`transition-colors duration-200 ${
            theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
          }`}>
            Create a new ship-to party for an existing customer.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            {/* Customer Selection */}
            <div className="space-y-4">
              <h3 className={`text-lg font-semibold transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
              }`}>
                Customer Selection
              </h3>
              
              <FormField
                control={form.control}
                name="customerId"
                rules={{ required: "Please select a customer" }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Customer *</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className={`transition-colors duration-200 ${
                          theme === 'dark' 
                            ? 'bg-slate-700 border-slate-600 text-slate-100' 
                            : 'bg-white border-slate-300 text-slate-900'
                        }`}>
                          <SelectValue placeholder="Select a customer" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {customers.map((customer) => (
                          <SelectItem key={customer.id} value={customer.id.toString()}>
                            {customer.companyName} ({customer.customerCode})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Choose the customer this party belongs to
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Party Information */}
            <div className="space-y-4">
              <h3 className={`text-lg font-semibold transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
              }`}>
                Party Information
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="partyCode"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Party Code</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Auto-generated if empty"
                          className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100 placeholder:text-slate-400' 
                              : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-500'
                          }`}
                          {...field} 
                        />
                      </FormControl>
                      <FormDescription>
                        Leave empty to auto-generate
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="partyName"
                  rules={{ required: "Party name is required" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Party Name *</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Enter party name"
                          className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100 placeholder:text-slate-400' 
                              : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-500'
                          }`}
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="partyType"
                  rules={{ required: "Party type is required" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Party Type *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100' 
                              : 'bg-white border-slate-300 text-slate-900'
                          }`}>
                            <SelectValue placeholder="Select party type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Branch">Branch</SelectItem>
                          <SelectItem value="Warehouse">Warehouse</SelectItem>
                          <SelectItem value="Store">Store</SelectItem>
                          <SelectItem value="Office">Office</SelectItem>
                          <SelectItem value="Distribution Center">Distribution Center</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Status</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100' 
                              : 'bg-white border-slate-300 text-slate-900'
                          }`}>
                            <SelectValue placeholder="Select status" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Active">Active</SelectItem>
                          <SelectItem value="Inactive">Inactive</SelectItem>
                          <SelectItem value="Pending">Pending</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Contact Information */}
            <div className="space-y-4">
              <h3 className={`text-lg font-semibold transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
              }`}>
                Contact Information
              </h3>
              
              <FormField
                control={form.control}
                name="contactPerson"
                rules={{ required: "Contact person is required" }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Contact Person *</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Enter contact person name"
                        className={`transition-colors duration-200 ${
                          theme === 'dark' 
                            ? 'bg-slate-700 border-slate-600 text-slate-100 placeholder:text-slate-400' 
                            : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-500'
                        }`}
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="email"
                  rules={{ 
                    required: "Email is required",
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: "Invalid email address"
                    }
                  }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email Address *</FormLabel>
                      <FormControl>
                        <Input 
                          type="email"
                          placeholder="Enter email address"
                          className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100 placeholder:text-slate-400' 
                              : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-500'
                          }`}
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="phone"
                  rules={{ required: "Phone number is required" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone Number *</FormLabel>
                      <FormControl>
                        <Input 
                          type="tel"
                          placeholder="Enter phone number"
                          className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100 placeholder:text-slate-400' 
                              : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-500'
                          }`}
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Address Information */}
            <div className="space-y-4">
              <h3 className={`text-lg font-semibold transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
              }`}>
                Address Information
              </h3>
              
              <FormField
                control={form.control}
                name="address"
                rules={{ required: "Address is required" }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Street Address *</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Enter street address"
                        className={`transition-colors duration-200 ${
                          theme === 'dark' 
                            ? 'bg-slate-700 border-slate-600 text-slate-100 placeholder:text-slate-400' 
                            : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-500'
                        }`}
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="city"
                  rules={{ required: "City is required" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>City *</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Enter city"
                          className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100 placeholder:text-slate-400' 
                              : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-500'
                          }`}
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="state"
                  rules={{ required: "State is required" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>State *</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Enter state"
                          className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100 placeholder:text-slate-400' 
                              : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-500'
                          }`}
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="zipCode"
                  rules={{ required: "ZIP code is required" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>ZIP Code *</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Enter ZIP code"
                          className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100 placeholder:text-slate-400' 
                              : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-500'
                          }`}
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="country"
                rules={{ required: "Country is required" }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Country *</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Enter country"
                        className={`transition-colors duration-200 ${
                          theme === 'dark' 
                            ? 'bg-slate-700 border-slate-600 text-slate-100 placeholder:text-slate-400' 
                            : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-500'
                        }`}
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Additional Information */}
            <div className="space-y-4">
              <h3 className={`text-lg font-semibold transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
              }`}>
                Additional Information
              </h3>
              
              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Notes</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Enter any additional notes about this party"
                        className={`transition-colors duration-200 ${
                          theme === 'dark' 
                            ? 'bg-slate-700 border-slate-600 text-slate-100 placeholder:text-slate-400' 
                            : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-500'
                        }`}
                        rows={3}
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <DialogFooter className="flex flex-col sm:flex-row gap-2">
              <Button 
                type="button" 
                variant="outline" 
                onClick={onClose}
                className="w-full sm:w-auto"
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={isSubmitting}
                className="w-full sm:w-auto gap-2"
              >
                <Save className="h-4 w-4" />
                {isSubmitting ? 'Creating...' : 'Create Party'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
