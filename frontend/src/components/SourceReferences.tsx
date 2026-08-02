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
      <span>Evidence {sourceIds.length > 1 ? 'sources' : 'source'}:</span>{' '}
      {sourceIds.map((sourceId, index) => {
        const source = sources.find((candidate) => candidate.id === sourceId)
        return (
          <span className="source-reference-item" key={sourceId}>
            {index ? ', ' : null}
            {source?.landingPageUrl ? (
              <a href={source.landingPageUrl} target="_blank" rel="noreferrer">
                {source.title} (official page)
              </a>
            ) : (
              sourceId
            )}
          </span>
        )
      })}
    </p>
  )
}
