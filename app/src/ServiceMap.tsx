import {
  BaseEdge,
  Background,
  ConnectionMode,
  Controls,
  EdgeLabelRenderer,
  Handle,
  MarkerType,
  Position,
  ReactFlow,
  getBezierPath,
  getSmoothStepPath,
  type Edge,
  type EdgeProps,
  type Node,
  type NodeProps,
  type ReactFlowInstance,
} from '@xyflow/react'
import { useEffect, useMemo, useState } from 'react'
import { links } from './content/links'
import { services } from './content/services'
import type { Link, Service, Side } from './content/types'

type LinkEdge = Edge<{ link: Link; state: string }, 'link'>
type ServiceNode = Node<{ service: Service; state: string; understood: boolean }, 'service'>

const sides: Record<Side, Position> = {
  top: Position.Top,
  right: Position.Right,
  bottom: Position.Bottom,
  left: Position.Left,
}

function ServiceCard({ data }: NodeProps<ServiceNode>) {
  const { service, state, understood } = data
  return (
    <button type="button" className={`node ${state}`} data-domain={service.domain ?? 'none'}>
      {Object.entries(sides).map(([id, position]) => (
        <Handle key={id} id={id} type="source" position={position} isConnectable={false} />
      ))}
      <strong>{service.name}</strong>
      <span>{service.role}</span>
      {understood && <i aria-label="Đã hiểu">✓</i>}
    </button>
  )
}

/** Đẩy nhãn ra khỏi cạnh của dịch vụ một chút, về phía đường nối. */
function labelTransform(x: number, y: number, side?: Position) {
  if (side === Position.Right) return `translate(0, -50%) translate(${x + 18}px, ${y}px)`
  if (side === Position.Left) return `translate(-100%, -50%) translate(${x - 18}px, ${y}px)`
  return `translate(-50%, -50%) translate(${x}px, ${y}px)`
}

function LinkLine(props: EdgeProps<LinkEdge>) {
  const { id, data, markerEnd, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition } = props
  // Hai đầu cùng phía (đi vòng qua dịch vụ ở giữa) thì đường cong bị dẹt, nên dùng đường gấp khúc.
  const [path, midX, midY] =
    sourcePosition === targetPosition ? getSmoothStepPath({ ...props, offset: 26 }) : getBezierPath(props)
  const { link, state } = data!
  const transform =
    link.labelAt === 'from'
      ? labelTransform(sourceX, sourceY, sourcePosition)
      : link.labelAt === 'to'
        ? labelTransform(targetX, targetY, targetPosition)
        : labelTransform(midX, midY)

  return (
    <>
      <BaseEdge id={id} path={path} markerEnd={markerEnd} />
      {state !== 'idle' && (
        <EdgeLabelRenderer>
          <span className={`link-label ${state}`} style={{ transform }}>
            {link.label}
          </span>
        </EdgeLabelRenderer>
      )}
    </>
  )
}

const nodeTypes = { service: ServiceCard }
const edgeTypes = { link: LinkLine }
const fitViewOptions = { padding: '20px' } as const

/** Màn hình hẹp cuộn sơ đồ bằng ngón tay, nên không kéo sơ đồ. */
function useWide() {
  const query = '(min-width: 901px)'
  const [wide, setWide] = useState(() => matchMedia(query).matches)
  useEffect(() => {
    const media = matchMedia(query)
    const update = () => setWide(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  return wide
}

interface Props {
  selected: string
  activeLink: string | null
  understood: Set<string>
  onSelect: (id: string) => void
}

export function ServiceMap({ selected, activeLink, understood, onSelect }: Props) {
  const [flow, setFlow] = useState<ReactFlowInstance<ServiceNode, LinkEdge> | null>(null)
  const wide = useWide()

  useEffect(() => {
    if (!flow) return
    const refit = () => void flow.fitView(fitViewOptions)
    window.addEventListener('resize', refit)
    return () => window.removeEventListener('resize', refit)
  }, [flow])

  const edges = useMemo<LinkEdge[]>(
    () =>
      links.map((l) => {
        const active = l.id === activeLink
        // Đang chạy luồng thì chỉ làm nổi bước hiện tại, còn lại làm nổi mọi liên kết của dịch vụ đang chọn.
        const related = !activeLink && (l.from === selected || l.to === selected)
        const state = active ? 'active' : related ? 'related' : 'idle'
        return {
          id: l.id,
          type: 'link',
          data: { link: l, state },
          source: l.from,
          target: l.to,
          sourceHandle: l.fromSide,
          targetHandle: l.toSide,
          className: `link ${state}`,
          animated: active,
          zIndex: state === 'idle' ? 0 : 1,
          markerEnd: { type: MarkerType.ArrowClosed, color: `var(--link-${state})`, width: 16, height: 16 },
        }
      }),
    [selected, activeLink],
  )

  const nodes = useMemo<ServiceNode[]>(() => {
    const lit = new Set<string>([selected])
    for (const l of links)
      if (activeLink ? l.id === activeLink : l.from === selected || l.to === selected) lit.add(l.from).add(l.to)
    return services.map((service) => ({
      id: service.id,
      type: 'service',
      position: service.position,
      data: {
        service,
        understood: understood.has(service.id),
        state: service.id === selected ? 'selected' : lit.has(service.id) ? 'lit' : 'dim',
      },
    }))
  }, [selected, activeLink, understood])

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      nodeTypes={nodeTypes}
      edgeTypes={edgeTypes}
      onInit={setFlow}
      connectionMode={ConnectionMode.Loose}
      nodesDraggable={false}
      nodesConnectable={false}
      nodesFocusable={false}
      edgesFocusable={false}
      panOnDrag={wide}
      onNodeClick={(_, node) => onSelect(node.id)}
      fitView
      fitViewOptions={fitViewOptions}
      minZoom={0.3}
      maxZoom={1.6}
      zoomOnScroll={false}
      preventScrolling={false}
    >
      <Background gap={26} size={1.4} color="var(--dots)" />
      {wide && <Controls showInteractive={false} position="bottom-left" fitViewOptions={fitViewOptions} />}
    </ReactFlow>
  )
}
