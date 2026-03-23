import { useState } from 'react'
import './App.css'

interface Task {
  id: string
  name: string
  status: 'pending' | 'in-progress' | 'completed' | 'blocked'
  assignee: string
  priority: 'low' | 'medium' | 'high'
  dependencies: string[]
  estimatedHours: number
}

interface Workflow {
  id: string
  name: string
  tasks: Task[]
  progress: number
}

function App() {
  const [workflows, setWorkflows] = useState<Workflow[]>([
    {
      id: '1',
      name: 'Loan Application Processing',
      progress: 45,
      tasks: [
        { id: 't1', name: 'Document Verification', status: 'completed', assignee: 'AI Bot', priority: 'high', dependencies: [], estimatedHours: 2 },
        { id: 't2', name: 'Credit Score Check', status: 'completed', assignee: 'System', priority: 'high', dependencies: ['t1'], estimatedHours: 1 },
        { id: 't3', name: 'Underwriter Review', status: 'in-progress', assignee: 'John Smith', priority: 'high', dependencies: ['t2'], estimatedHours: 4 },
        { id: 't4', name: 'Compliance Check', status: 'pending', assignee: 'Legal Team', priority: 'medium', dependencies: ['t3'], estimatedHours: 3 },
        { id: 't5', name: 'Final Approval', status: 'pending', assignee: 'Manager', priority: 'high', dependencies: ['t4'], estimatedHours: 1 },
      ]
    },
    {
      id: '2',
      name: 'Product Launch Campaign',
      progress: 70,
      tasks: [
        { id: 't6', name: 'Market Research', status: 'completed', assignee: 'Marketing Team', priority: 'high', dependencies: [], estimatedHours: 8 },
        { id: 't7', name: 'Content Creation', status: 'completed', assignee: 'Content Team', priority: 'medium', dependencies: ['t6'], estimatedHours: 12 },
        { id: 't8', name: 'Social Media Setup', status: 'in-progress', assignee: 'Social Media Manager', priority: 'medium', dependencies: ['t7'], estimatedHours: 4 },
        { id: 't9', name: 'Ad Campaign Launch', status: 'pending', assignee: 'Ad Specialist', priority: 'high', dependencies: ['t8'], estimatedHours: 6 },
      ]
    }
  ])

  const [selectedWorkflow, setSelectedWorkflow] = useState<Workflow | null>(workflows[0])
  const [showNewWorkflow, setShowNewWorkflow] = useState(false)
  const [newWorkflowName, setNewWorkflowName] = useState('')

  const getStatusColor = (status: Task['status']) => {
    switch (status) {
      case 'completed': return '#10b981'
      case 'in-progress': return '#3b82f6'
      case 'pending': return '#6b7280'
      case 'blocked': return '#ef4444'
    }
  }

  const getPriorityColor = (priority: Task['priority']) => {
    switch (priority) {
      case 'high': return '#ef4444'
      case 'medium': return '#f59e0b'
      case 'low': return '#6b7280'
    }
  }

  const updateTaskStatus = (workflowId: string, taskId: string, newStatus: Task['status']) => {
    setWorkflows(workflows.map(wf => {
      if (wf.id === workflowId) {
        const updatedTasks = wf.tasks.map(task =>
          task.id === taskId ? { ...task, status: newStatus } : task
        )
        const completedTasks = updatedTasks.filter(t => t.status === 'completed').length
        const progress = Math.round((completedTasks / updatedTasks.length) * 100)
        return { ...wf, tasks: updatedTasks, progress }
      }
      return wf
    }))
  }

  const createNewWorkflow = () => {
    if (newWorkflowName.trim()) {
      const newWorkflow: Workflow = {
        id: Date.now().toString(),
        name: newWorkflowName,
        tasks: [],
        progress: 0
      }
      setWorkflows([...workflows, newWorkflow])
      setSelectedWorkflow(newWorkflow)
      setNewWorkflowName('')
      setShowNewWorkflow(false)
    }
  }

  const getAIInsights = (workflow: Workflow) => {
    const blockedTasks = workflow.tasks.filter(t => t.status === 'blocked').length
    const highPriorityPending = workflow.tasks.filter(t => t.priority === 'high' && t.status === 'pending').length
    const totalHours = workflow.tasks.reduce((sum, t) => sum + (t.status !== 'completed' ? t.estimatedHours : 0), 0)

    const insights = []
    if (blockedTasks > 0) {
      insights.push(`⚠️ ${blockedTasks} task${blockedTasks > 1 ? 's' : ''} blocked - requires immediate attention`)
    }
    if (highPriorityPending > 0) {
      insights.push(`🔴 ${highPriorityPending} high-priority task${highPriorityPending > 1 ? 's' : ''} pending`)
    }
    if (totalHours > 0) {
      insights.push(`⏱️ Estimated ${totalHours}h remaining`)
    }
    if (workflow.progress > 80) {
      insights.push(`🎯 Near completion! ${100 - workflow.progress}% to go`)
    }
    return insights
  }

  return (
    <div className="app">
      <header>
        <h1>🔄 Workflow Orchestrator</h1>
        <p>AI-Powered Workflow Management & Automation</p>
      </header>

      <div className="main-container">
        <aside className="sidebar">
          <div className="sidebar-header">
            <h2>Workflows</h2>
            <button onClick={() => setShowNewWorkflow(true)}>+ New</button>
          </div>
          
          {showNewWorkflow && (
            <div className="new-workflow-form">
              <input
                type="text"
                placeholder="Workflow name..."
                value={newWorkflowName}
                onChange={(e) => setNewWorkflowName(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && createNewWorkflow()}
              />
              <div className="form-actions">
                <button onClick={createNewWorkflow}>Create</button>
                <button onClick={() => setShowNewWorkflow(false)}>Cancel</button>
              </div>
            </div>
          )}

          <div className="workflow-list">
            {workflows.map(wf => (
              <div
                key={wf.id}
                className={`workflow-item ${selectedWorkflow?.id === wf.id ? 'active' : ''}`}
                onClick={() => setSelectedWorkflow(wf)}
              >
                <h3>{wf.name}</h3>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${wf.progress}%` }}></div>
                </div>
                <span className="progress-text">{wf.progress}% Complete</span>
              </div>
            ))}
          </div>
        </aside>

        <main className="content">
          {selectedWorkflow ? (
            <>
              <div className="workflow-header">
                <h2>{selectedWorkflow.name}</h2>
                <div className="workflow-stats">
                  <span>📊 {selectedWorkflow.tasks.length} Tasks</span>
                  <span>✅ {selectedWorkflow.tasks.filter(t => t.status === 'completed').length} Completed</span>
                  <span>🔄 {selectedWorkflow.tasks.filter(t => t.status === 'in-progress').length} In Progress</span>
                </div>
              </div>

              <div className="ai-insights">
                <h3>🤖 AI Insights</h3>
                {getAIInsights(selectedWorkflow).length > 0 ? (
                  <ul>
                    {getAIInsights(selectedWorkflow).map((insight, i) => (
                      <li key={i}>{insight}</li>
                    ))}
                  </ul>
                ) : (
                  <p>✨ Workflow is on track! No bottlenecks detected.</p>
                )}
              </div>

              <div className="tasks-container">
                <h3>Tasks</h3>
                <div className="tasks-grid">
                  {selectedWorkflow.tasks.map(task => (
                    <div key={task.id} className="task-card">
                      <div className="task-header">
                        <h4>{task.name}</h4>
                        <span
                          className="priority-badge"
                          style={{ backgroundColor: getPriorityColor(task.priority) }}
                        >
                          {task.priority}
                        </span>
                      </div>
                      <div className="task-body">
                        <p>👤 {task.assignee}</p>
                        <p>⏱️ {task.estimatedHours}h estimated</p>
                        {task.dependencies.length > 0 && (
                          <p>🔗 Depends on: {task.dependencies.join(', ')}</p>
                        )}
                      </div>
                      <div className="task-footer">
                        <select
                          value={task.status}
                          onChange={(e) => updateTaskStatus(selectedWorkflow.id, task.id, e.target.value as Task['status'])}
                          style={{ backgroundColor: getStatusColor(task.status) }}
                          className="status-select"
                        >
                          <option value="pending">Pending</option>
                          <option value="in-progress">In Progress</option>
                          <option value="completed">Completed</option>
                          <option value="blocked">Blocked</option>
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="empty-state">
              <h2>No workflow selected</h2>
              <p>Select a workflow from the sidebar or create a new one</p>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default App
