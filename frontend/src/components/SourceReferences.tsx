import { messages } from '../content/en'
import type { SourceEntry } from '../types'

interface SourceReferencesProps {
  sourceIds?: string[]
  sources?: SourceEntry[]
}

export function SourceReferences({
  sourceIds,
  sources = [],
}: SourceReferencesProps) {
  if (!sourceIds?.length) return null

  return (
    <p className="source-reference">
      <span>
        {sourceIds.length > 1
          ? messages.common.dataSources
          : messages.common.dataSource}
        :
      </span>{' '}
      {sourceIds.map((sourceId, index) => {
        const source = sources.find((candidate) => candidate.id === sourceId)
        const sourceUrl = source?.landingPageUrl ?? source?.downloadUrl
        return (
          <span className="source-reference-item" key={sourceId}>
            {index ? '; ' : null}
            <span className="source-reference-attribution">
              {source
                ? `${source.publisher} · ${source.licence}`
                : messages.common.sourceAttributionUnavailable}
            </span>
            {sourceUrl ? (
              <>
                {' · '}
                <a href={sourceUrl} target="_blank" rel="noreferrer">
                  {messages.common.viewSource}
                </a>
              </>
            ) : null}
          </span>
        )
      })}
    </p>
  )
}
