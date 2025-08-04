import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Label } from '@/components/ui/label.jsx'
import { 
  Package, 
  Plus, 
  Trash2, 
  AlertTriangle,
  Calculator,
  Save,
  History,
  Calendar
} from 'lucide-react'
import { feedPreparationAPI } from '../services/api'

const FeedPreparation = () => {
  const [targetCost, setTargetCost] = useState('')
  const [ingredients, setIngredients] = useState([
    { ingredient_name: '', quantity_kg: '', price_per_kg: '' }
  ])
  const [calculations, setCalculations] = useState({
    totalWeight: 0,
    totalCost: 0,
    costPerSack: 0
  })
  const [warnings, setWarnings] = useState([])
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [loading, setLoading] = useState(false)
  const [saveMessage, setSaveMessage] = useState('')

  // Calculate totals whenever ingredients or target cost changes
  useEffect(() => {
    calculateTotals()
  }, [ingredients, targetCost])

  const calculateTotals = () => {
    let totalWeight = 0
    let totalCost = 0

    ingredients.forEach(ingredient => {
      const qty = parseFloat(ingredient.quantity_kg) || 0
      const price = parseFloat(ingredient.price_per_kg) || 0
      totalWeight += qty
      totalCost += qty * price
    })

    const costPerSack = totalWeight > 0 ? (totalCost / totalWeight) * 60 : 0

    setCalculations({
      totalWeight,
      totalCost,
      costPerSack
    })

    // Check for warnings
    const newWarnings = []
    if (totalWeight > 20000) {
      newWarnings.push({
        type: 'weight',
        message: `Total weight (${totalWeight.toFixed(2)}kg) exceeds warehouse limit of 20,000kg`
      })
    }
    if (targetCost && costPerSack > parseFloat(targetCost)) {
      newWarnings.push({
        type: 'cost',
        message: `Cost per sack ($${costPerSack.toFixed(2)}) exceeds target ($${targetCost})`
      })
    }
    setWarnings(newWarnings)
  }

  const addIngredient = () => {
    if (ingredients.length < 14) {
      setIngredients([...ingredients, { ingredient_name: '', quantity_kg: '', price_per_kg: '' }])
    }
  }

  const removeIngredient = (index) => {
    if (ingredients.length > 1) {
      setIngredients(ingredients.filter((_, i) => i !== index))
    }
  }

  const updateIngredient = (index, field, value) => {
    const updated = ingredients.map((ingredient, i) => 
      i === index ? { ...ingredient, [field]: value } : ingredient
    )
    setIngredients(updated)
  }

  const handleSave = async () => {
    try {
      setLoading(true)
      setSaveMessage('')

      // Validate required fields
      if (!targetCost) {
        setSaveMessage('Please enter target cost per sack')
        return
      }

      const validIngredients = ingredients.filter(ing => 
        ing.ingredient_name && ing.quantity_kg && ing.price_per_kg
      )

      if (validIngredients.length === 0) {
        setSaveMessage('Please add at least one complete ingredient')
        return
      }

      const data = {
        date: selectedDate,
        target_cost_per_sack: parseFloat(targetCost),
        ingredients: validIngredients.map(ing => ({
          ingredient_name: ing.ingredient_name,
          quantity_kg: parseFloat(ing.quantity_kg),
          price_per_kg: parseFloat(ing.price_per_kg)
        }))
      }

      const response = await feedPreparationAPI.create(data)
      
      if (response.success) {
        setSaveMessage('Feed preparation saved successfully!')
        // Optionally reset form or show success message
        if (response.warning) {
          setWarnings([...warnings, {
            type: 'api_warning',
            message: response.warning.message
          }])
        }
      }
    } catch (error) {
      console.error('Error saving feed preparation:', error)
      setSaveMessage(`Error: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setTargetCost('')
    setIngredients([{ ingredient_name: '', quantity_kg: '', price_per_kg: '' }])
    setSelectedDate(new Date().toISOString().split('T')[0])
    setSaveMessage('')
    setWarnings([])
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Package className="h-8 w-8 text-blue-600" />
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Feed Preparation</h1>
            <p className="text-gray-600">Manage daily feed preparation and cost regulation</p>
          </div>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline" className="flex items-center space-x-2">
            <History className="h-4 w-4" />
            <span>View History</span>
          </Button>
        </div>
      </div>

      {/* Warnings */}
      {warnings.length > 0 && (
        <div className="space-y-2">
          {warnings.map((warning, index) => (
            <div key={index} className="flex items-center space-x-2 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <AlertTriangle className="h-5 w-5 text-yellow-600" />
              <span className="text-yellow-800">{warning.message}</span>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Date and Target Cost */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Calendar className="h-5 w-5" />
                <span>Preparation Details</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="date">Date</Label>
                  <Input
                    id="date"
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="targetCost">Target Cost per Sack ($)</Label>
                  <Input
                    id="targetCost"
                    type="number"
                    step="0.01"
                    placeholder="Enter target cost"
                    value={targetCost}
                    onChange={(e) => setTargetCost(e.target.value)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Ingredients */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Ingredients ({ingredients.length}/14)</CardTitle>
                <Button 
                  onClick={addIngredient} 
                  disabled={ingredients.length >= 14}
                  size="sm"
                  className="flex items-center space-x-2"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Ingredient</span>
                </Button>
              </div>
              <CardDescription>
                Add up to 14 ingredients with their quantities and prices
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {ingredients.map((ingredient, index) => (
                  <div key={index} className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 border rounded-lg">
                    <div>
                      <Label htmlFor={`name-${index}`}>Ingredient Name</Label>
                      <Input
                        id={`name-${index}`}
                        placeholder="e.g., Corn"
                        value={ingredient.ingredient_name}
                        onChange={(e) => updateIngredient(index, 'ingredient_name', e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor={`quantity-${index}`}>Quantity (kg)</Label>
                      <Input
                        id={`quantity-${index}`}
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        value={ingredient.quantity_kg}
                        onChange={(e) => updateIngredient(index, 'quantity_kg', e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor={`price-${index}`}>Price per kg ($)</Label>
                      <Input
                        id={`price-${index}`}
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        value={ingredient.price_per_kg}
                        onChange={(e) => updateIngredient(index, 'price_per_kg', e.target.value)}
                      />
                    </div>
                    <div className="flex items-end">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => removeIngredient(index)}
                        disabled={ingredients.length === 1}
                        className="w-full"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="space-y-4">
            {saveMessage && (
              <div className={`p-4 rounded-lg ${
                saveMessage.includes('Error') 
                  ? 'bg-red-50 border border-red-200 text-red-800' 
                  : 'bg-green-50 border border-green-200 text-green-800'
              }`}>
                {saveMessage}
              </div>
            )}
            <div className="flex space-x-4">
              <Button 
                onClick={handleSave} 
                disabled={loading}
                className="flex items-center space-x-2"
              >
                <Save className="h-4 w-4" />
                <span>{loading ? 'Saving...' : 'Save Preparation'}</span>
              </Button>
              <Button variant="outline" onClick={resetForm} disabled={loading}>
                Reset Form
              </Button>
            </div>
          </div>
        </div>

        {/* Calculations Panel */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Calculator className="h-5 w-5" />
                <span>Calculations</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="font-medium">Total Weight:</span>
                  <span className="text-lg font-bold">{calculations.totalWeight.toFixed(2)} kg</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="font-medium">Total Cost:</span>
                  <span className="text-lg font-bold">${calculations.totalCost.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <span className="font-medium">Cost per 60kg Sack:</span>
                  <span className="text-lg font-bold text-blue-600">${calculations.costPerSack.toFixed(2)}</span>
                </div>
                {targetCost && (
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="font-medium">Target Cost:</span>
                    <span className="text-lg font-bold">${targetCost}</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Ingredient Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Ingredient Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {ingredients.map((ingredient, index) => {
                  const qty = parseFloat(ingredient.quantity_kg) || 0
                  const price = parseFloat(ingredient.price_per_kg) || 0
                  const cost = qty * price
                  
                  if (!ingredient.ingredient_name) return null
                  
                  return (
                    <div key={index} className="flex justify-between items-center text-sm">
                      <span className="truncate">{ingredient.ingredient_name}</span>
                      <span className="font-medium">${cost.toFixed(2)}</span>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default FeedPreparation

