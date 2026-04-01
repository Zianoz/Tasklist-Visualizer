import { memo } from 'react'
import { BaseEdge, EdgeLabelRenderer, getBezierPath } from '@xyflow/react'

function CustomEdgeInner({
  id, sourceX, sourceY, targetX, targetY,
  sourcePosition, targetPosition, data,
}) {
  const { branch, isTerminal, isMissing, label } = data || {}
  const isTrue = branch === 'true'

  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX, sourceY, sourcePosition,
    targetX, targetY, targetPosition,
  })

  const color = isTrue ? '#22c55e' : '#ef4444'
  const strokeDasharray = isMissing ? '6 3' : undefined

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        style={{
          stroke: color,
          strokeWidth: 2,
          strokeDasharray,
          opacity: isMissing ? 0.6 : 0.9,
        }}
        markerEnd={`url(#arrow-${isTrue ? 'true' : 'false'})`}
      />

      <EdgeLabelRenderer>
        <div
          className="edge-label"
          style={{
            position: 'absolute',
            transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
            pointerEvents: 'none',
          }}
        >
          <span
            style={{
              background: isTrue ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.15)',
              color: isTrue ? '#4ade80' : '#f87171',
              border: `1px solid ${isTrue ? 'rgba(34,197,94,0.35)' : 'rgba(239,68,68,0.35)'}`,
              padding: '1px 7px',
              borderRadius: '999px',
              fontSize: '10px',
              fontWeight: 700,
              letterSpacing: '0.06em',
              whiteSpace: 'nowrap',
            }}
          >
            {isMissing ? `⚠ ${label}` : label}
          </span>
        </div>
      </EdgeLabelRenderer>
    </>
  )
}

export const CustomEdge = memo(CustomEdgeInner)

/* SVG arrow marker definitions — rendered once into the SVG defs */
export function EdgeMarkers() {
  return (
    <svg style={{ position: 'absolute', width: 0, height: 0 }}>
      <defs>
        <marker
          id="arrow-true"
          markerWidth="10" markerHeight="10"
          refX="8" refY="3"
          orient="auto"
          markerUnits="strokeWidth"
        >
          <path d="M0,0 L0,6 L9,3 z" fill="#22c55e" />
        </marker>
        <marker
          id="arrow-false"
          markerWidth="10" markerHeight="10"
          refX="8" refY="3"
          orient="auto"
          markerUnits="strokeWidth"
        >
          <path d="M0,0 L0,6 L9,3 z" fill="#ef4444" />
        </marker>
      </defs>
    </svg>
  )
}
