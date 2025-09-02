'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Search, ExternalLink, Plus, Star } from 'lucide-react'
import { University } from '@/types/database'

export default function UniversitiesPage() {
  const [universities, setUniversities] = useState<University[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [countryFilter, setCountryFilter] = useState('')
  const [selectedUniversities, setSelectedUniversities] = useState<string[]>([])

  useEffect(() => {
    fetchUniversities()
  }, [searchTerm, countryFilter])

  const fetchUniversities = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (searchTerm) params.append('search', searchTerm)
      if (countryFilter) params.append('country', countryFilter)
      
      const response = await fetch(`/api/universities?${params.toString()}`)
      if (response.ok) {
        const data = await response.json()
        setUniversities(data)
      }
    } catch (error) {
      console.error('Error fetching universities:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAddToApplications = async (universityId: string) => {
    try {
      const response = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          university_id: universityId,
          status: 'not_started',
        }),
      })

      if (response.ok) {
        // Show success message or navigate to application detail
        console.log('Application added successfully')
      }
    } catch (error) {
      console.error('Error adding application:', error)
    }
  }

  const toggleComparison = (universityId: string) => {
    setSelectedUniversities(prev => 
      prev.includes(universityId)
        ? prev.filter(id => id !== universityId)
        : [...prev, universityId]
    )
  }

  const formatCurrency = (amount?: number) => {
    if (!amount) return 'N/A'
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">University Search</h1>
            <p className="text-gray-600 mt-2">
              Discover and compare universities for your applications
            </p>
          </div>
          {selectedUniversities.length > 0 && (
            <Button variant="outline">
              Compare Selected ({selectedUniversities.length})
            </Button>
          )}
        </div>

        {/* Search and Filters */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search universities by name or location..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <Select value={countryFilter} onValueChange={setCountryFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="All Countries" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Countries</SelectItem>
                  <SelectItem value="USA">United States</SelectItem>
                  <SelectItem value="UK">United Kingdom</SelectItem>
                  <SelectItem value="Canada">Canada</SelectItem>
                  <SelectItem value="Australia">Australia</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Universities Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader>
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="h-3 bg-gray-200 rounded"></div>
                    <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {universities.map((university) => (
              <Card key={university.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg">{university.name}</CardTitle>
                      <CardDescription>{university.location}</CardDescription>
                    </div>
                    <div className="flex flex-col items-end">
                      {university.ranking_national && (
                        <Badge variant="secondary">#{university.ranking_national}</Badge>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleComparison(university.id)}
                        className="mt-2"
                      >
                        <Star 
                          className={`h-4 w-4 ${
                            selectedUniversities.includes(university.id) 
                              ? 'fill-yellow-400 text-yellow-400' 
                              : 'text-gray-400'
                          }`} 
                        />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {university.description && (
                      <p className="text-sm text-gray-600 line-clamp-2">
                        {university.description}
                      </p>
                    )}
                    
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      {university.acceptance_rate && (
                        <div>
                          <span className="text-gray-500">Acceptance:</span>
                          <span className="ml-1 font-medium">{university.acceptance_rate}%</span>
                        </div>
                      )}
                      {university.tuition_in_state && (
                        <div>
                          <span className="text-gray-500">Tuition:</span>
                          <span className="ml-1 font-medium">
                            {formatCurrency(university.tuition_in_state)}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex gap-2 pt-2">
                      <Button 
                        size="sm" 
                        onClick={() => handleAddToApplications(university.id)}
                        className="flex-1"
                      >
                        <Plus className="mr-2 h-4 w-4" />
                        Add Application
                      </Button>
                      {university.website_url && (
                        <Button size="sm" variant="outline" asChild>
                          <a href={university.website_url} target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {!loading && universities.length === 0 && (
          <Card>
            <CardContent className="text-center py-8">
              <p className="text-gray-500">No universities found matching your criteria</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}