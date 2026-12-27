import { useContext, useEffect, useRef, useState } from 'react'
import { AuthContext } from '../../context/AuthContext.jsx'
import api from '../../services/api.js'

let supportedHistoryFields = [
  'status',
  'priority',
  'assignedTo',
  'resolutionNotes',
]

function getValueLabel(value) {
  if (value == null || value === '') {
    return 'not set'
  }

  return String(value)
}

function getNotesLabel(value) {
  if (value == null || value === '') {
    return 'no notes'
  }

  return `"${String(value)}"`
}

function getOfficerLabel(assignedTo, officers) {
  if (assignedTo == null || assignedTo === '') {
    return 'Unassigned'
  }

  if (Array.isArray(officers)) {
    let matchingOfficer = officers.find(
      (officer) =>
        officer != null && String(officer.id) === String(assignedTo),
    )

    if (matchingOfficer && matchingOfficer.name) {
      return String(matchingOfficer.name)
    }
  }

  return String(assignedTo)
}

function getHistoryActionAndDescription(
  field,
  previousValue,
  newValue,
  options,
) {
  if (field === 'status') {
    return {
      action: 'Complaint status updated',
      description: `Status changed from ${getValueLabel(previousValue)} to ${getValueLabel(newValue)}.`,
    }
  }

  if (field === 'priority') {
    return {
      action: 'Complaint priority updated',
      description: `Priority changed from ${getValueLabel(previousValue)} to ${getValueLabel(newValue)}.`,
    }
  }

  if (field === 'assignedTo') {
    let officers =
      options && Array.isArray(options.officers) ? options.officers : []

    return {
      action: 'Complaint assignment updated',
      description: `Officer assignment changed from ${getOfficerLabel(previousValue, officers)} to ${getOfficerLabel(newValue, officers)}.`,
    }
  }

  return {
    action: 'Complaint resolution notes updated',
    description: `Resolution notes updated from ${getNotesLabel(previousValue)} to ${getNotesLabel(newValue)}.`,
  }
}

function ComplaintHistoryManager({
  onManagerReady,
  onHistoryChange,
}) {
  let { user } = useContext(AuthContext)
  let [historyLogs, setHistoryLogs] = useState([])
  let [loading, setLoading] = useState(true)
  let [error, setError] = useState('')
  let adminUserRef = useRef(user)
  let onHistoryChangeRef = useRef(onHistoryChange)

  useEffect(() => {
    adminUserRef.current = user
  }, [user])

  useEffect(() => {
    onHistoryChangeRef.current = onHistoryChange
  }, [onHistoryChange])

  let loadHistory = () => {
    return api
      .get('/activityLogs')
      .then((response) => {
        let historyData = Array.isArray(response.data)
          ? response.data
          : []

        setHistoryLogs(historyData)
        setError('')
        setLoading(false)
        return historyData
      })
      .catch(() => {
        let errorMessage =
          'Unable to load complaint history. Please try again later.'

        setError(errorMessage)
        setLoading(false)
        return []
      })
  }

  let refreshHistory = () => {
    setLoading(true)
    setError('')
    return loadHistory()
  }

  let recordComplaintUpdate = (complaint, changes, options) => {
    if (!complaint || complaint.id == null) {
      let errorMessage =
        'Unable to record complaint history because the complaint is invalid.'

      setError(errorMessage)
      return Promise.resolve({ success: false, error: errorMessage })
    }

    let changesData =
      changes && typeof changes === 'object' && !Array.isArray(changes)
        ? changes
        : null

    if (!changesData) {
      let errorMessage =
        'Unable to record complaint history because the update is invalid.'

      setError(errorMessage)
      return Promise.resolve({ success: false, error: errorMessage })
    }

    let field = supportedHistoryFields.find((supportedField) =>
      Object.prototype.hasOwnProperty.call(changesData, supportedField),
    )

    if (!field) {
      let errorMessage =
        'Unable to record complaint history for this update field.'

      setError(errorMessage)
      return Promise.resolve({ success: false, error: errorMessage })
    }

    let optionsData =
      options && typeof options === 'object' ? options : {}
    let adminUser =
      adminUserRef.current && typeof adminUserRef.current === 'object'
        ? adminUserRef.current
        : {}
    let now = new Date()
    let previousValue = ''

    if (field === 'assignedTo') {
      previousValue =
        complaint.assignedTo != null ? complaint.assignedTo : null
    } else if (field === 'resolutionNotes') {
      previousValue =
        complaint.resolutionNotes != null
          ? String(complaint.resolutionNotes)
          : ''
    } else {
      previousValue =
        complaint[field] != null ? complaint[field] : ''
    }

    let newValue = changesData[field]

    if (field === 'assignedTo') {
      newValue = changesData[field] != null ? changesData[field] : null
    } else if (field === 'resolutionNotes') {
      newValue =
        changesData[field] != null ? String(changesData[field]) : ''
    }

    let historyContent = getHistoryActionAndDescription(
      field,
      previousValue,
      newValue,
      optionsData,
    )
    let historyRecord = {
      complaintId: String(complaint.id),
      action: historyContent.action,
      description: historyContent.description,
      date: now.toISOString().slice(0, 10),
      timestamp: now.toISOString(),
      field: field,
      previousValue: previousValue,
      newValue: newValue,
      userId: adminUser.id != null ? String(adminUser.id) : '',
      userName: adminUser.name || '',
      userEmail: adminUser.email || '',
      userRole: adminUser.role || 'admin',
      source:
        optionsData.source != null ? String(optionsData.source) : 'kanban',
      audience: 'admin',
    }

    return api
      .post('/activityLogs', historyRecord)
      .then((response) => {
        let createdRecord =
          response &&
          response.data &&
          typeof response.data === 'object' &&
          !Array.isArray(response.data)
            ? response.data
            : historyRecord

        setHistoryLogs((currentLogs) => [...currentLogs, createdRecord])
        setError('')
        return { success: true, record: createdRecord }
      })
      .catch(() => {
        let errorMessage =
          'Unable to save complaint history. Please try again.'

        setError(errorMessage)
        return { success: false, error: errorMessage }
      })
  }

  useEffect(() => {
    loadHistory()
  }, [])

  useEffect(() => {
    if (onManagerReady) {
      onManagerReady({
        recordComplaintUpdate: recordComplaintUpdate,
        refreshHistory: refreshHistory,
      })
    }
  }, [onManagerReady])

  useEffect(() => {
    if (onHistoryChangeRef.current) {
      onHistoryChangeRef.current({
        historyLogs: historyLogs,
        loading: loading,
        error: error,
      })
    }
  }, [historyLogs, loading, error])

  return null
}

export default ComplaintHistoryManager
