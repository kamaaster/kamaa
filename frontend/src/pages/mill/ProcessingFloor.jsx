import { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { getBatchById } from '../../api/batches'
import { getProcessingStages, recordProcessingStage } from '../../api/processing'
import { assignGrade, certifyBatch } from '../../api/grading'
import { CheckCircle, Save, Package, Play, ArrowLeft, Award } from 'lucide-react'
import toast from 'react-hot-toast'

export default function ProcessingFloor() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const batchIdFromUrl = searchParams.get('batch')
  
  const [loading, setLoading] = useState(true)
  const [batch, setBatch] = useState(null)
  const [stages, setStages] = useState([])
  const [selectedStage, setSelectedStage] = useState(null)
  const [stageData, setStageData] = useState({ inputKg: '', outputKg: '' })
  const [sortingData, setSortingData] = useState({ aaKg: '', abKg: '', cKg: '' })
  const [lastOutput, setLastOutput] = useState(null)
  const [showCertifyModal, setShowCertifyModal] = useState(false)
  const [certID, setCertID] = useState('')

  const stagesList = [
    { name: 'PULPING', description: 'Remove outer skin', order: 1 },
    { name: 'DRYING', description: 'Reduce moisture', order: 2 },
    { name: 'HULLING', description: 'Remove parchment', order: 3 },
    { name: 'SORTING', description: 'Separate by size', order: 4 }
  ]

  useEffect(() => {
    if (batchIdFromUrl) {
      loadBatchData(batchIdFromUrl)
    } else {
      setLoading(false)
    }
  }, [batchIdFromUrl])

  const loadBatchData = async (batchId) => {
    setLoading(true)
    try {
      const [batchRes, stagesRes] = await Promise.all([
        getBatchById(batchId),
        getProcessingStages(batchId)
      ])
      setBatch(batchRes.data)
      setStages(stagesRes.data || [])
      
      const lastStage = stagesRes.data?.slice(-1)[0]
      if (lastStage && lastStage.outputKg) {
        setLastOutput(lastStage.outputKg)
      } else {
        setLastOutput(batchRes.data?.totalCherryKg || 0)
      }
    } catch (error) {
      console.error('Error fetching batch data:', error)
      toast.error('Failed to load batch data')
    } finally {
      setLoading(false)
    }
  }

  const getStageStatus = (stageName) => {
    const stage = stages.find(s => s.stage === stageName)
    if (stage) return 'completed'
    const completedCount = stages.filter(s => stagesList.map(st => st.name).includes(s.stage)).length
    const currentIndex = stagesList.findIndex(s => s.name === stageName)
    if (currentIndex === completedCount) return 'current'
    if (currentIndex < completedCount) return 'completed'
    return 'pending'
  }

  const handleRecordStage = async () => {
    if (selectedStage !== 'SORTING') {
      if (!stageData.inputKg || !stageData.outputKg) {
        toast.error('Please enter both input and output weight')
        return
      }
    }

    const postData = {
      batchID: batchIdFromUrl,
      stage: selectedStage,
      inputKg: parseInt(stageData.inputKg),
      outputKg: parseInt(stageData.outputKg)
    }

    if (selectedStage === 'SORTING') {
      const input = parseInt(stageData.inputKg)
      const aa = parseInt(sortingData.aaKg) || 0
      const ab = parseInt(sortingData.abKg) || 0
      const c = parseInt(sortingData.cKg) || 0
      const output = aa + ab + c
      const defect = input - output
      
      if (defect < 0) {
        toast.error(`Total grades (${output} kg) exceeds input (${input} kg)`)
        return
      }
      
      postData.inputKg = input
      postData.outputKg = output
      postData.aaKg = aa
      postData.abKg = ab
      postData.cKg = c
      postData.defectKg = defect
    }

    try {
      await recordProcessingStage(postData)
      toast.success(`${selectedStage} completed`)
      setSelectedStage(null)
      setStageData({ inputKg: '', outputKg: '' })
      setSortingData({ aaKg: '', abKg: '', cKg: '' })
      await loadBatchData(batchIdFromUrl)
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to record stage')
    }
  }

  const handleAssignGradeAndCertify = async () => {
    // First, get the sorting stage results
    const sortingStage = stages.find(s => s.stage === 'SORTING')
    if (!sortingStage) {
      toast.error('No sorting stage found. Please complete sorting first.')
      return
    }

    try {
      // Step 1: Assign grade
      console.log('Assigning grade...')
      await assignGrade({
        batchID: batchIdFromUrl,
        aaKg: sortingStage.aaKg || 0,
        abKg: sortingStage.abKg || 0,
        cKg: sortingStage.cKg || 0,
        defectKg: sortingStage.defectKg || 0,
        moisture: 0,
        defectPct: 0,
        certID: certID || `GRADE-${Date.now()}`
      })
      toast.success('Grade assigned successfully')

      // Step 2: Certify batch
      console.log('Certifying batch...')
      await certifyBatch({ 
        batchID: batchIdFromUrl, 
        certID: certID || `CERT-${Date.now()}`
      })
      toast.success(`Batch ${batchIdFromUrl} certified for sale`)
      setShowCertifyModal(false)
      setCertID('')
      navigate('/mill/incoming')
    } catch (error) {
      console.error('Certify error:', error.response?.data)
      toast.error(error.response?.data?.message || 'Failed to certify batch')
    }
  }

  if (!batchIdFromUrl && !loading) {
    return (
      <div className="text-center py-12">
        <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-medium">No Batch Selected</h3>
        <p className="text-gray-500">Select a batch from Incoming Batches</p>
        <button onClick={() => navigate('/mill/incoming')} className="mt-4 px-4 py-2 bg-green-600 text-white rounded-lg">
          Go to Incoming Batches
        </button>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    )
  }

  const completedStages = stages.filter(s => stagesList.map(st => st.name).includes(s.stage)).length
  const totalStages = stagesList.length
  const progressPercent = (completedStages / totalStages) * 100
  const allStagesComplete = completedStages === totalStages

  // Calculate sorting values dynamically
  const inputKg = parseInt(stageData.inputKg) || 0
  const aa = parseInt(sortingData.aaKg) || 0
  const ab = parseInt(sortingData.abKg) || 0
  const c = parseInt(sortingData.cKg) || 0
  const totalGrades = aa + ab + c
  const defect = inputKg - totalGrades
  const isOver = totalGrades > inputKg

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/mill/incoming')} className="p-2 hover:bg-gray-100 rounded-lg">
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <div>
          <h1 className="text-2xl font-bold">Processing Floor</h1>
          <p className="text-gray-500">Batch: {batch?.batchID}</p>
        </div>
        <div className="ml-auto bg-gray-100 rounded-lg px-4 py-2">
          <span className="font-semibold">{batch?.totalCherryKg || 0} kg</span>
        </div>
      </div>

      <div className="bg-white rounded-xl border p-6">
        <div className="flex justify-between mb-4">
          <span className="font-semibold">Progress</span>
          <span className="text-green-600">{completedStages}/{totalStages} Stages</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2.5">
          <div className="bg-green-600 h-2.5 rounded-full" style={{ width: `${progressPercent}%` }}></div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stagesList.map((stage) => {
          const status = getStageStatus(stage.name)
          const stageRecord = stages.find(s => s.stage === stage.name)
          
          return (
            <div key={stage.name} className={`rounded-xl border p-4 ${
              status === 'completed' ? 'bg-green-50 border-green-200' :
              status === 'current' ? 'bg-green-50 border-green-300 shadow-md' : 'bg-white border-gray-200'
            }`}>
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-bold">{stage.name}</h3>
                {status === 'completed' && <CheckCircle className="w-5 h-5 text-green-600" />}
              </div>
              <p className="text-xs text-gray-500 mb-3">{stage.description}</p>
              
              {status === 'completed' && stageRecord && (
                <div className="text-sm">
                  <p>{stageRecord.inputKg} → {stageRecord.outputKg} kg</p>
                  {stage.name === 'SORTING' && stageRecord.aaKg && (
                    <div className="text-xs mt-1">
                      <span className="text-green-600">AA:{stageRecord.aaKg}</span>
                      <span className="text-blue-600 ml-2">AB:{stageRecord.abKg}</span>
                      <span className="text-yellow-600 ml-2">C:{stageRecord.cKg}</span>
                      <span className="text-red-600 ml-2">Defect:{stageRecord.defectKg}</span>
                    </div>
                  )}
                </div>
              )}
              
              {status === 'current' && !selectedStage && (
                <button
                  onClick={() => {
                    setStageData({ inputKg: lastOutput?.toString() || '', outputKg: '' })
                    setSelectedStage(stage.name)
                  }}
                  className="w-full mt-2 py-2 bg-green-600 text-white rounded-lg text-sm"
                >
                  Start {stage.name}
                </button>
              )}
            </div>
          )
        })}
      </div>

      {/* Regular Stage Modal (PULPING, DRYING, HULLING) */}
      {selectedStage && selectedStage !== 'SORTING' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-96">
            <h2 className="text-xl font-bold mb-4">{selectedStage}</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Input Weight (kg)</label>
                <input
                  type="number"
                  value={stageData.inputKg}
                  onChange={(e) => setStageData({ ...stageData, inputKg: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                  placeholder="Enter input weight"
                />
                {lastOutput && <p className="text-xs text-gray-500 mt-1">Previous output: {lastOutput} kg</p>}
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Output Weight (kg)</label>
                <input
                  type="number"
                  value={stageData.outputKg}
                  onChange={(e) => setStageData({ ...stageData, outputKg: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                  placeholder="Enter output weight"
                />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setSelectedStage(null)} className="flex-1 py-2 border rounded-lg">Cancel</button>
              <button onClick={handleRecordStage} className="flex-1 py-2 bg-green-600 text-white rounded-lg">Save</button>
            </div>
          </div>
        </div>
      )}

      {/* SORTING Modal */}
      {selectedStage === 'SORTING' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-96">
            <h2 className="text-xl font-bold mb-4">SORTING - Grade Breakdown</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Input Weight (kg)</label>
                <input
                  type="number"
                  value={stageData.inputKg}
                  onChange={(e) => setStageData({ ...stageData, inputKg: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg bg-gray-50"
                  placeholder="Enter input weight from hulling"
                />
                {lastOutput && <p className="text-xs text-gray-500 mt-1">From HULLING: {lastOutput} kg</p>}
              </div>

              <div className="border-t pt-3">
                <p className="font-medium mb-2">Enter Grade Distribution</p>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm text-green-600">AA Grade (kg)</label>
                    <input
                      type="number"
                      value={sortingData.aaKg}
                      onChange={(e) => setSortingData({ ...sortingData, aaKg: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg mt-1"
                      placeholder="AA grade kg"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-blue-600">AB Grade (kg)</label>
                    <input
                      type="number"
                      value={sortingData.abKg}
                      onChange={(e) => setSortingData({ ...sortingData, abKg: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg mt-1"
                      placeholder="AB grade kg"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-yellow-600">C Grade (kg)</label>
                    <input
                      type="number"
                      value={sortingData.cKg}
                      onChange={(e) => setSortingData({ ...sortingData, cKg: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg mt-1"
                      placeholder="C grade kg"
                    />
                  </div>
                </div>
              </div>

              {inputKg > 0 && (aa > 0 || ab > 0 || c > 0) && (
                <div className="bg-gray-50 rounded-lg p-3 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Output (AA+AB+C):</span>
                    <span className="font-bold text-green-600">{totalGrades} kg</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Defect (waste):</span>
                    <span className="font-bold text-red-600">{defect} kg</span>
                  </div>
                  {isOver && (
                    <div className="text-red-500 text-sm">Error: Grades exceed input by {totalGrades - inputKg} kg</div>
                  )}
                </div>
              )}
            </div>

            <div className="flex gap-3 mt-6">
              <button onClick={() => setSelectedStage(null)} className="flex-1 py-2 border rounded-lg">Cancel</button>
              <button 
                onClick={handleRecordStage} 
                disabled={isOver}
                className="flex-1 py-2 bg-green-600 text-white rounded-lg disabled:opacity-50"
              >
                Save Sorting
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Certify Button - Show when all stages complete */}
      {allStagesComplete && !selectedStage && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-6 text-center">
          <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-gray-900">Processing Complete!</h3>
          <p className="text-gray-600 mt-1">All processing stages have been completed.</p>
          <button
            onClick={() => setShowCertifyModal(true)}
            className="mt-4 px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg flex items-center gap-2 mx-auto"
          >
            <Award className="w-4 h-4" />
            Certify Batch for Sale
          </button>
        </div>
      )}

      {/* Certify Modal */}
      {showCertifyModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Certify Batch</h2>
            <p className="text-gray-500 mb-4">Batch: {batchIdFromUrl}</p>

            <div>
              <label className="block text-sm font-medium mb-1">Certificate ID (Optional)</label>
              <input
                type="text"
                value={certID}
                onChange={(e) => setCertID(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg"
                placeholder="Auto-generated if blank"
              />
            </div>

            <div className="bg-yellow-50 p-3 rounded-lg mb-4">
              <p className="text-xs text-yellow-700">
                This will assign grades and certify the batch in one step.
              </p>
            </div>

            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowCertifyModal(false)} className="flex-1 py-2 border rounded-lg">
                Cancel
              </button>
              <button onClick={handleAssignGradeAndCertify} className="flex-1 py-2 bg-green-600 text-white rounded-lg">
                Assign Grade & Certify
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
