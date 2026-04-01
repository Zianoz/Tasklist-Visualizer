import { useNodes } from '@xyflow/react'

/**
 * Renders semi-transparent swim-lane backgrounds behind each group.
 * Reads node positions from React Flow's internal store.
 */
export function GroupLaneOverlay({ nodes }) {
  // Group taskNodes by their laneY/laneHeight data
  const laneMap = new Map()

  nodes.forEach((n) => {
    if (n.type !== 'taskNode') return
    const { groupName, laneY, laneHeight, laneIndex } = n.data || {}
    if (!groupName || laneY === undefined) return
    if (!laneMap.has(groupName)) {
      laneMap.set(groupName, { groupName, laneY, laneHeight, laneIndex, minX: n.position.x, maxX: n.position.x })
    }
    const lane = laneMap.get(groupName)
    lane.minX = Math.min(lane.minX, n.position.x)
    lane.maxX = Math.max(lane.maxX, n.position.x + 220)
  })

  const LANE_COLORS = [
    'rgba(99, 102, 241, 0.04)',
    'rgba(34, 197, 94, 0.04)',
    'rgba(239, 68, 68, 0.04)',
    'rgba(245, 158, 11, 0.04)',
    'rgba(168, 85, 247, 0.04)',
    'rgba(6, 182, 212, 0.04)',
  ]
  const BORDER_COLORS = [
    'rgba(99, 102, 241, 0.12)',
    'rgba(34, 197, 94, 0.12)',
    'rgba(239, 68, 68, 0.12)',
    'rgba(245, 158, 11, 0.12)',
    'rgba(168, 85, 247, 0.12)',
    'rgba(6, 182, 212, 0.12)',
  ]

  return (
    <>
      {[...laneMap.values()].map(({ groupName, laneY, laneHeight, laneIndex, minX, maxX }) => {
        const colorIdx = laneIndex % LANE_COLORS.length
        const x = minX - 24
        const y = laneY
        const width = maxX - minX + 48 + 220
        const height = laneHeight

        return (
          <div
            key={groupName}
            className="lane-overlay"
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width,
              height,
              background: LANE_COLORS[colorIdx],
              border: `1px solid ${BORDER_COLORS[colorIdx]}`,
              borderRadius: 16,
              pointerEvents: 'none',
              zIndex: -1,
            }}
          >
            <div
              className="lane-overlay__label"
              style={{
                position: 'absolute',
                top: 8,
                left: 12,
                fontSize: 11,
                fontWeight: 700,
                color: 'rgba(255,255,255,0.25)',
                letterSpacing: '0.05em',
                whiteSpace: 'nowrap',
                maxWidth: width - 24,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {groupName}
            </div>
          </div>
        )
      })}
    </>
  )
}
