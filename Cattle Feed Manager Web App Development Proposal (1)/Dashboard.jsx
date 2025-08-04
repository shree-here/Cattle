import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { 
  Package, 
  Users, 
  Truck,
  TrendingUp,
  Calendar,
  MapPin,
  ArrowRight
} from 'lucide-react'
import { dashboardAPI } from '../services/api'

const Dashboard = () => {
  const [stats, setStats] = useState({
    todayPreparations: 0,
    totalCustomers: 0,
    activeDistricts: 0,
    thisMonth: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await dashboardAPI.getStats()
        setStats(data)
      } catch (error) {
        console.error('Error fetching dashboard stats:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [])

  const modules = [
    {
      title: 'Feed Preparation',
      description: 'Manage daily feed preparation with cost regulation and ingredient tracking',
      icon: Package,
      path: '/feed-preparation',
      color: 'bg-blue-500',
      features: [
        'Daily target cost setting',
        'Up to 14 ingredients per day',
        'Auto-calculations & validations',
        'Weight & cost alerts'
      ]
    },
    {
      title: 'Customer Management',
      description: 'Store and manage customer data with district-wise organization',
      icon: Users,
      path: '/customers',
      color: 'bg-green-500',
      features: [
        'Customer data logging',
        'Search by name/mobile',
        'District categorization',
        'Purchase history tracking'
      ]
    },
    {
      title: 'Delivery Planning',
      description: 'Plan and organize district-wise delivery schedules',
      icon: Truck,
      path: '/delivery',
      color: 'bg-purple-500',
      features: [
        'District selection',
        'Customer filtering',
        'Delivery scheduling',
        'Route optimization'
      ]
    }
  ]

  const statsData = [
    {
      title: 'Today\'s Preparations',
      value: loading ? '...' : stats.todayPreparations.toString(),
      icon: Package,
      color: 'text-blue-600'
    },
    {
      title: 'Total Customers',
      value: loading ? '...' : stats.totalCustomers.toString(),
      icon: Users,
      color: 'text-green-600'
    },
    {
      title: 'Active Districts',
      value: loading ? '...' : stats.activeDistricts.toString(),
      icon: MapPin,
      color: 'text-purple-600'
    },
    {
      title: 'This Month',
      value: loading ? '...' : stats.thisMonth.toString(),
      icon: Calendar,
      color: 'text-orange-600'
    }
  ]

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold text-gray-900">
          Welcome to Martex Cattle Feed Manager
        </h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          Streamline your cattle feed preparation, customer management, and delivery planning 
          with our comprehensive management system.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsData.map((stat, index) => {
          const Icon = stat.icon
          return (
            <Card key={index} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">
                      {stat.title}
                    </p>
                    <p className="text-3xl font-bold text-gray-900">
                      {stat.value}
                    </p>
                  </div>
                  <Icon className={`h-8 w-8 ${stat.color}`} />
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Module Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {modules.map((module, index) => {
          const Icon = module.icon
          return (
            <Card key={index} className="hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <CardHeader className="pb-4">
                <div className="flex items-center space-x-3">
                  <div className={`p-3 rounded-lg ${module.color}`}>
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-xl">{module.title}</CardTitle>
                  </div>
                </div>
                <CardDescription className="text-gray-600 mt-2">
                  {module.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <ul className="space-y-2">
                  {module.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-center space-x-2 text-sm text-gray-600">
                      <div className="w-1.5 h-1.5 bg-gray-400 rounded-full"></div>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <Link to={module.path}>
                  <Button className="w-full group">
                    Open Module
                    <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Quick Actions */}
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-0">
        <CardHeader>
          <CardTitle className="text-center text-2xl">Quick Actions</CardTitle>
          <CardDescription className="text-center">
            Get started with common tasks
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/feed-preparation">
              <Button variant="outline" className="flex items-center space-x-2">
                <Package className="h-4 w-4" />
                <span>New Feed Preparation</span>
              </Button>
            </Link>
            <Link to="/customers">
              <Button variant="outline" className="flex items-center space-x-2">
                <Users className="h-4 w-4" />
                <span>Add Customer</span>
              </Button>
            </Link>
            <Link to="/delivery">
              <Button variant="outline" className="flex items-center space-x-2">
                <Truck className="h-4 w-4" />
                <span>Plan Delivery</span>
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default Dashboard

