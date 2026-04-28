import { useState, useEffect } from 'react'
import { getAllSchedules, postCollectionSchedule } from '../../api/schedules'
import { getAllSeasons } from '../../api/seasons'
import { Calendar, Clock, Plus, CheckCircle, XCircle } from 'lucide-react'
import toast from 'react-hot-toast'

export default function Schedule() {
  const [loading, setLoading] = useState(true)
  const [seasons, setSeasons] = useState([])
  const [selectedSeason, setSelectedSeason] = useState('')
  const [schedules, setSchedules] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [newSchedule, setNewSchedule] = useState({
    dates: '',
    time: '08:00'
  })

  useEffect(() => {
    fetchSeasons()
  }, [])

  const fetchSeasons = async () => {
    try {
      const response = await getAllSeasons()
      const seasonList = response.data || []
      setSeasons(seasonList)
      if (seasonList.length > 0) {
        const seasonId = seasonList[0].seasonID || seasonList[0].id
        setSelectedSeason(seasonId)
      }
    } catch (error) {
      console.error('Error fetching seasons:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (selectedSeason) {
      fetchSchedules()
    }
  }, [selectedSeason])

  const fetchSchedules = async () => {
    try {
      const response = await getAllSchedules(selectedSeason)
      setSchedules(response.data || [])
    } catch (error) {
      console.error('Error fetching schedules:', error)
      setSchedules([])
    }
  }

  const getDayOfWeek = (dateString) => {
    try {
      const date = new Date(dateString)
      if (isNaN(date.getTime())) return ''
      const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
      return days[date.getDay()]
    } catch (e) {
      return ''
    }
  }

  const isPastDate = (dateString) => {
    try {
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      const scheduleDate = new Date(dateString)
      if (isNaN(scheduleDate.getTime())) return false
      return scheduleDate < today
    } catch (e) {
      return false
    }
  }

  const isToday = (dateString) => {
    try {
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      const scheduleDate = new Date(dateString)
      if (isNaN(scheduleDate.getTime())) return false
      return scheduleDate.getTime() === today.getTime()
    } catch (e) {
      return false
    }
  }

  const handlePostSchedule = async () => {
    if (!newSchedule.dates) {
      toast.error('Please enter at least one date')
      return
    }
    
    try {
      await postCollectionSchedule({
        seasonID: selectedSeason,
        datesCSV: newSchedule.dates,
        time: newSchedule.time
      })
      toast.success('Collection schedule posted successfully')
      setShowModal(false)
      setNewSchedule({ dates: '', time: '08:00' })
      fetchSchedules()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to post schedule')
    }
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    })
  }

  // Flatten all dates from all schedules
  const allDates = []
  if (schedules && Array.isArray(schedules)) {
    schedules.forEach(schedule => {
      if (schedule.dates && Array.isArray(schedule.dates)) {
        schedule.dates.forEach(dateValue => {
          if (dateValue && dateValue !== 'undefined') {
            allDates.push({
              date: dateValue,
              time: schedule.time,
              scheduleId: schedule.scheduleID
            })
          }
        })
      }
    })
  }

  const upcomingDates = allDates.filter(d => !isPastDate(d.date))
  const pastDates = allDates.filter(d => isPastDate(d.date))

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Collection Schedule</h1>
        <div className="flex gap-3">
          {seasons.length > 0 && (
            <select
              value={selectedSeason}
              onChange={(e) => setSelectedSeason(e.target.value)}
              className="px-4 py-2 border rounded-lg"
            >
              {seasons.map(season => (
                <option key={season.seasonID || season.id} value={season.seasonID || season.id}>
                  Season {season.seasonID || season.id}
                </option>
              ))}
            </select>
          )}
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            <Plus className="w-4 h-4" />
            Post Schedule
          </button>
        </div>
      </div>

      {seasons.length === 0 ? (
        <div className="card text-center py-12">
          <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-500">No seasons found. Please create a season first.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Upcoming Schedules */}
          <div className="card">
            <div className="flex items-center gap-2 mb-4">
              <Calendar className="w-5 h-5 text-green-600" />
              <h2 className="text-lg font-semibold">Upcoming Collection Dates</h2>
              <span className="ml-auto text-sm text-gray-400">{upcomingDates.length} dates</span>
            </div>
            {upcomingDates.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No upcoming schedules</p>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {upcomingDates.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                    <div>
                      <p className="font-medium">{formatDate(item.date)}</p>
                      <p className="text-sm text-gray-600">
                        {getDayOfWeek(item.date)} at {item.time}
                      </p>
                    </div>
                    {isToday(item.date) ? (
                      <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">Today</span>
                    ) : (
                      <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs">Upcoming</span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Past Schedules - Clerk can see these for reference */}
          <div className="card">
            <div className="flex items-center gap-2 mb-4">
              <Clock className="w-5 h-5 text-gray-600" />
              <h2 className="text-lg font-semibold">Past Collection Dates</h2>
              <span className="ml-auto text-sm text-gray-400">{pastDates.length} dates</span>
            </div>
            {pastDates.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No past schedules</p>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {pastDates.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg opacity-70">
                    <div>
                      <p className="font-medium">{formatDate(item.date)}</p>
                      <p className="text-sm text-gray-600">
                        {getDayOfWeek(item.date)} at {item.time}
                      </p>
                    </div>
                    <span className="px-2 py-1 bg-gray-200 text-gray-600 rounded-full text-xs">Past</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Post Schedule Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-96">
            <h2 className="text-xl font-bold mb-4">Post Collection Schedule</h2>
            <p className="text-sm text-gray-500 mb-4">Season: {selectedSeason}</p>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Collection Dates</label>
                <input
                  type="text"
                  value={newSchedule.dates}
                  onChange={(e) => setNewSchedule({ ...newSchedule, dates: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                  placeholder="e.g., 2026-05-23,2026-05-30,2026-06-06"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Format: YYYY-MM-DD. Separate multiple dates with commas.
                </p>
                {newSchedule.dates && (
                  <div className="mt-2 p-2 bg-gray-50 rounded text-xs">
                    <p className="font-medium mb-1">Preview:</p>
                    {newSchedule.dates.split(',').map((date, i) => {
                      const trimmedDate = date.trim()
                      if (trimmedDate) {
                        const isPast = isPastDate(trimmedDate)
                        return (
                          <p key={i} className={isPast ? 'text-red-500 line-through' : ''}>
                            {trimmedDate} - {getDayOfWeek(trimmedDate)}
                            {isPast && <span className="ml-2 text-red-400">(Past date - will not show to farmers)</span>}
                          </p>
                        )
                      }
                      return null
                    })}
                  </div>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Collection Time</label>
                <input
                  type="time"
                  value={newSchedule.time}
                  onChange={(e) => setNewSchedule({ ...newSchedule, time: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 border rounded-lg">Cancel</button>
              <button onClick={handlePostSchedule} className="px-4 py-2 bg-green-600 text-white rounded-lg">Post Schedule</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
