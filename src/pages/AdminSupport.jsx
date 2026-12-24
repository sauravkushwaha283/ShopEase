
import { useEffect, useState } from 'react'
import { MessageSquare, Send, RefreshCw } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'

function AdminSupport() {
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [replies, setReplies] = useState({})
  const [statuses, setStatuses] = useState({})
  const [savingId, setSavingId] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    fetchTickets()
  }, [])

  async function fetchTickets() {
    setLoading(true)
    setError('')

    const { data, error } = await supabase.rpc(
      'admin_get_support_tickets'
    )

    if (error) {
      setError(error.message)
    } else {
      setTickets(data || [])
      setStatuses(
        Object.fromEntries(
          (data || []).map(ticket => [ticket.id, ticket.status])
        )
      )
      setReplies(
        Object.fromEntries(
          (data || []).map(ticket => [ticket.id, ticket.admin_reply || ''])
        )
      )
    }

    setLoading(false)
  }

  async function handleReply(ticketId) {
    const reply = replies[ticketId]?.trim()
    const status = statuses[ticketId]

    if (!reply) {
      setError('Please enter an admin reply.')
      return
    }

    setSavingId(ticketId)
    setError('')
    setSuccess('')

    const { error } = await supabase.rpc(
      'admin_reply_support_ticket',
      {
        p_ticket_id: ticketId,
        p_reply: reply,
        p_status: status
      }
    )

    if (error) {
      setError(error.message)
    } else {
      setSuccess(`Ticket #${ticketId} updated successfully!`)
      await fetchTickets()
    }

    setSavingId(null)
  }

  const statusStyle = {
    open: 'bg-blue-100 text-blue-700',
    in_progress: 'bg-yellow-100 text-yellow-700',
    resolved: 'bg-green-100 text-green-700',
    closed: 'bg-slate-200 text-slate-700'
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8">
      <div className="mx-auto max-w-5xl">

        <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-orange-100 p-3 text-orange-600">
              <MessageSquare size={26} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Customer Support
              </h1>
              <p className="text-sm text-slate-500">
                Manage customer support tickets
              </p>
            </div>
          </div>

          <button
            onClick={fetchTickets}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {error && (
          <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {error}
          </p>
        )}

        {success && (
          <p className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
            {success}
          </p>
        )}

        {loading ? (
          <p className="text-slate-500">Loading support tickets...</p>
        ) : tickets.length === 0 ? (
          <div className="rounded-xl bg-white p-10 text-center shadow-sm">
            <MessageSquare className="mx-auto mb-3 text-slate-300" size={40} />
            <p className="font-semibold text-slate-700">
              No support tickets found.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {tickets.map(ticket => (
              <div
                key={ticket.id}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-bold text-slate-900">
                      #{ticket.id} - {ticket.subject}
                    </h2>
                    <p className="mt-1 text-xs text-slate-400">
                      Customer ID: {ticket.user_id}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      {new Date(ticket.created_at).toLocaleString()}
                    </p>
                  </div>

                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle[ticket.status] || 'bg-slate-100 text-slate-700'}`}>
                    {ticket.status.replace('_', ' ')}
                  </span>
                </div>

                <div className="mt-4 rounded-lg bg-slate-50 p-4">
                  <p className="whitespace-pre-wrap text-sm text-slate-700">
                    {ticket.message}
                  </p>
                </div>

                <div className="mt-5 space-y-3">
                  <label className="block text-sm font-semibold text-slate-700">
                    Admin Reply
                  </label>

                  <textarea
                    rows={3}
                    value={replies[ticket.id] || ''}
                    onChange={e =>
                      setReplies(prev => ({
                        ...prev,
                        [ticket.id]: e.target.value
                      }))
                    }
                    placeholder="Write your reply..."
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-orange-500"
                  />

                  <div className="flex flex-wrap items-center gap-3">
                    <select
                      value={statuses[ticket.id] || ticket.status}
                      onChange={e =>
                        setStatuses(prev => ({
                          ...prev,
                          [ticket.id]: e.target.value
                        }))
                      }
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
                    >
                      <option value="open">Open</option>
                      <option value="in_progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                      <option value="closed">Closed</option>
                    </select>

                    <button
                      onClick={() => handleReply(ticket.id)}
                      disabled={savingId === ticket.id}
                      className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-5 py-2 font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
                    >
                      <Send size={16} />
                      {savingId === ticket.id ? 'Saving...' : 'Save Reply'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  )
}

export default AdminSupport
