import { useState, useEffect, useRef } from 'react'
import './style.css'
import api from '../../services/api'
import { Pencil, Trash2 } from 'lucide-react'

function Home() {
  const [users, setUsers] = useState([])
  const [editingId, setEditingId] = useState(null)

  const inputName = useRef(null)
  const inputAge = useRef(null)
  const inputEmail = useRef(null)

  function clearForm() {
    if (inputName.current) inputName.current.value = ''
    if (inputAge.current) inputAge.current.value = ''
    if (inputEmail.current) inputEmail.current.value = ''
  }

  async function getUsers() {
    try {
      const { data } = await api.get('/users')
      setUsers(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error('Erro ao buscar usuários:', err?.response?.status, err?.response?.data || err?.message)
      setUsers([])
    }
  }

  async function createUser() {
    try {
      const name = inputName.current?.value?.trim() || ''
      const email = inputEmail.current?.value?.trim() || ''
      const age = Number(inputAge.current?.value)

      if (!name || !email || Number.isNaN(age)) {
        alert('Preencha nome, email e idade corretamente.')
        return
      }

      await api.post('/users', { name, email, age })

      clearForm()
      await getUsers()
    } catch (err) {
      console.error('Erro ao cadastrar:', err?.response?.status, err?.response?.data || err?.message)
      if (err?.response?.status === 409) alert('Esse email já está cadastrado.')
    }
  }

  function startEdit(user) {
    setEditingId(user.id)

    if (inputName.current) inputName.current.value = user.name ?? ''
    if (inputAge.current) inputAge.current.value = user.age ?? ''
    if (inputEmail.current) inputEmail.current.value = user.email ?? ''
  }

  async function updateUser() {
    try {
      const name = inputName.current?.value?.trim() || ''
      const email = inputEmail.current?.value?.trim() || ''
      const age = Number(inputAge.current?.value)

      if (!editingId) return

      if (!name || !email || Number.isNaN(age)) {
        alert('Preencha nome, email e idade corretamente.')
        return
      }

      await api.put(`/users/${editingId}`, { name, email, age })

      setEditingId(null)
      clearForm()
      await getUsers()
    } catch (err) {
      console.error('Erro ao atualizar:', err?.response?.status, err?.response?.data || err?.message)
      if (err?.response?.status === 409) alert('Esse email já está cadastrado.')
    }
  }

  async function deleteUser(id) {
    try {
      await api.delete(`/users/${id}`)
      await getUsers()
    } catch (err) {
      console.error('Erro ao deletar:', err?.response?.status, err?.response?.data || err?.message)
    }
  }

  function cancelEdit() {
    setEditingId(null)
    clearForm()
  }

  useEffect(() => {
    getUsers()
  }, [])

  const isEditing = editingId !== null

  return (
    <div className="container">
      <form>
        <h1>Cadastro de Usuários</h1>

        <input placeholder="Nome" type="text" ref={inputName} />
        <input placeholder="Idade" type="number" ref={inputAge} />
        <input placeholder="Email" type="email" ref={inputEmail} />

        <div style={{ display: 'flex', gap: 10 }}>
          <button type="button" onClick={isEditing ? updateUser : createUser}>
            {isEditing ? 'Salvar' : 'Cadastrar'}
          </button>

          {isEditing && (
            <button type="button" onClick={cancelEdit}>
              Cancelar
            </button>
          )}
        </div>
      </form>

      {users.map((user) => (
        <div key={user.id} className="card">
          <div>
            <p>Nome: <span>{user.name}</span></p>
            <p>Idade: <span>{user.age}</span></p>
            <p>Email: <span>{user.email}</span></p>
          </div>

          <div className="actions">
            <button
              type="button"
              className="iconBtn"
              onClick={() => startEdit(user)}
              aria-label="Editar usuário"
              title="Editar"
            >
              <Pencil size={20} />
            </button>

            <button
              type="button"
              className="iconBtn"
              onClick={() => deleteUser(user.id)}
              aria-label="Remover usuário"
              title="Remover"
            >
              <Trash2 size={20} />
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}

export default Home
