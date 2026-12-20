import type { ModerationNote, ModerationView } from '@/admin/moderationNotes'

import { signOut } from '@/admin/actions'
import { getModerationPage, moderationViews, NOTES_PER_PAGE } from '@/admin/moderationNotes'
import { NoteActions } from '@/components/admin/NoteActions'
import { ResolveReport } from '@/components/admin/ResolveReport'
import { getTopicLabel } from '@/topics/config'
import Link from 'next/link'
import React from 'react'

const severityLabels = {
  high_risk: 'High risk',
  informational: 'For information',
  review_required: 'Check',
}

const reportReasonLabels: Record<string, string> = {
  abusive: 'Abusive or inappropriate content',
  harmful_advice: 'Harmful or unsafe advice',
  other: 'Other',
  personal_information: 'Personal information',
  spam: 'Spam',
}

const emptyMessages: Record<ModerationView, string> = {
  closed: 'Nothing here.',
  published: 'No published notes yet.',
  queue: 'Nothing is waiting. You’re all caught up.',
  reports: 'No reports are waiting.',
}

export default async function ModerationPage({ searchParams }: PageProps<'/admin/moderation'>) {
  const params = await searchParams
  const view = (
    typeof params.view === 'string' && Object.hasOwn(moderationViews, params.view)
      ? params.view
      : 'queue'
  ) as ModerationView
  const page = Math.min(Math.max(Math.trunc(Number(params.page)) || 1, 1), 10_000)
  // Checks that a moderator is asking before it reads anything.
  const { counts, notes, total } = await getModerationPage({ page, view })
  const getHref = (nextPage: number) => `/admin/moderation?view=${view}&page=${nextPage}`

  return (
    <section>
      <header className="hwy-admin__header">
        <h1 className="hwy-heading">Moderation</h1>
        <form action={signOut}>
          <button className="hwy-text-button" type="submit">
            Sign out
          </button>
        </form>
      </header>
      <dl className="hwy-admin__counts">
        <div>
          <dt>Pending</dt>
          <dd>{counts.pending}</dd>
        </div>
        <div>
          <dt>Held or flagged</dt>
          <dd>{counts.held}</dd>
        </div>
        <div>
          <dt>Unresolved reports</dt>
          <dd>{counts.reports}</dd>
        </div>
      </dl>
      {counts.reports > 0 && view !== 'reports' && (
        <p className="hwy-admin__notice">
          <Link href="/admin/moderation?view=reports" prefetch={false}>
            Readers have reported published notes.
          </Link>{' '}
          Look at these first.
        </p>
      )}
      <nav aria-label="Notes to show" className="hwy-topics">
        {Object.entries(moderationViews).map(([key, label]) => (
          <Link
            aria-current={key === view ? 'page' : undefined}
            className="hwy-topic"
            href={`/admin/moderation?view=${key}`}
            key={key}
            prefetch={false}
          >
            {label}
          </Link>
        ))}
      </nav>
      {notes.length === 0 ? (
        <p>{emptyMessages[view]}</p>
      ) : (
        <ol className="hwy-admin__notes">
          {notes.map((note) => (
            <li key={note.id}>
              <NoteCard note={note} />
            </li>
          ))}
        </ol>
      )}
      <nav aria-label="Pages" className="hwy-admin__pages">
        {page > 1 && (
          <Link href={getHref(page - 1)} prefetch={false}>
            Previous
          </Link>
        )}
        {page * NOTES_PER_PAGE < total && (
          <Link href={getHref(page + 1)} prefetch={false}>
            Next
          </Link>
        )}
      </nav>
    </section>
  )
}

function NoteCard({ note }: { note: ModerationNote }) {
  const { authorContext, body, category, createdAt, flags, id, moderationReason, reports } = note

  return (
    <article className="hwy-admin-note">
      <p className="hwy-admin-note__meta">
        <strong>{getTopicLabel(category)}</strong> · {note.status} · sent {formatDate(createdAt)}
        {note.reviewedAt && ` · reviewed ${formatDate(note.reviewedAt)}`}
      </p>
      {reports.length > 0 && (
        <ul className="hwy-admin-note__reports">
          {reports.map((report) => (
            <li key={report.id}>
              <strong>Reported: {reportReasonLabels[report.reason] ?? report.reason}</strong> ·{' '}
              {formatDate(report.createdAt)}
              {report.details && <p className="hwy-admin-note__text">{report.details}</p>}
              <ResolveReport reportId={report.id} />
            </li>
          ))}
        </ul>
      )}
      {flags.length > 0 && (
        <ul className="hwy-admin-note__flags">
          {flags.map((flag) => (
            <li key={`${flag.ruleId}-${flag.field}`}>
              <strong className={`hwy-flag hwy-flag--${flag.severity}`}>
                {severityLabels[flag.severity]}
              </strong>{' '}
              {flag.reason}
              {flag.match && ` Matched “${flag.match}”`}
              {flag.match && (flag.field === 'authorContext' ? ' in the author context.' : '.')}
            </li>
          ))}
        </ul>
      )}
      <p className="hwy-admin-note__text hwy-admin-note__body">{body}</p>
      {authorContext && <p className="hwy-letter__context">{authorContext}</p>}
      {moderationReason && (
        <p className="hwy-admin-note__meta">Reason given: {moderationReason}</p>
      )}
      <NoteActions
        isHighRisk={flags.some(({ severity }) => severity === 'high_risk')}
        noteId={id}
        status={note.status}
      />
    </article>
  )
}

function formatDate(date: string): string {
  return `${new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'UTC',
  }).format(new Date(date))} UTC`
}
