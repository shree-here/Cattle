import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Label } from '@/components/ui/label.jsx'
import { 
  Users, 
  Plus, 
  Search, 
  Phone,
  MapPin,
  Calendar,
  Edit,
  Trash2,
  UserPlus
} from 'lucide-react'

const CustomerManagement = () => {
  const [customers, setCustomers] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedDistrict, setSelectedDistrict] = useState('')
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingCustomer, setEditingCustomer] = useState(null)
  const [formData, setFormData] = useState({
    customer_name: '',
    mobile_number: '',
    district: '',
    purchase_date: new Date().toISOString().split('T')[0]
  })

  // Mock data for demonstration
  const mockCustomers = [
    {
      id: 1,
      customer_name: 'John Smith',
      mobile_number: '+1234567890',
      district: 'North District',
      purchase_date: '2024-01-15',
      created_at: '2024-01-15T10:30:00Z'
    },
    {
      id: 2,
      customer_name: 'Mary Johnson',
      mobile_number: '+1234567891',
      district: 'South District',
      purchase_date: '2024-01-16',
      created_at: '2024-01-16T14:20:00Z'
    }
  ]

  const districts = ['North District', 'South District', 'East District', 'West District']

  useEffect(() => {
    // This will be replaced with API call in the next phase
    setCustomers(mockCustomers)
  }, [])

  const filteredCustomers = customers.filter(customer => {
    const matchesSearch = customer.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         customer.mobile_number.includes(searchTerm)
    const matchesDistrict = !selectedDistrict || customer.district === selectedDistrict
    return matchesSearch && matchesDistrict
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    
    if (editingCustomer) {
      // Update existing customer
      setCustomers(customers.map(customer => 
        customer.id === editingCustomer.id 
          ? { ...customer, ...formData, updated_at: new Date().toISOString() }
          : customer
      ))
      setEditingCustomer(null)
    } else {
      // Add new customer
      const newCustomer = {
        id: Date.now(),
        ...formData,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
      setCustomers([newCustomer, ...customers])
    }
    
    resetForm()
  }

  const resetForm = () => {
    setFormData({
      customer_name: '',
      mobile_number: '',
      district: '',
      purchase_date: new Date().toISOString().split('T')[0]
    })
    setShowAddForm(false)
    setEditingCustomer(null)
  }

  const handleEdit = (customer) => {
    setFormData({
      customer_name: customer.customer_name,
      mobile_number: customer.mobile_number,
      district: customer.district,
      purchase_date: customer.purchase_date
    })
    setEditingCustomer(customer)
    setShowAddForm(true)
  }

  const handleDelete = (customerId) => {
    if (window.confirm('Are you sure you want to delete this customer?')) {
      setCustomers(customers.filter(customer => customer.id !== customerId))
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString()
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Users className="h-8 w-8 text-green-600" />
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Customer Management</h1>
            <p className="text-gray-600">Manage customer data and purchase records</p>
          </div>
        </div>
        <Button 
          onClick={() => setShowAddForm(true)}
          className="flex items-center space-x-2"
        >
          <UserPlus className="h-4 w-4" />
          <span>Add Customer</span>
        </Button>
      </div>

      {/* Add/Edit Customer Form */}
      {showAddForm && (
        <Card>
          <CardHeader>
            <CardTitle>
              {editingCustomer ? 'Edit Customer' : 'Add New Customer'}
            </CardTitle>
            <CardDescription>
              {editingCustomer ? 'Update customer information' : 'Enter customer details to add to the database'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="customer_name">Customer Name *</Label>
                  <Input
                    id="customer_name"
                    required
                    placeholder="Enter customer name"
                    value={formData.customer_name}
                    onChange={(e) => setFormData({...formData, customer_name: e.target.value})}
                  />
                </div>
                <div>
                  <Label htmlFor="mobile_number">Mobile Number *</Label>
                  <Input
                    id="mobile_number"
                    required
                    placeholder="Enter mobile number"
                    value={formData.mobile_number}
                    onChange={(e) => setFormData({...formData, mobile_number: e.target.value})}
                  />
                </div>
                <div>
                  <Label htmlFor="district">District *</Label>
                  <select
                    id="district"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.district}
                    onChange={(e) => setFormData({...formData, district: e.target.value})}
                  >
                    <option value="">Select District</option>
                    {districts.map(district => (
                      <option key={district} value={district}>{district}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label htmlFor="purchase_date">Purchase Date *</Label>
                  <Input
                    id="purchase_date"
                    type="date"
                    required
                    value={formData.purchase_date}
                    onChange={(e) => setFormData({...formData, purchase_date: e.target.value})}
                  />
                </div>
              </div>
              <div className="flex space-x-4">
                <Button type="submit">
                  {editingCustomer ? 'Update Customer' : 'Add Customer'}
                </Button>
                <Button type="button" variant="outline" onClick={resetForm}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Search and Filter */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Search className="h-5 w-5" />
            <span>Search & Filter</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="search">Search by Name or Mobile</Label>
              <Input
                id="search"
                placeholder="Enter name or mobile number"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="district_filter">Filter by District</Label>
              <select
                id="district_filter"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={selectedDistrict}
                onChange={(e) => setSelectedDistrict(e.target.value)}
              >
                <option value="">All Districts</option>
                {districts.map(district => (
                  <option key={district} value={district}>{district}</option>
                ))}
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Customer List */}
      <Card>
        <CardHeader>
          <CardTitle>
            Customer Records ({filteredCustomers.length})
          </CardTitle>
          <CardDescription>
            Manage and view all customer information
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredCustomers.length === 0 ? (
            <div className="text-center py-8">
              <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No customers found</p>
              <p className="text-sm text-gray-400">
                {customers.length === 0 ? 'Add your first customer to get started' : 'Try adjusting your search criteria'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-3 font-medium">Customer Name</th>
                      <th className="text-left p-3 font-medium">Mobile Number</th>
                      <th className="text-left p-3 font-medium">District</th>
                      <th className="text-left p-3 font-medium">Purchase Date</th>
                      <th className="text-left p-3 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCustomers.map(customer => (
                      <tr key={customer.id} className="border-b hover:bg-gray-50">
                        <td className="p-3 font-medium">{customer.customer_name}</td>
                        <td className="p-3">{customer.mobile_number}</td>
                        <td className="p-3">{customer.district}</td>
                        <td className="p-3">{formatDate(customer.purchase_date)}</td>
                        <td className="p-3">
                          <div className="flex space-x-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleEdit(customer)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleDelete(customer.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="md:hidden space-y-4">
                {filteredCustomers.map(customer => (
                  <Card key={customer.id}>
                    <CardContent className="p-4">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <h3 className="font-medium">{customer.customer_name}</h3>
                          <div className="flex space-x-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleEdit(customer)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleDelete(customer.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2 text-sm text-gray-600">
                          <Phone className="h-4 w-4" />
                          <span>{customer.mobile_number}</span>
                        </div>
                        <div className="flex items-center space-x-2 text-sm text-gray-600">
                          <MapPin className="h-4 w-4" />
                          <span>{customer.district}</span>
                        </div>
                        <div className="flex items-center space-x-2 text-sm text-gray-600">
                          <Calendar className="h-4 w-4" />
                          <span>{formatDate(customer.purchase_date)}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default CustomerManagement

