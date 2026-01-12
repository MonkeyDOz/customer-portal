import Layout from '@/Layouts/Layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/Components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/Components/ui/chart"
import { 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  LineChart, 
  Line, 
  PieChart, 
  Pie, 
  Cell,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  RadialBarChart,
  RadialBar,
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid
} from "recharts"
import { 
  TrendingUp, 
  Users, 
  DollarSign, 
  ShoppingCart,
  Building2,
  Activity
} from "lucide-react"
import { useTheme } from '@/contexts/ThemeContext'

// Sample data for charts
const revenueData = [
  { month: "Jan", revenue: 4000, orders: 240 },
  { month: "Feb", revenue: 3000, orders: 139 },
  { month: "Mar", revenue: 2000, orders: 980 },
  { month: "Apr", revenue: 2780, orders: 390 },
  { month: "May", revenue: 1890, orders: 480 },
  { month: "Jun", revenue: 2390, orders: 380 },
]

const getCustomerData = (theme) => [
  { name: "New", value: 400, color: theme === 'dark' ? "#3b82f6" : "hsl(var(--chart-1))" },
  { name: "Returning", value: 300, color: theme === 'dark' ? "#10b981" : "hsl(var(--chart-2))" },
  { name: "VIP", value: 200, color: theme === 'dark' ? "#f59e0b" : "hsl(var(--chart-3))" },
  { name: "Inactive", value: 100, color: theme === 'dark' ? "#ef4444" : "hsl(var(--chart-4))" },
]

const performanceData = [
  { subject: "Sales", A: 120, B: 110, fullMark: 150 },
  { subject: "Marketing", A: 98, B: 130, fullMark: 150 },
  { subject: "Support", A: 86, B: 130, fullMark: 150 },
  { subject: "Development", A: 99, B: 100, fullMark: 150 },
  { subject: "Operations", A: 85, B: 90, fullMark: 150 },
  { subject: "Finance", A: 65, B: 85, fullMark: 150 },
]

const getShipToData = (theme) => [
  { name: "North", value: 35, fill: theme === 'dark' ? "#3b82f6" : "hsl(var(--chart-1))" },
  { name: "South", value: 25, fill: theme === 'dark' ? "#10b981" : "hsl(var(--chart-2))" },
  { name: "East", value: 20, fill: theme === 'dark' ? "#f59e0b" : "hsl(var(--chart-3))" },
  { name: "West", value: 20, fill: theme === 'dark' ? "#ef4444" : "hsl(var(--chart-4))" },
]

const orderData = [
  { day: "Mon", orders: 20 },
  { day: "Tue", orders: 35 },
  { day: "Wed", orders: 25 },
  { day: "Thu", orders: 40 },
  { day: "Fri", orders: 30 },
  { day: "Sat", orders: 15 },
  { day: "Sun", orders: 10 },
]

const getChartConfig = (theme) => ({
  revenue: {
    label: "Revenue",
    color: theme === 'dark' ? "#3b82f6" : "hsl(var(--chart-1))",
  },
  orders: {
    label: "Orders", 
    color: theme === 'dark' ? "#10b981" : "hsl(var(--chart-2))",
  },
})

