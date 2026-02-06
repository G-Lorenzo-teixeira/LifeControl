import { useState } from 'react'
import './GerenciarTags.css'

export default function GerenciarTags({ tags, onSalvar, onExcluirTag }) {
  const [editandoId, setEditandoId] = useState(null)
  const [editNome, setEditNome] = useState('')
  const [novaTag, setNovaTag] = useState('')

  const iniciarEdicao = (tag) => {
    setEditandoId(tag.id)
    setEditNome(tag.nome)
  }

  const salvarEdicao = () => {
    if (!editNome.trim()) return
    onSalvar(editandoId, editNome.trim())
    setEditandoId(null)
    setEditNome('')
  }

  const adicionarTag = () => {
    if (!novaTag.trim()) return
    const id = 'tag-' + Date.now()
    onSalvar(id, novaTag.trim(), true)
    setNovaTag('')
  }

  const excluir = (tag) => {
    if (confirm(`Excluir a tag "${tag.nome}"? Ela será removida de todos os registros que a usam.`)) {
      onExcluirTag(tag.id)
    }
  }

  return (
    <div className="gerenciar-tags">
      <h3>Tags</h3>
      <p className="tags-desc">Tags padrão: Tarefa e Estudo. Adicione outras e use ao cadastrar.</p>

      <div className="tags-nova">
        <input
          type="text"
          placeholder="Nova tag"
          value={novaTag}
          onChange={e => setNovaTag(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), adicionarTag())}
        />
        <button type="button" className="btn-add-tag" onClick={adicionarTag}>Adicionar</button>
      </div>

      <ul className="tags-lista">
        {tags.map(tag => (
          <li key={tag.id} className="tag-item">
            {editandoId === tag.id ? (
              <>
                <input
                  type="text"
                  value={editNome}
                  onChange={e => setEditNome(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && salvarEdicao()}
                  autoFocus
                />
                <button type="button" className="btn-salvar-tag" onClick={salvarEdicao}>Salvar</button>
                <button type="button" className="btn-cancelar" onClick={() => setEditandoId(null)}>Cancelar</button>
              </>
            ) : (
              <>
                <span className="tag-nome">{tag.nome}</span>
                <button type="button" className="btn-editar" onClick={() => iniciarEdicao(tag)} title="Editar">✎</button>
                <button type="button" className="btn-excluir-tag" onClick={() => excluir(tag)} title="Excluir">×</button>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
