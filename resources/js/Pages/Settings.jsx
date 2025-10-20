import Layout from '@/Layouts/Layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/Components/ui/card"
import { Button } from "@/Components/ui/button"
import { Input } from "@/Components/ui/input"
import { Label } from "@/Components/ui/label"
import { Separator } from "@/Components/ui/separator"
import { 
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/Components/ui/form"
import { 
  User, 
  Lock, 
  Bell, 
  Shield, 
  Globe, 
  Palette,
  Eye,
  EyeOff,
  Save,
  Check
} from "lucide-react"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { useTheme } from '@/contexts/ThemeContext'

export default function Settings({ auth }) {
  const { theme } = useTheme()
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isPasswordChanged, setIsPasswordChanged] = useState(false)

  const passwordForm = useForm({
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  })

  const profileForm = useForm({
    defaultValues: {
      firstName: "John",
      lastName: "Doe",
      email: "john.doe@example.com",
      phone: "+1 (555) 123-4567",
    },
  })

  const onPasswordSubmit = (data) => {
    // Handle password change logic here
    console.log("Password change data:", data)
    setIsPasswordChanged(true)
    setTimeout(() => setIsPasswordChanged(false), 3000)
  }

  const onProfileSubmit = (data) => {
    // Handle profile update logic here
    console.log("Profile update data:", data)
  }

  return (
    <Layout auth={auth}>
      <div className="space-y-8">
        {/* Header */}
        <div className={`rounded-2xl p-4 sm:p-6 lg:p-8 text-white shadow-lg transition-colors duration-200 ${
          theme === 'dark' ? 'bg-slate-800' : 'bg-slate-600'
        }`}>
          <div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight mb-2">Settings</h1>
            <p className="text-slate-300 text-sm sm:text-base lg:text-lg mb-4 sm:mb-6">
              Manage your account settings and preferences.
            </p>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-6">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 bg-emerald-500 rounded-full animate-pulse"></div>
                <span className="text-xs sm:text-sm font-medium text-slate-300">Account Secure</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 bg-slate-400 rounded-full"></div>
                <span className="text-xs sm:text-sm font-medium text-slate-300">Last updated: Just now</span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-8">
          {/* Profile Settings */}
          <Card className={`border-0 shadow-lg transition-colors duration-200 ${
            theme === 'dark' ? 'bg-slate-800' : 'bg-white'
          }`}>
            <CardHeader className={`border-b transition-colors duration-200 ${
              theme === 'dark' ? 'bg-slate-700 border-slate-600' : 'bg-slate-50 border-slate-200'
            }`}>
              <CardTitle className={`flex items-center gap-3 text-xl font-bold transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-100' : 'text-slate-800'
              }`}>
                <div className={`h-10 w-10 rounded-lg flex items-center justify-center transition-colors duration-200 ${
                  theme === 'dark' ? 'bg-slate-600' : 'bg-slate-700'
                }`}>
                  <User className={`h-5 w-5 transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-200'
                  }`} />
                </div>
                Profile Information
              </CardTitle>
              <CardDescription className={`transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
              }`}>
                Update your personal information and contact details.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...profileForm}>
                <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField
                      control={profileForm.control}
                      name="firstName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>First Name</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Enter your first name" 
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
                      control={profileForm.control}
                      name="lastName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Last Name</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Enter your last name" 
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
                    control={profileForm.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email Address</FormLabel>
                        <FormControl>
                          <Input 
                            type="email" 
                            placeholder="Enter your email" 
                            className={`transition-colors duration-200 ${
                              theme === 'dark' 
                                ? 'bg-slate-700 border-slate-600 text-slate-100 placeholder:text-slate-400' 
                                : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-500'
                            }`}
                            {...field} 
                          />
                        </FormControl>
                        <FormDescription>
                          This will be used for account notifications and login.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={profileForm.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone Number</FormLabel>
                        <FormControl>
                          <Input 
                            type="tel" 
                            placeholder="Enter your phone number" 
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
                  <Button type="submit" className="gap-2">
                    <Save className="h-4 w-4" />
                    Save Profile
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>

          {/* Change Password */}
          <Card className={`border-0 shadow-lg transition-colors duration-200 ${
            theme === 'dark' ? 'bg-slate-800' : 'bg-white'
          }`}>
            <CardHeader className={`border-b transition-colors duration-200 ${
              theme === 'dark' ? 'bg-slate-700 border-slate-600' : 'bg-slate-50 border-slate-200'
            }`}>
              <CardTitle className={`flex items-center gap-3 text-xl font-bold transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-100' : 'text-slate-800'
              }`}>
                <div className={`h-10 w-10 rounded-lg flex items-center justify-center transition-colors duration-200 ${
                  theme === 'dark' ? 'bg-slate-600' : 'bg-slate-600'
                }`}>
                  <Lock className={`h-5 w-5 transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-200'
                  }`} />
                </div>
                Change Password
              </CardTitle>
              <CardDescription className={`transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
              }`}>
                Update your password to keep your account secure.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...passwordForm}>
                <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="space-y-4">
                  <FormField
                    control={passwordForm.control}
                    name="currentPassword"
                    rules={{
                      required: "Current password is required",
                    }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Current Password</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Input
                              type={showCurrentPassword ? "text" : "password"}
                              placeholder="Enter your current password"
                              className={`transition-colors duration-200 ${
                                theme === 'dark' 
                                  ? 'bg-slate-700 border-slate-600 text-slate-100 placeholder:text-slate-400' 
                                  : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-500'
                              }`}
                              {...field}
                            />
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className={`absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent transition-colors duration-200 ${
                                theme === 'dark' ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-700'
                              }`}
                              onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                            >
                              {showCurrentPassword ? (
                                <EyeOff className="h-4 w-4" />
                              ) : (
                                <Eye className="h-4 w-4" />
                              )}
                            </Button>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={passwordForm.control}
                    name="newPassword"
                    rules={{
                      required: "New password is required",
                      minLength: {
                        value: 8,
                        message: "Password must be at least 8 characters",
                      },
                    }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>New Password</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Input
                              type={showNewPassword ? "text" : "password"}
                              placeholder="Enter your new password"
                              className={`transition-colors duration-200 ${
                                theme === 'dark' 
                                  ? 'bg-slate-700 border-slate-600 text-slate-100 placeholder:text-slate-400' 
                                  : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-500'
                              }`}
                              {...field}
                            />
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className={`absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent transition-colors duration-200 ${
                                theme === 'dark' ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-700'
                              }`}
                              onClick={() => setShowNewPassword(!showNewPassword)}
                            >
                              {showNewPassword ? (
                                <EyeOff className="h-4 w-4" />
                              ) : (
                                <Eye className="h-4 w-4" />
                              )}
                            </Button>
                          </div>
                        </FormControl>
                        <FormDescription>
                          Password must be at least 8 characters long.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={passwordForm.control}
                    name="confirmPassword"
                    rules={{
                      required: "Please confirm your password",
                      validate: (value) =>
                        value === passwordForm.getValues("newPassword") ||
                        "Passwords do not match",
                    }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Confirm New Password</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Input
                              type={showConfirmPassword ? "text" : "password"}
                              placeholder="Confirm your new password"
                              className={`transition-colors duration-200 ${
                                theme === 'dark' 
                                  ? 'bg-slate-700 border-slate-600 text-slate-100 placeholder:text-slate-400' 
                                  : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-500'
                              }`}
                              {...field}
                            />
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className={`absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent transition-colors duration-200 ${
                                theme === 'dark' ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-700'
                              }`}
                              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            >
                              {showConfirmPassword ? (
                                <EyeOff className="h-4 w-4" />
                              ) : (
                                <Eye className="h-4 w-4" />
                              )}
                            </Button>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="flex items-center gap-2">
                    <Button type="submit" className="gap-2">
                      <Lock className="h-4 w-4" />
                      Change Password
                    </Button>
                    {isPasswordChanged && (
                      <div className="flex items-center gap-2 text-green-600">
                        <Check className="h-4 w-4" />
                        <span className="text-sm">Password updated successfully!</span>
                      </div>
                    )}
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>

          {/* Notification Settings */}
          <Card className={`border-0 shadow-lg transition-colors duration-200 ${
            theme === 'dark' ? 'bg-slate-800' : 'bg-white'
          }`}>
            <CardHeader className={`border-b transition-colors duration-200 ${
              theme === 'dark' ? 'bg-slate-700 border-slate-600' : 'bg-slate-50 border-slate-200'
            }`}>
              <CardTitle className={`flex items-center gap-3 text-xl font-bold transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-100' : 'text-slate-800'
              }`}>
                <div className={`h-10 w-10 rounded-lg flex items-center justify-center transition-colors duration-200 ${
                  theme === 'dark' ? 'bg-slate-600' : 'bg-slate-800'
                }`}>
                  <Bell className={`h-5 w-5 transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-200'
                  }`} />
                </div>
                Notification Preferences
              </CardTitle>
              <CardDescription className={`transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
              }`}>
                Choose how you want to be notified about updates and activities.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="email-notifications">Email Notifications</Label>
                  <p className="text-sm text-muted-foreground">
                    Receive notifications via email
                  </p>
                </div>
                <Button variant="outline" size="sm">
                  Enabled
                </Button>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="order-updates">Order Updates</Label>
                  <p className="text-sm text-muted-foreground">
                    Get notified about order status changes
                  </p>
                </div>
                <Button variant="outline" size="sm">
                  Enabled
                </Button>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="marketing">Marketing Emails</Label>
                  <p className="text-sm text-muted-foreground">
                    Receive promotional content and updates
                  </p>
                </div>
                <Button variant="outline" size="sm">
                  Disabled
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Security Settings */}
          <Card className={`border-0 shadow-lg transition-colors duration-200 ${
            theme === 'dark' ? 'bg-slate-800' : 'bg-white'
          }`}>
            <CardHeader className={`border-b transition-colors duration-200 ${
              theme === 'dark' ? 'bg-slate-700 border-slate-600' : 'bg-slate-50 border-slate-200'
            }`}>
              <CardTitle className={`flex items-center gap-3 text-xl font-bold transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-100' : 'text-slate-800'
              }`}>
                <div className={`h-10 w-10 rounded-lg flex items-center justify-center transition-colors duration-200 ${
                  theme === 'dark' ? 'bg-slate-600' : 'bg-slate-900'
                }`}>
                  <Shield className={`h-5 w-5 transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-200'
                  }`} />
                </div>
                Security Settings
              </CardTitle>
              <CardDescription className={`transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
              }`}>
                Manage your account security and privacy settings.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="two-factor">Two-Factor Authentication</Label>
                  <p className="text-sm text-muted-foreground">
                    Add an extra layer of security to your account
                  </p>
                </div>
                <Button variant="outline" size="sm">
                  Enable
                </Button>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="login-alerts">Login Alerts</Label>
                  <p className="text-sm text-muted-foreground">
                    Get notified when someone logs into your account
                  </p>
                </div>
                <Button variant="outline" size="sm">
                  Enabled
                </Button>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="session-timeout">Session Timeout</Label>
                  <p className="text-sm text-muted-foreground">
                    Automatically log out after 30 minutes of inactivity
                  </p>
                </div>
                <Button variant="outline" size="sm">
                  Configure
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Appearance Settings */}
          <Card className={`border-0 shadow-lg transition-colors duration-200 ${
            theme === 'dark' ? 'bg-slate-800' : 'bg-white'
          }`}>
            <CardHeader className={`border-b transition-colors duration-200 ${
              theme === 'dark' ? 'bg-slate-700 border-slate-600' : 'bg-slate-50 border-slate-200'
            }`}>
              <CardTitle className={`flex items-center gap-3 text-xl font-bold transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-100' : 'text-slate-800'
              }`}>
                <div className={`h-10 w-10 rounded-lg flex items-center justify-center transition-colors duration-200 ${
                  theme === 'dark' ? 'bg-slate-600' : 'bg-slate-700'
                }`}>
                  <Palette className={`h-5 w-5 transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-200'
                  }`} />
                </div>
                Appearance
              </CardTitle>
              <CardDescription className={`transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
              }`}>
                Customize the look and feel of your dashboard.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="theme">Theme</Label>
                  <p className="text-sm text-muted-foreground">
                    Choose your preferred color scheme
                  </p>
                </div>
                <Button variant="outline" size="sm">
                  Light
                </Button>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="language">Language</Label>
                  <p className="text-sm text-muted-foreground">
                    Select your preferred language
                  </p>
                </div>
                <Button variant="outline" size="sm">
                  English
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  )
}