export default function Dashboard({ auth }) {
  const { theme } = useTheme()

  return (
    <Layout auth={auth}>
      <div className="space-y-8">
        {/* Header */}
        <div className={`rounded-2xl p-4 sm:p-6 lg:p-8 text-white shadow-lg transition-colors duration-200 ${
          theme === 'dark' ? 'bg-slate-800' : 'bg-slate-600'
        }`}>
          <div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight mb-2">Dashboard</h1>
            <p className="text-slate-300 text-sm sm:text-base lg:text-lg mb-4 sm:mb-6">
              Welcome to the customer portal! Here's an overview of your business.
            </p>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-6">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 bg-emerald-500 rounded-full animate-pulse"></div>
                <span className="text-xs sm:text-sm font-medium text-slate-300">System Online</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 bg-slate-400 rounded-full"></div>
                <span className="text-xs sm:text-sm font-medium text-slate-300">Last updated: 2 minutes ago</span>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          <Card className={`border-0 shadow-lg text-white transition-colors duration-200 ${
            theme === 'dark' ? 'bg-slate-800' : 'bg-slate-700'
          }`}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-300">Total Revenue</CardTitle>
              <div className={`h-10 w-10 rounded-lg flex items-center justify-center transition-colors duration-200 ${
                theme === 'dark' ? 'bg-slate-700' : 'bg-slate-600'
              }`}>
                <DollarSign className="h-5 w-5 text-slate-200" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">₱45,231.89</div>
              <p className="text-xs text-slate-300 flex items-center gap-1">
                <TrendingUp className="h-3 w-3" />
                +20.1% from last month
              </p>
            </CardContent>
          </Card>
          <div>
            <Card className={`border-0 shadow-lg text-white transition-colors duration-200 ${
              theme === 'dark' ? 'bg-slate-800' : 'bg-slate-700'
            }`}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-300">Customers</CardTitle>
                <div className={`h-10 w-10 rounded-lg flex items-center justify-center transition-colors duration-200 ${
                  theme === 'dark' ? 'bg-slate-700' : 'bg-slate-600'
                }`}>
                  <Users className="h-5 w-5 text-slate-200" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">+2,350</div>
                <p className="text-xs text-slate-300 flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" />
                  +180.1% from last month
                </p>
              </CardContent>
            </Card>
          </div>
          <div>
            <Card className={`border-0 shadow-lg text-white transition-colors duration-200 ${
              theme === 'dark' ? 'bg-slate-800' : 'bg-slate-700'
            }`}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-300">Orders</CardTitle>
                <div className={`h-10 w-10 rounded-lg flex items-center justify-center transition-colors duration-200 ${
                  theme === 'dark' ? 'bg-slate-700' : 'bg-slate-600'
                }`}>
                  <ShoppingCart className="h-5 w-5 text-slate-200" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">+12,234</div>
                <p className="text-xs text-slate-300 flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" />
                  +19% from last month
                </p>
              </CardContent>
            </Card>
          </div>
          <div>
            <Card className={`border-0 shadow-lg text-white transition-colors duration-200 ${
              theme === 'dark' ? 'bg-slate-800' : 'bg-slate-700'
            }`}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-300">Active Now</CardTitle>
                <div className={`h-10 w-10 rounded-lg flex items-center justify-center transition-colors duration-200 ${
                  theme === 'dark' ? 'bg-slate-700' : 'bg-slate-600'
                }`}>
                  <Activity className="h-5 w-5 text-slate-200" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">+573</div>
                <p className="text-xs text-slate-300 flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" />
                  +201 since last hour
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid gap-4 sm:gap-6 grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
          {/* Revenue Area Chart */}
          <div className="col-span-1 lg:col-span-2 xl:col-span-2">
            <Card className={`border-0 shadow-lg transition-colors duration-200 ${
              theme === 'dark' ? 'bg-slate-800' : 'bg-white'
            }`}>
            <CardHeader className={`border-b transition-colors duration-200 ${
              theme === 'dark' ? 'bg-slate-700 border-slate-600' : 'bg-slate-50 border-slate-200'
            }`}>
              <CardTitle className={`text-xl font-bold transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-100' : 'text-slate-800'
              }`}>Revenue Overview</CardTitle>
              <CardDescription className={`transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
              }`}>
                Monthly revenue and order trends
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4 sm:p-6">
              <ChartContainer config={getChartConfig(theme)}>
                <AreaChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#374151' : '#e5e7eb'} />
                  <XAxis dataKey="month" stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'} />
                  <YAxis stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stackId="1"
                    stroke={getChartConfig(theme).revenue.color}
                    fill={getChartConfig(theme).revenue.color}
                    fillOpacity={0.6}
                  />
                </AreaChart>
              </ChartContainer>
            </CardContent>
            </Card>
          </div>

          {/* Customer Distribution Pie Chart */}
          <div>
          <Card className={`border-0 shadow-lg transition-colors duration-200 ${
            theme === 'dark' ? 'bg-slate-800' : 'bg-white'
          }`}>
            <CardHeader className={`border-b transition-colors duration-200 ${
              theme === 'dark' ? 'bg-slate-700 border-slate-600' : 'bg-slate-50 border-slate-200'
            }`}>
              <CardTitle className={`text-xl font-bold transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-100' : 'text-slate-800'
              }`}>Customer Distribution</CardTitle>
              <CardDescription className={`transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
              }`}>
                Customer segments breakdown
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4 sm:p-6">
              <ChartContainer config={getChartConfig(theme)}>
                <PieChart>
                  <Pie
                    data={getCustomerData(theme)}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {getCustomerData(theme).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <ChartTooltip content={<ChartTooltipContent />} />
                </PieChart>
              </ChartContainer>
            </CardContent>
          </Card>
          </div>

          {/* Orders Bar Chart */}
          <div>
          <Card className={`border-0 shadow-lg transition-colors duration-200 ${
            theme === 'dark' ? 'bg-slate-800' : 'bg-white'
          }`}>
            <CardHeader className={`border-b transition-colors duration-200 ${
              theme === 'dark' ? 'bg-slate-700 border-slate-600' : 'bg-slate-50 border-slate-200'
            }`}>
              <CardTitle className={`text-xl font-bold transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-100' : 'text-slate-800'
              }`}>Weekly Orders</CardTitle>
              <CardDescription className={`transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
              }`}>
                Orders by day of the week
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4 sm:p-6">
              <ChartContainer config={getChartConfig(theme)}>
                <BarChart data={orderData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#374151' : '#e5e7eb'} />
                  <XAxis dataKey="day" stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'} />
                  <YAxis stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="orders" fill={getChartConfig(theme).orders.color} />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>
          </div>

          {/* Performance Radar Chart */}
          <div>
          <Card className={`border-0 shadow-lg transition-colors duration-200 ${
            theme === 'dark' ? 'bg-slate-800' : 'bg-white'
          }`}>
            <CardHeader className={`border-b transition-colors duration-200 ${
              theme === 'dark' ? 'bg-slate-700 border-slate-600' : 'bg-slate-50 border-slate-200'
            }`}>
              <CardTitle className={`text-xl font-bold transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-100' : 'text-slate-800'
              }`}>Department Performance</CardTitle>
              <CardDescription className={`transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
              }`}>
                Performance metrics by department
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4 sm:p-6">
              <ChartContainer config={getChartConfig(theme)}>
                <RadarChart data={performanceData}>
                  <PolarGrid stroke={theme === 'dark' ? '#374151' : '#e5e7eb'} />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: theme === 'dark' ? '#9ca3af' : '#6b7280' }} />
                  <PolarRadiusAxis tick={{ fill: theme === 'dark' ? '#9ca3af' : '#6b7280' }} />
                  <Radar
                    name="Current"
                    dataKey="A"
                    stroke={getChartConfig(theme).revenue.color}
                    fill={getChartConfig(theme).revenue.color}
                    fillOpacity={0.6}
                  />
                  <Radar
                    name="Target"
                    dataKey="B"
                    stroke={getChartConfig(theme).orders.color}
                    fill={getChartConfig(theme).orders.color}
                    fillOpacity={0.6}
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                </RadarChart>
              </ChartContainer>
            </CardContent>
          </Card>
          </div>

          {/* Ship-to Parties Radial Chart */}
          <div>
          <Card className={`border-0 shadow-lg transition-colors duration-200 ${
            theme === 'dark' ? 'bg-slate-800' : 'bg-white'
          }`}>
            <CardHeader className={`border-b transition-colors duration-200 ${
              theme === 'dark' ? 'bg-slate-700 border-slate-600' : 'bg-slate-50 border-slate-200'
            }`}>
              <CardTitle className={`text-xl font-bold transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-100' : 'text-slate-800'
              }`}>Ship-to Parties</CardTitle>
              <CardDescription className={`transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
              }`}>
                Distribution by region
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4 sm:p-6">
              <ChartContainer config={getChartConfig(theme)}>
                <RadialBarChart
                  cx="50%"
                  cy="50%"
                  innerRadius="20%"
                  outerRadius="80%"
                  barSize={10}
                  data={getShipToData(theme)}
                >
                  <RadialBar
                    minAngle={15}
                    label={{ position: "insideStart", fill: theme === 'dark' ? "#f3f4f6" : "#374151" }}
                    background
                    clockWise
                    dataKey="value"
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                </RadialBarChart>
              </ChartContainer>
            </CardContent>
          </Card>
          </div>

          {/* Revenue vs Orders Line Chart */}
          <div>
          <Card className={`border-0 shadow-lg transition-colors duration-200 ${
            theme === 'dark' ? 'bg-slate-800' : 'bg-white'
          }`}>
            <CardHeader className={`border-b transition-colors duration-200 ${
              theme === 'dark' ? 'bg-slate-700 border-slate-600' : 'bg-slate-50 border-slate-200'
            }`}>
              <CardTitle className={`text-xl font-bold transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-100' : 'text-slate-800'
              }`}>Revenue vs Orders</CardTitle>
              <CardDescription className={`transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
              }`}>
                Correlation between revenue and orders
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4 sm:p-6">
              <ChartContainer config={getChartConfig(theme)}>
                <LineChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#374151' : '#e5e7eb'} />
                  <XAxis dataKey="month" stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'} />
                  <YAxis yAxisId="left" stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'} />
                  <YAxis yAxisId="right" orientation="right" stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="revenue"
                    stroke={getChartConfig(theme).revenue.color}
                    strokeWidth={3}
                    dot={{ fill: getChartConfig(theme).revenue.color, strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, stroke: getChartConfig(theme).revenue.color, strokeWidth: 2 }}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="orders"
                    stroke={getChartConfig(theme).orders.color}
                    strokeWidth={3}
                    dot={{ fill: getChartConfig(theme).orders.color, strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, stroke: getChartConfig(theme).orders.color, strokeWidth: 2 }}
                  />
                </LineChart>
              </ChartContainer>
            </CardContent>
          </Card>
          </div>
        </div>
      </div>
    </Layout>
  )
}
