import React, { useState, useEffect } from 'react';
import { PlayArrow, Delete, Edit, Add } from '@mui/icons-material';
import {
  READY_TRIGGERS,
  READY_IFS,
  READY_ACTIONS,
  STATUS_OPTIONS,
  ORDER_TYPES,
  NOTIFICATION_TYPES
} from '../../services/AutomationMockData';

// Mock de usuários
const MOCK_USERS = [
  { id: 1, name: 'João Silva' },
  { id: 2, name: 'Maria Souza' },
  { id: 3, name: 'Carlos Oliveira' }
];

let blockId = 1;

function getBlockById(blocks, id) {
  return blocks.find(b => b.id === id);
}

function getNextPosition(blocks) {
  const y = 120 + (blocks.length % 5) * 100;
  const x = 250 + Math.floor(blocks.length / 5) * 220;
  return { x, y };
}

export default function AutomationVisualBuilder() {
  const [blocks, setBlocks] = useState([]);
  const [selected, setSelected] = useState(null);
  const [editing, setEditing] = useState(null);
  const [connectFrom, setConnectFrom] = useState(null);
  const [testLog, setTestLog] = useState([]);
  const [users, setUsers] = useState(MOCK_USERS);

  // Adicionar bloco pronto e conectar automaticamente se houver seleção
  function handleAddReadyBlock(ready) {
    const newBlock = {
      ...JSON.parse(JSON.stringify(ready)),
      id: String(++blockId),
      position: getNextPosition(blocks),
      next: ready.type === 'condition' ? [] : []
    };
    setBlocks(prev => {
      let updated = [...prev, newBlock];
      if (selected) {
        updated = connectBlocksHelper(updated, selected, newBlock.id);
      }
      return updated;
    });
    setSelected(newBlock.id);
  }

  // Excluir bloco
  function handleDeleteBlock(id) {
    setBlocks(prev => prev.filter(b => b.id !== id).map(b => {
      if (b.type === 'condition') {
        return { ...b, branches: b.branches?.filter(br => !br.next.includes(id)) || [] };
      }
      return { ...b, next: (b.next || []).filter(nid => nid !== id) };
    }));
    setSelected(null);
  }

  // Conectar blocos (helper para conexão automática)
  function connectBlocksHelper(blocksArr, fromId, toId, branchIdx = null) {
    return blocksArr.map(b => {
      if (b.id !== fromId) return b;
      if (b.type === 'condition' && branchIdx !== null) {
        const branches = [...(b.branches || [])];
        branches[branchIdx].next = [...(branches[branchIdx].next || []), toId];
        return { ...b, branches };
      }
      return { ...b, next: [...(b.next || []), toId] };
    });
  }

  // Testar fluxo (mock)
  function handleTestFlow() {
    const gatilho = blocks.find(b => b.type === 'trigger');
    if (!gatilho) return setTestLog(['Adicione um gatilho!']);
    const log = [];
    function visit(block, depth = 0) {
      if (!block) return;
      log.push('  '.repeat(depth) + block.label);
      if (block.type === 'condition' && block.branches) {
        block.branches.forEach(br => {
          log.push('  '.repeat(depth + 1) + `Se: ${br.value}`);
          (br.next || []).forEach(nid => visit(getBlockById(blocks, nid), depth + 2));
        });
      } else if (block.next) {
        block.next.forEach(nid => visit(getBlockById(blocks, nid), depth + 1));
      }
    }
    visit(gatilho);
    setTestLog(log);
  }

  // Renderizar conexões SVG (curvas)
  function renderConnections() {
    const lines = [];
    blocks.forEach(block => {
      if (block.type === 'condition' && block.branches) {
        block.branches.forEach((br, idx) => {
          (br.next || []).forEach(nextId => {
            const target = getBlockById(blocks, nextId);
            if (target) lines.push(drawCurve(block.position, target.position, br.value));
          });
        });
      } else if (block.next) {
        block.next.forEach(nextId => {
          const target = getBlockById(blocks, nextId);
          if (target) lines.push(drawCurve(block.position, target.position));
        });
      }
    });
    return lines;
  }

  // Desenhar curva SVG
  function drawCurve(from, to, label) {
    const x1 = from.x + 120, y1 = from.y + 30, x2 = to.x, y2 = to.y + 30;
    const mx = (x1 + x2) / 2;
    return (
      <g key={`${x1}-${y1}-${x2}-${y2}-${label}`}>
        <path d={`M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`} stroke="#888" strokeWidth={2} fill="none" markerEnd="url(#arrow)" />
        {label && <text x={mx} y={((y1 + y2) / 2) - 8} fontSize="12" fill="#333">{label}</text>}
      </g>
    );
  }

  // Renderizar blocos
  function renderBlocks() {
    return blocks.map(block => (
      <g key={block.id}>
        <rect
          x={block.position.x}
          y={block.position.y}
          width={120}
          height={60}
          rx={16}
          fill={block.type === 'trigger' ? '#4caf50' : block.type === 'condition' ? '#ff9800' : '#3f51b5'}
          stroke={selected === block.id ? '#000' : '#333'}
          strokeWidth={selected === block.id ? 3 : 1}
          style={{ cursor: 'pointer', filter: 'drop-shadow(0 2px 6px #0002)' }}
          onClick={() => setSelected(block.id)}
        />
        <text x={block.position.x + 60} y={block.position.y + 25} textAnchor="middle" fontWeight="bold" fontSize="15" fill="#fff">
          {block.type === 'trigger' ? 'Gatilho' : block.type === 'condition' ? 'IF' : 'Ação'}
        </text>
        <text x={block.position.x + 60} y={block.position.y + 45} textAnchor="middle" fontSize="13" fill="#fff">
          {block.label}
        </text>
        {selected === block.id && (
          <foreignObject x={block.position.x + 90} y={block.position.y - 18} width={60} height={60}>
            <div style={{ display: 'flex', gap: 4 }}>
              <button onClick={() => handleDeleteBlock(block.id)} title="Excluir" style={{ background: 'none', border: 'none', cursor: 'pointer' }}><Delete fontSize="small" style={{ color: '#f44336' }} /></button>
              <button onClick={() => setEditing(block)} title="Editar" style={{ background: 'none', border: 'none', cursor: 'pointer' }}><Edit fontSize="small" style={{ color: '#333' }} /></button>
            </div>
          </foreignObject>
        )}
      </g>
    ));
  }

  // Sidebar de blocos prontos
  function renderSidebar() {
    return (
      <div style={{ width: 200, background: '#fff', borderRight: '1px solid #eee', height: '100%', position: 'absolute', left: 0, top: 0, bottom: 0, zIndex: 30, padding: 16 }}>
        <h4 style={{ marginTop: 0 }}>Blocos Prontos</h4>
        <div style={{ marginBottom: 16 }}>
          <b>Gatilhos</b>
          {READY_TRIGGERS.map((b, i) => (
            <div key={i} style={{ background: '#e8f5e9', borderRadius: 8, padding: 8, margin: '8px 0', cursor: 'pointer', display: 'flex', alignItems: 'center' }} onClick={() => handleAddReadyBlock(b)}>
              <PlayArrow fontSize="small" style={{ color: '#4caf50', marginRight: 6 }} />
              {b.label}
            </div>
          ))}
        </div>
        <div style={{ marginBottom: 16 }}>
          <b>IFs</b>
          {READY_IFS.map((b, i) => (
            <div key={i} style={{ background: '#fff3e0', borderRadius: 8, padding: 8, margin: '8px 0', cursor: 'pointer', display: 'flex', alignItems: 'center' }} onClick={() => handleAddReadyBlock(b)}>
              <span style={{ color: '#ff9800', fontWeight: 'bold', marginRight: 6 }}>?</span>
              {b.label}
            </div>
          ))}
        </div>
        <div>
          <b>Ações</b>
          {READY_ACTIONS.map((b, i) => (
            <div key={i} style={{ background: '#e3eafc', borderRadius: 8, padding: 8, margin: '8px 0', cursor: 'pointer', display: 'flex', alignItems: 'center' }} onClick={() => handleAddReadyBlock(b)}>
              <PlayArrow fontSize="small" style={{ color: '#3f51b5', marginRight: 6 }} />
              {b.label}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Painel de edição contextual
  function EditPanel({ block, onSave, onCancel }) {
    const [local, setLocal] = useState({ ...block });
    // Para IF de status
    const isStatusIf = local.type === 'condition' && local.config.field === 'status';
    // Para IF de valor
    const isValueIf = local.type === 'condition' && local.config.field === 'valor';
    // Para ação de pedido
    const isOrderAction = local.type === 'action' && local.config.type === 'criar_pedido';
    // Para ação de notificação
    const isNotifyAction = local.type === 'action' && local.config.type === 'notificar';

    return (
      <div style={{ position: 'absolute', left: '50%', top: 80, transform: 'translateX(-50%)', background: '#fff', border: '1px solid #ccc', borderRadius: 8, padding: 24, zIndex: 100, minWidth: 350 }}>
        <h4>Editar {block.type === 'trigger' ? 'Gatilho' : block.type === 'condition' ? 'IF' : 'Ação'}</h4>
        <input
          placeholder="Label"
          value={local.label || ''}
          onChange={e => setLocal(l => ({ ...l, label: e.target.value }))}
          style={{ width: '100%', marginBottom: 12 }}
        />
        {isStatusIf && (
          <div>
            <b>Status:</b>
            <select
              value={local.branches?.[0]?.value || ''}
              onChange={e => setLocal(l => ({
                ...l,
                branches: [{ ...l.branches[0], value: e.target.value }, ...(l.branches.slice(1) || [])]
              }))}
              style={{ width: '100%', marginBottom: 12 }}
            >
              <option value="">Selecione o status</option>
              {STATUS_OPTIONS.map(opt => <option key={opt.value} value={opt.label}>{opt.label}</option>)}
            </select>
          </div>
        )}
        {isValueIf && (
          <div>
            <b>Operador:</b>
            <select
              value={local.config.operator || '>'}
              onChange={e => setLocal(l => ({ ...l, config: { ...l.config, operator: e.target.value } }))}
              style={{ width: '100%', marginBottom: 8 }}
            >
              <option value=">">Maior que</option>
              <option value="<">Menor que</option>
              <option value="=">Igual a</option>
            </select>
            <input
              type="number"
              placeholder="Valor"
              value={local.config.value || ''}
              onChange={e => setLocal(l => ({ ...l, config: { ...l.config, value: e.target.value } }))}
              style={{ width: '100%', marginBottom: 12 }}
            />
          </div>
        )}
        {isOrderAction && (
          <div>
            <b>Tipo de Pedido:</b>
            <select
              value={local.config.orderType || ''}
              onChange={e => setLocal(l => ({ ...l, config: { ...l.config, orderType: e.target.value } }))}
              style={{ width: '100%', marginBottom: 12 }}
            >
              <option value="">Selecione o tipo</option>
              {ORDER_TYPES.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
            </select>
            <b>Nome do Pedido:</b>
            <input
              placeholder="Ex: ${card.name}"
              value={local.config.orderName || ''}
              onChange={e => setLocal(l => ({ ...l, config: { ...l.config, orderName: e.target.value } }))}
              style={{ width: '100%', marginBottom: 12 }}
            />
          </div>
        )}
        {isNotifyAction && (
          <div>
            <b>Tipo de Notificação:</b>
            <select
              value={local.config.notificationType || ''}
              onChange={e => setLocal(l => ({ ...l, config: { ...l.config, notificationType: e.target.value } }))}
              style={{ width: '100%', marginBottom: 12 }}
            >
              <option value="">Selecione o tipo</option>
              {NOTIFICATION_TYPES.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
            </select>
            <b>Usuários:</b>
            <select
              multiple
              value={local.config.users || []}
              onChange={e => setLocal(l => ({
                ...l,
                config: { ...l.config, users: Array.from(e.target.selectedOptions, o => o.value) }
              }))}
              style={{ width: '100%', marginBottom: 12 }}
            >
              {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          </div>
        )}
        <div style={{ marginTop: 16, textAlign: 'right' }}>
          <button onClick={onCancel} style={{ marginRight: 8 }}>Cancelar</button>
          <button onClick={() => onSave(local)} style={{ background: '#4caf50', color: '#fff' }}>Salvar</button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ position: 'relative', width: '100%', minHeight: 600, background: '#fafbfc', borderRadius: 12, marginBottom: 24, display: 'flex' }}>
      {renderSidebar()}
      <div style={{ flex: 1, position: 'relative', marginLeft: 200 }}>
        <div style={{ position: 'absolute', right: 30, top: 20, zIndex: 10 }}>
          <button onClick={handleTestFlow} style={{ background: '#4caf50', color: '#fff', border: 'none', borderRadius: 6, padding: '8px 16px', fontWeight: 'bold', cursor: 'pointer' }}>Testar Fluxo</button>
        </div>
        <svg width="100%" height="600" style={{ zIndex: 1 }}>
          <defs>
            <marker id="arrow" markerWidth="10" markerHeight="10" refX="10" refY="5" orient="auto" markerUnits="strokeWidth">
              <path d="M0,0 L10,5 L0,10" fill="#888" />
            </marker>
          </defs>
          {renderConnections()}
          {renderBlocks()}
        </svg>
        {editing && <EditPanel block={editing} onSave={b => {
          setBlocks(prev => prev.map(bl => bl.id === b.id ? b : bl));
          setEditing(null);
        }} onCancel={() => setEditing(null)} />}
        {testLog.length > 0 && (
          <div style={{ position: 'absolute', right: 30, top: 70, background: '#fff', border: '1px solid #ccc', borderRadius: 8, padding: 16, minWidth: 250, zIndex: 20 }}>
            <b>Execução do Fluxo:</b>
            <pre style={{ fontSize: 13, margin: 0 }}>{testLog.join('\n')}</pre>
            <button onClick={() => setTestLog([])} style={{ marginTop: 8 }}>Fechar</button>
          </div>
        )}
      </div>
    </div>
  );
} 