import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Label } from '@/components/ui/label.jsx'
import { 
  Truck, 
  MapPin, 
  Calendar,
  Search,
  Filter,
  Users,
  CheckCircle,
  Plus,
  Eye,
  Edit,
  Trash2
} from 'lucide-react'

const DeliveryPlanning = () => {
  const [selectedDistricts, setSelectedDistricts] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [deliveryDate, setDeliveryDate] = useState(new Date().toISOString().split('T')[0])
  const [filteredCustomers, setFilteredCustomers] = useState([])
  const [deliveryPlans, setDeliveryPlans] = useState([])
  const [showCreatePlan, setShowCreatePlan] = useState(false)

  // Mock data
  const districts = ['North District', 'South District', 'East District', 'West District']
  
  const mockCustomers = [
    {
      id: 1,
      customer_name: 'John Smith',
      mobile_number: '+1234567890',
      district: 'North District',
      purchase_date: '2024-01-15'
    },
    {
      id: 2,
      customer_name: 'Mary Johnson',
      mobile_number: '+1234567891',
      district: 'South District',
      purchase_date: '2024-01-16'
    },
    {
      id: 3,
      customer_name: 'Robert Brown',
      mobile_number: '+1234567892',
      district: 'North District',
      purchase_date: '2024-01-17'
    },
    {
      id: 4,
      customer_name: 'Sarah Davis',
      mobile_number: '+1234567893',
      district: 'East District',
      purchase_date: '2024-01-18'
    }
  ]

  const mockDeliveryPlans = [
    {
      id: 1,
      delivery_date: '2024-01-20',
      districts: ['North District', 'South District'],
      created_by: 'Admin',
      created_at: '2024-01-19T10:00:00Z'
    }
  ]

  useEffect(() => {
    setDeliveryPlans(mockDeliveryPlans)
  }, [])

  const handleDistrictToggle = (district) => {
    setSelectedDistricts(prev => 
      prev.includes(district)
        ? prev.filter(d => d !== district)
        : [...prev, district]
    )
  }

  const filterCustomers = () => {
    if (selectedDistricts.length === 0) {
      setFilteredCustomers([])
      return
    }

    let filtered = mockCustomers.filter(customer => 
      selectedDistricts.includes(customer.district)
    )

    if (searchTerm) {
      filtered = filtered.filter(customer =>
        customer.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer.mobile_number.includes(searchTerm)
      )
    }

    setFilteredCustomers(filtered)
  }

  useEffect(() => {
    filterCustomers()
  }, [selectedDistricts, searchTerm])

  const groupCustomersByDistrict = () => {
    const grouped = {}
    filteredCustomers.forEach(customer => {
      if (!grouped[customer.district]) {
        grouped[customer.district] = []
      }
      grouped[customer.district].push(customer)
    })
    return grouped
  }

  const handleCreateDeliveryPlan = () => {
    if (selectedDistricts.length === 0) {
      alert('Please select at least one district')
      return
    }

    const newPlan = {
      id: Date.now(),
      delivery_date: deliveryDate,
      districts: [...selectedDistricts],
      created_by: 'Admin', // This will come from auth in later phase
      created_at: new Date().toISOString()
    }

    setDeliveryPlans([newPlan, ...deliveryPlans])
    setShowCreatePlan(false)
    alert('Delivery plan created successfully!')
  }

  const handleDeletePlan = (planId) => {
    if (window.confirm('Are you sure you want to delete this delivery plan?')) {
      setDeliveryPlans(deliveryPlans.filter(plan => plan.id !== planId))
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString()
  }

  const groupedCustomers = groupCustomersByDistrict()

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Truck className="h-8 w-8 text-purple-600" />
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Delivery Planning</h1>
            <p className="text-gray-600">Plan and organize district-wise delivery schedules</p>
          </div>
        </div>
        <Button 
          onClick={() => setShowCreatePlan(true)}
          className="flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>Create Plan</span>
        </Button>
      </div>

      {/* Create Delivery Plan */}
      {showCreatePlan && (
        <Card>
          <CardHeader>
            <CardTitle>Create New Delivery Plan</CardTitle>
            <CardDescription>
              Select districts and date for delivery planning
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="delivery_date">Delivery Date</Label>
              <Input
                id="delivery_date"
                type="date"
                value={deliveryDate}
                onChange={(e) => setDeliveryDate(e.target.value)}
              />
            </div>
            <div>
              <Label>Select Districts</Label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-2">
                {districts.map(district => (
                  <Button
                    key={district}
                    variant={selectedDistricts.includes(district) ? "default" : "outline"}
                    size="sm"
                    onClick={() => handleDistrictToggle(district)}
                    className="justify-start"
                  >
                    <MapPin className="h-4 w-4 mr-2" />
                    {district}
                  </Button>
                ))}
              </div>
            </div>
            <div className="flex space-x-4">
              <Button onClick={handleCreateDeliveryPlan}>
                Create Delivery Plan
              </Button>
              <Button variant="outline" onClick={() => setShowCreatePlan(false)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* District Selection & Customer Filtering */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Filter className="h-5 w-5" />
                <span>District Selection</span>
              </CardTitle>
              <CardDescription>
                Select districts to view customers for delivery planning
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-2">
                {districts.map(district => (
                  <Button
                    key={district}
                    variant={selectedDistricts.includes(district) ? "default" : "outline"}
                    onClick={() => handleDistrictToggle(district)}
                    className="justify-start"
                  >
                    <MapPin className="h-4 w-4 mr-2" />
                    {district}
                    {selectedDistricts.includes(district) && (
                      <CheckCircle className="h-4 w-4 ml-auto" />
                    )}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Search className="h-5 w-5" />
                <span>Customer Search</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Input
                placeholder="Search by name or mobile number"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </CardContent>
          </Card>
        </div>

        {/* Filtered Customers */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle>
                Customers for Delivery ({filteredCustomers.length})
              </CardTitle>
              <CardDescription>
                {selectedDistricts.length > 0 
                  ? `Showing customers from: ${selectedDistricts.join(', ')}`
                  : 'Select districts to view customers'
                }
              </CardDescription>
            </CardHeader>
            <CardContent>
              {selectedDistricts.length === 0 ? (
                <div className="text-center py-8">
                  <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">Select districts to view customers</p>
                </div>
              ) : filteredCustomers.length === 0 ? (
                <div className="text-center py-8">
                  <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">No customers found</p>
                  <p className="text-sm text-gray-400">Try adjusting your search criteria</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {Object.entries(groupedCustomers).map(([district, customers]) => (
                    <div key={district}>
                      <h4 className="font-medium text-gray-900 mb-2 flex items-center">
                        <MapPin className="h-4 w-4 mr-2" />
                        {district} ({customers.length})
                      </h4>
                      <div className="space-y-2 ml-6">
                        {customers.map(customer => (
                          <div key={customer.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <div>
                              <p className="font-medium">{customer.customer_name}</p>
                              <p className="text-sm text-gray-600">{customer.mobile_number}</p>
                            </div>
                            <div className="text-sm text-gray-500">
                              {formatDate(customer.purchase_date)}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Existing Delivery Plans */}
      <Card>
        <CardHeader>
          <CardTitle>Delivery Plans History</CardTitle>
          <CardDescription>
            View and manage existing delivery plans
          </CardDescription>
        </CardHeader>
        <CardContent>
          {deliveryPlans.length === 0 ? (
            <div className="text-center py-8">
              <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No delivery plans created yet</p>
              <p className="text-sm text-gray-400">Create your first delivery plan to get started</p>
            </div>
          ) : (
            <div className="space-y-4">
              {deliveryPlans.map(plan => (
                <div key={plan.id} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">Delivery Plan - {formatDate(plan.delivery_date)}</h4>
                      <p className="text-sm text-gray-600">
                        Districts: {plan.districts.join(', ')}
                      </p>
                      <p className="text-sm text-gray-500">
                        Created by {plan.created_by} on {formatDate(plan.created_at)}
                      </p>
                    </div>
                    <div className="flex space-x-2">
                      <Button size="sm" variant="outline">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="outline">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleDeletePlan(plan.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default DeliveryPlanning

