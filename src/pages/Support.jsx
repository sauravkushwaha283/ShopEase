
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Headset, ArrowLeft, Send, MessageSquare } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'

function Support() {
  const { user } = useAuth()

  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    if (user) fetchTickets()
  }, [user])

  async function fetchTickets() {
    setLoading(true)

    const { data, error } = await supabase
      .from('support_tickets')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) setError(error.message)
    else setTickets(data || [])

    setLoading(false)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!subject.trim() || !message.trim()) {
      setError('Please enter subject and message.')
      return
    }

    setSubmitting(true)

    const { error } = await supabase
      .from('support_tickets')
      .insert({
        user_id: user.id,
        subject: subject.trim(),
        message: message.trim()
      })

    if (error) {
      setError(error.message)
    } else {
      setSubject('')
      setMessage('')
      setSuccess('Support ticket created successfully!')
      await fetchTickets()
    }

    setSubmitting(false)
  }

  const statusStyle = {
    open: 'bg-blue-100 text-blue-700',
    in_progress: 'bg-yellow-100 text-yellow-700',
    resolved: 'bg-green-100 text-green-700',
    closed: 'bg-slate-200 text-slate-700'
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-4xl">

        <Link to="/" className="mb-6 inline-flex items-center gap-2 text-sm text-slate-600 hover:text-orange-600">
          <ArrowLeft size={18} /> Back to Home
        </Link>

        <div className="mb-8 flex items-center gap-3">
          <div className="rounded-xl bg-orange-100 p-3 text-orange-600">
            <Headset size={28} />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Customer Support</h1>
            <p className="text-sm text-slate-500">How can we help you?</p>
          </div>
        </div>

        <div className="mb-10 rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-xl font-bold text-slate-800">
            Create Support Ticket
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Subject
              </label>
              <input
                value={subject}
                onChange={e => setSubject(e.target.value)}
                maxLength={150}
                placeholder="Enter your issue subject"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-orange-500"
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Message
              </label>
              <textarea
                value={message}
                onChange={e => setMessage(e.target.value)}
                maxLength={3000}
                rows={5}
                placeholder="Describe your problem..."
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-orange-500"
                required
              />
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}
            {success && <p className="text-sm text-green-600">{success}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-6 py-3 font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
            >
              <Send size={17} />
              {submitting ? 'Submitting...' : 'Submit Ticket'}
            </button>
          </form>
        </div>

        <div>
          <h2 className="mb-4 text-xl font-bold text-slate-800">
            My Support Tickets
          </h2>

          {loading ? (
            <p className="text-slate-500">Loading tickets...</p>
          ) : tickets.length === 0 ? (
            <div className="rounded-xl bg-white p-8 text-center shadow-sm">
              <MessageSquare className="mx-auto mb-3 text-slate-300" size={35} />
              <p className="font-medium text-slate-700">No support tickets yet.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {tickets.map(ticket => (
                <div key={ticket.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="font-bold text-slate-900">
                      #{ticket.id} - {ticket.subject}
                    </h3>

                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle[ticket.status] || 'bg-slate-100 text-slate-700'}`}>
                      {ticket.status.replace('_', ' ')}
                    </span>
                  </div>

                  <p className="mt-3 whitespace-pre-wrap text-sm text-slate-600">
                    {ticket.message}
                  </p>

                  {ticket.admin_reply && (
                    <div className="mt-4 rounded-lg bg-green-50 p-4">
                      <p className="text-sm font-bold text-green-800">Admin Reply</p>
                      <p className="mt-1 whitespace-pre-wrap text-sm text-green-700">
                        {ticket.admin_reply}
                      </p>
                    </div>
                  )}

                  <p className="mt-3 text-xs text-slate-400">
                    Created: {new Date(ticket.created_at).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  )
}

export default Support
