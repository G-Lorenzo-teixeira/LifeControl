import { useState } from 'react'
import { COR_SEM_TAG, uuid } from '../utils/storage'
import './GerenciarTags.css'

export default function GerenciarTags({ tags, onSalvar, onExcluirTag }) {
  const [editandoId, setEditandoId] = useState(null)
  const [editNome, setEditNome] = useState('')
  const [editCor, setEditCor] = useState(COR_SEM_TAG)
  const [novaTag, setNovaTag] = useState('')
  const [novaCor, setNovaCor] = useState(COR_SEM_TAG)

  const iniciarEdicao = (tag) => {
    setEditandoId(tag.id)
    setEditNome(tag.nome)
    setEditCor(tag.cor || COR_SEM_TAG)
  }

  const salvarEdicao = () => {
    if (!editNome.trim()) return
    onSalvar(editandoId, editNome.trim(), false, editCor)
    setEditandoId(null)
    setEditNome('')
  }

  const adicionarTag = () => {
    if (!novaTag.trim()) return
    const id = 'tag-' + uuid()
    onSalvar(id, novaTag.trim(), true, novaCor)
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
        <div className="tag-cor-input">
          <label title="Cor da tag">Cor:</label>
          <input
            type="color"
            value={novaCor}
            onChange={e => setNovaCor(e.target.value)}
          />
        </div>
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
                <div className="tag-cor-input">
                  <input
                    type="color"
                    value={editCor}
                    onChange={e => setEditCor(e.target.value)}
                    title="Cor da tag"
                  />
                </div>
                <button type="button" className="btn-salvar-tag" onClick={salvarEdicao}>Salvar</button>
                <button type="button" className="btn-cancelar" onClick={() => setEditandoId(null)}>Cancelar</button>
              </>
            ) : (
              <>
                <span className="tag-cor-preview" style={{ backgroundColor: tag.cor || COR_SEM_TAG }} />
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
